// Account-scoped build synchronisation. Build IDs, not build numbers, identify records.
(function () {
  let userId = "";
  let generation = 0;
  let timer = null;
  let runner = { running: null, requested: false };
  let status = "local";
  let mode = "unknown";
  let sequence = 0;
  let failures = 0;
  let lastRunAt = 0;
  // Builds whose newer cloud version is waiting behind typing that is not saved yet. While any exist the device is not synchronised.
  let deferred = new Set();

  const journal = () => window.KLABS_BUILD_SYNC_JOURNAL;
  const transport = () => window.KLABS_GUARDED_BUILD_TRANSPORT;
  const client = () => window.KLABS_SUPABASE_CLIENT;
  const canWrite = () => typeof window.KLABS_CAN_WRITE === "function"
    ? window.KLABS_CAN_WRITE() : window.KLABS_ACCESS_STATE?.can_write !== false;
  const accountMatches = () => window.KLABS_ACCOUNT_ID === undefined || String(window.KLABS_ACCOUNT_ID || "") === userId;
  const current = (context) => context.userId === userId && context.generation === generation && accountMatches()
    && (!window.KLABS_BUILD_TAB_LOCK || window.KLABS_BUILD_TAB_LOCK.owns(context.userId));
  const context = () => ({ userId, generation, isCurrent() { return current(this); } });
  const records = () => (window.savedBuildRecords?.() || []).filter((record) => record && record.id);
  const clone = (value) => value == null ? value : JSON.parse(JSON.stringify(value));

  function canonical(value) {
    if (Array.isArray(value)) return value.map(canonical);
    if (value && typeof value === "object") {
      return Object.keys(value).sort().reduce((result, key) => {
        result[key] = canonical(value[key]);
        return result;
      }, {});
    }
    return value;
  }
  const equal = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
  // Sync decisions compare business content. The save/update stamps change on every autosave and are not business edits, and
  // legacy numeric ids are compared as the strings the cloud stores. Financial and every other field stay strictly compared.
  const VOLATILE = ["savedAt", "updatedAt"];
  const FINANCIAL = ["payments", "issuedInvoice"];
  const GENERIC_REASON = "Versions require review.";
  // Price, cost, labour, delivery, tax and deposit fields (and the components that carry costs) depend on one another: a total
  // or balance is only meaningful for the exact set of inputs it was calculated from. They are therefore never merged field by
  // field from two devices. The pattern also catches pricing fields added later.
  const PRICING_KEYS = new Set(["components", "blankCost", "blankId", "blankName", "blankMaker", "blankSeries", "blankSku", "jobType",
    "fulfilmentMethod", "jobCurrency"]);
  const PRICING_PATTERN = /^(labour|freight|packaging|delivery|markup|margin|target|pricing|final|natural|price|tax|gst|include(Gst|Tax)|deposit)/i;
  const isPricing = (key) => PRICING_KEYS.has(key) || PRICING_PATTERN.test(key);
  function strip(record) {
    if (!record || typeof record !== "object") return record;
    const copy = { ...record };
    VOLATILE.forEach((key) => delete copy[key]);
    delete copy._expectedBuildRevision;
    delete copy._buildGuardCreate;
    if (copy.id !== undefined && copy.id !== null) copy.id = String(copy.id);
    return copy;
  }
  const same = (a, b) => equal(strip(a), strip(b));
  // Only a build with typing that has not been saved yet is "being edited". A build that is merely open is not.
  function hasUnsaved(id) {
    const ui = window.KLABS_UI;
    if (typeof ui?.hasUnsavedEdits === "function") return !!ui.hasUnsavedEdits(String(id));
    return !!ui?.isBuildOpen?.(String(id));
  }
  // Top-level three-way merge against the verified baseline. Returns null unless every change is demonstrably safe:
  // no field changed differently on both sides, and this device never changes a financial field.
  function mergeThreeWay(base, mine, theirs) {
    if (!base || !mine || !theirs) return null;
    const b = strip(base), m = strip(mine), t = strip(theirs);
    const merged = { ...t };
    const keys = [...new Set([...Object.keys(b), ...Object.keys(m), ...Object.keys(t)])];
    const pricing = keys.filter(isPricing);
    const mineTouchedPricing = pricing.some((key) => !equal(m[key], b[key]));
    const theirsTouchedPricing = pricing.some((key) => !equal(t[key], b[key]));
    // Interdependent fields changed on both devices: consistency cannot be shown, so nothing is combined.
    if (mineTouchedPricing && theirsTouchedPricing && pricing.some((key) => !equal(m[key], t[key]))) return null;
    // A payment or invoice recorded elsewhere was calculated from the old pricing; a local pricing change is not applied over it.
    if (mineTouchedPricing && FINANCIAL.some((key) => !equal(t[key], b[key]) && !equal(m[key], t[key]))) return null;
    for (const key of keys) {
      const mineChanged = !equal(m[key], b[key]);
      const theirsChanged = !equal(t[key], b[key]);
      if (mineChanged && theirsChanged && !equal(m[key], t[key])) return null;
      if (mineChanged && FINANCIAL.includes(key) && !equal(m[key], t[key])) return null;
      if (mineChanged) {
        if (m[key] === undefined) delete merged[key];
        else merged[key] = clone(m[key]);
      }
    }
    VOLATILE.forEach((key) => {
      if (mine[key] !== undefined) merged[key] = mine[key];
      else if (theirs[key] !== undefined) merged[key] = theirs[key];
    });
    return merged;
  }
  function setStatus(value) {
    status = value;
    window.KLABS_UI?.onBuildSyncStatus?.(value);
  }
  function store(ctx, state) {
    if (!current(ctx)) throw new Error("The signed-in account changed.");
    journal().write(ctx.userId, state);
  }
  function refreshStatus(state) {
    if (Object.keys(state.conflicts).length) setStatus("error");
    else if (Object.keys(state.pending).length || deferred.size) setStatus("pending");
    else setStatus(canWrite() ? "synced" : "local");
  }
  async function detectMode(ctx) {
    const { data, error } = await client().rpc("klabs_build_guard_version");
    if (!current(ctx)) throw new Error("The signed-in account changed.");
    const state = journal().read(ctx.userId);
    if (!error && data === 2) {
      if (!state.guardSeen) {
        state.guardSeen = true;
        store(ctx, state);
      }
      mode = "guarded";
    } else if (error?.code === "PGRST202" && !state.guardSeen) {
      mode = "compatibility";
    } else {
      throw new Error("Could not verify the build protection mode. Changes remain on this device.");
    }
    window.KLABS_UI?.onBuildSyncMode?.(mode);
    return mode;
  }
  function rowRecord(row) {
    const record = { ...(row.payload || {}), id: String(row.client_id) };
    if (!record.buildNumber && row.build_number) record.buildNumber = String(row.build_number);
    return record;
  }
  function putLocal(ctx, record, id) {
    if (!current(ctx)) throw new Error("The signed-in account changed.");
    const list = records().filter((item) => String(item.id) !== id);
    if (record) list.unshift(record);
    const old = window.KLABS_SYNC_HYDRATION;
    window.KLABS_SYNC_HYDRATION = true;
    try {
      if (window.saveBuildRecords(list) === false) throw new Error("Could not save the local build.");
    }
    finally { window.KLABS_SYNC_HYDRATION = old; }
    if (record) window.KLABS_UI?.refreshOpenBuild?.(id, record);
    window.KLABS_UI?.refreshBuildViews?.();
  }
  // Applies a whole sync run's local changes (retired jobs removed, downloaded jobs saved) in one write and one redraw.
  // The resulting list is exactly what calling putLocal once per job would give: retired jobs removed, then each downloaded
  // job moved to the front in turn (so the last downloaded is first), the rest keeping their order. All or nothing: if the
  // save fails nothing is written and the caller stores no journal change, so the next run repeats it.
  function putLocalBatch(ctx, retire, hydrate) {
    if (!retire.length && !hydrate.length) return;
    if (!current(ctx)) throw new Error("The signed-in account changed.");
    // the same steps putLocal takes per job, replayed in memory (cheap) instead of in storage
    let list = records();
    for (const id of retire) list = list.filter((item) => String(item.id) !== id);
    for (const [id, record] of hydrate) {
      list = list.filter((item) => String(item.id) !== id);
      if (record) list.unshift(record);
    }
    const old = window.KLABS_SYNC_HYDRATION;
    window.KLABS_SYNC_HYDRATION = true;
    try {
      if (window.saveBuildRecords(list) === false) throw new Error("Could not save the local build.");
    }
    finally { window.KLABS_SYNC_HYDRATION = old; }
    for (const [id, record] of hydrate) if (record) window.KLABS_UI?.refreshOpenBuild?.(id, record);
    window.KLABS_UI?.refreshBuildViews?.();
  }
  function addConflict(state, id, local, cloud, revision, reason) {
    const old = state.conflicts[id];
    const history = old?.history || [];
    if (old && (!equal(old.local, local) || !equal(old.cloud, cloud) || old.revision !== revision)) {
      history.push({ local: old.local, cloud: old.cloud, revision: old.revision });
    }
    const kept = old?.reason && old.reason !== GENERIC_REASON ? old.reason : reason;
    state.conflicts[id] = { id, local: clone(local), cloud: clone(cloud), revision: revision || null,
      operation: state.pending[id]?.kind || "save", reason: kept, latest: reason, createdAt: old?.createdAt || new Date().toISOString(), history };
  }
  function archiveAuto(state, id, local, cloud, revision, rule, extra) {
    state.archive.push({ id, local: clone(local), cloud: clone(cloud), revision: revision || null, reason: rule,
      choice: "auto-resolved", resolvedAt: new Date().toISOString(), ...(extra || {}) });
  }
  async function fetchRows(ctx) {
    const rows = [];
    const seen = new Set();
    let expected = null;
    do {
      const { data, error, count } = await client().from("builds").select("*", { count: "exact" })
        .eq("user_id", ctx.userId).order("client_id", { ascending: true })
        .range(rows.length, rows.length + 499);
      if (error) throw new Error(error.message || "Could not read cloud builds.");
      if (!current(ctx)) throw new Error("The signed-in account changed.");
      if (!Array.isArray(data) || !Number.isInteger(count) || (expected !== null && expected !== count)) {
        throw new Error("The cloud build list changed or is incomplete. Try again.");
      }
      expected = count;
      for (const row of data) {
        const id = String(row.client_id || "");
        if (!id || seen.has(id)) throw new Error("The cloud build list changed or contains duplicate IDs. Try again.");
        seen.add(id);
        rows.push(row);
      }
      if ((!data.length && rows.length < expected) || rows.length > expected) {
        throw new Error("The cloud build list is incomplete. Try again.");
      }
    } while (rows.length < expected);
    return rows;
  }
  function schedule(delay = 700) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = null; run(); }, delay);
  }
  // A failed attempt (network, session, server) is not a conflict: records stay as they are and the attempt is retried
  // automatically with a growing delay. Only genuine version conflicts use the "error" status that asks for review.
  function failed(ctx, error) {
    console.error("[K-Labs Studio] Build sync could not complete:", error);
    if (!current(ctx)) return;
    let conflicts = false;
    try { conflicts = Object.keys(journal().read(ctx.userId).conflicts).length > 0; } catch (readError) { conflicts = false; }
    setStatus(conflicts ? "error" : "failed");
    failures = Math.min(failures + 1, 6);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = null; run(); }, Math.min(15000 * 2 ** (failures - 1), 300000));
  }
  // The server answers some degraded sessions (for example an expired token falling back to the public role) with an empty,
  // error-free list. A missing cloud row is only treated as a deletion once the live session is confirmed to be this account.
  async function confirmSession(ctx) {
    const auth = client().auth;
    if (!auth || typeof auth.getUser !== "function") throw new Error("Could not confirm the signed-in session. No records were changed.");
    let result;
    try { result = await auth.getUser(); }
    catch (error) { throw new Error("Could not confirm the signed-in session. No records were changed.", { cause: error }); }
    if (!current(ctx)) throw new Error("The signed-in account changed.");
    if (result?.error || String(result?.data?.user?.id || "") !== ctx.userId) {
      throw new Error("The signed-in session could not be confirmed. No records were changed.");
    }
  }
  async function reconcile(ctx) {
    const rows = await fetchRows(ctx);
    const snapshot = () => {
      const state = journal().read(ctx.userId);
      const local = new Map(records().map((record) => [String(record.id), record]));
      const ids = new Set([...local.keys(), ...rows.map((row) => String(row.client_id)), ...Object.keys(state.pending),
        ...Object.keys(state.baselines)]);
      return { state, local, ids };
    };
    let { state, local, ids } = snapshot();
    const cloud = new Map(rows.map((row) => [String(row.client_id), row]));
    const isAbsent = (id) => !cloud.has(id) && (state.baselines[id] || state.pending[id]?.kind === "delete"
      || state.pending[id]?.kind === "delete-intent");
    if ([...ids].some(isAbsent)) {
      await confirmSession(ctx);
      // Everything below runs without yielding, so no edit can slip in between reading the records and acting on them.
      ({ state, local, ids } = snapshot());
    }
    const hydrate = [];
    const retire = [];
    deferred = new Set();
    for (const id of ids) {
      const row = cloud.get(id);
      const remote = row ? rowRecord(row) : null;
      const here = local.get(id) || null;
      let base = state.baselines[id];
      let pending = state.pending[id];
      if (pending?.kind === "delete-intent") {
        if (here) {
          if (pending.previous) state.pending[id] = pending.previous;
          else delete state.pending[id];
          if (pending.previousConflict) state.conflicts[id] = pending.previousConflict;
          else delete state.conflicts[id];
          pending = state.pending[id];
        } else {
          pending = state.pending[id] = { kind: "delete", record: pending.record, token: pending.token };
        }
      }
      if (!pending && here && (!base || !same(here, base.payload))) {
        pending = state.pending[id] = { kind: "save", record: clone(here), token: `${Date.now()}-${++sequence}` };
      }
      if (!row && pending?.kind === "delete" && !here) {
        // Deleted here and already absent in the cloud (deleted elsewhere, or the server completed a delete whose reply was
        // lost, or the build was never uploaded): the intended end state already holds. Nothing is left to review.
        if (state.conflicts[id]) state.archive.push({ ...clone(state.conflicts[id]), resolvedAt: new Date().toISOString(), choice: "deleted" });
        delete state.pending[id];
        delete state.conflicts[id];
        delete state.baselines[id];
        continue;
      }
      if (!row && !pending && base && here && same(here, base.payload)) {
        // Deleted on another device while this copy has not been edited since it last matched the cloud: no local change can
        // be lost, so the record is retired (archived on this device) instead of being kept or re-uploaded.
        if (window.KLABS_UI?.isBuildOpen?.(id)) continue; // retired by a later run once it is closed
        state.archive.push({ id, local: clone(here), cloud: null, revision: base.revision,
          reason: "Deleted on another device", archivedAt: new Date().toISOString() });
        delete state.conflicts[id];
        delete state.baselines[id];
        retire.push(id);
        continue;
      }
      const typing = !!here && hasUnsaved(id);
      // This device holds nothing of its own: no saved change since it last matched the cloud.
      const unedited = !!(here && base && same(here, base.payload)
        && (!pending || (pending.kind === "save" && same(pending.record, base.payload))));
      const adopt = (rule) => {
        const conflict = state.conflicts[id];
        archiveAuto(state, id, here, remote, row.updated_at, rule, conflict ? { conflict: clone(conflict) } : {});
        delete state.conflicts[id];
        delete state.pending[id];
        state.baselines[id] = { revision: row.updated_at, payload: clone(remote) };
        if (!same(here, remote)) hydrate.push([id, remote]);
      };
      if (state.conflicts[id]) {
        // An existing conflict is reassessed every time. It is cleared only when nothing on this device can be lost.
        const mine = pending?.record || here;
        const deleting = pending?.kind === "delete" || pending?.kind === "delete-intent";
        if (deleting) {
          // A deletion intention is never cleared, resurrected or overridden automatically.
          addConflict(state, id, mine, remote, row?.updated_at, GENERIC_REASON);
          continue;
        }
        if (row && mine && same(mine, remote)) {
          adopt("Both versions are now the same");
          continue;
        }
        if (row && unedited) {
          if (typing) { deferred.add(id); continue; } // being typed into: the cloud version is taken once that has been saved or abandoned
          adopt("This device had no changes of its own; the cloud version was taken");
          continue;
        }
        if (row && base && pending?.kind === "save") {
          const merged = mergeThreeWay(base.payload, pending.record, remote);
          if (merged) {
            if (typing) { deferred.add(id); continue; }
            archiveAuto(state, id, pending.record, remote, row.updated_at, "Non-overlapping changes were merged",
              { conflict: clone(state.conflicts[id]) });
            delete state.conflicts[id];
            state.baselines[id] = { revision: row.updated_at, payload: clone(remote) };
            state.pending[id] = { kind: "save", record: clone(merged), token: `${Date.now()}-${++sequence}` };
            hydrate.push([id, merged]);
            continue;
          }
        }
        addConflict(state, id, mine, remote, row?.updated_at, GENERIC_REASON);
        continue;
      }
      if (pending) {
        if (pending.kind === "delete" && here) putLocal(ctx, null, id);
        if (pending.kind === "save" && row && pending.inflight && same(remote, pending.inflight.payload)
          && (!base || row.updated_at !== base.revision)) {
          // The server already holds the version this device was sending when the reply was lost: not a foreign change.
          base = state.baselines[id] = { revision: row.updated_at, payload: clone(remote) };
          delete pending.inflight;
        }
        if (pending.kind === "save" && remote && same(pending.record, remote)) {
          state.baselines[id] = { revision: row.updated_at, payload: clone(remote) };
          delete state.pending[id];
        } else if (pending.kind === "save" && !row && base) {
          addConflict(state, id, pending.record || here, null, null,
            "This build was edited on this device but deleted on another device. Keep the edited version or confirm the deletion.");
        } else if (pending.kind === "save" && row && base && row.updated_at === base.revision && same(remote, base.payload)) {
          // The cloud has not moved. A save that only changed stamps is not worth uploading.
          if (same(pending.record, base.payload)) delete state.pending[id];
        } else if (pending.kind === "save" && row && base) {
          const merged = mergeThreeWay(base.payload, pending.record, remote);
          if (merged) {
            if (typing) { deferred.add(id); continue; }
            archiveAuto(state, id, pending.record, remote, row.updated_at, "Non-overlapping changes were merged");
            state.baselines[id] = { revision: row.updated_at, payload: clone(remote) };
            state.pending[id] = { kind: "save", record: clone(merged), token: `${Date.now()}-${++sequence}` };
            hydrate.push([id, merged]);
          } else {
            addConflict(state, id, pending.record || here, remote, row.updated_at,
              "This device and the cloud both changed this build since they last matched.");
          }
        } else if (pending.kind === "save" && row && !base) {
          addConflict(state, id, pending.record || here, remote, row.updated_at,
            "The cloud version has no verified common baseline with this device.");
        } else if (pending.kind === "delete" && row && (!base || row.updated_at !== base.revision || !same(remote, base.payload))) {
          // Deleted here but changed on another device since they last matched: the server refuses the stale delete, so it
          // must be reviewed (keep the cloud version or confirm the deletion) instead of failing and retrying forever.
          addConflict(state, id, pending.record || here, remote, row.updated_at,
            "This build was deleted on this device but changed on another device. Keep the cloud version or confirm the deletion.");
        }
      } else if (row) {
        if (here && base && !same(here, remote)) {
          if (typing) { deferred.add(id); continue; } // being typed into: refreshed after it has been saved
          state.archive.push({ id, local: clone(here), cloud: clone(remote), revision: row.updated_at,
            reason: "Cloud update", archivedAt: new Date().toISOString() });
        }
        state.baselines[id] = { revision: row.updated_at, payload: clone(remote) };
        if (!here || !same(here, remote)) hydrate.push([id, remote]);
      } else if (base) {
        if (here) addConflict(state, id, here, null, null, "The cloud build was deleted.");
        else delete state.baselines[id];
      }
    }
    // The local copies are brought up to date first: if that fails nothing is recorded as done and the next run repeats it.
    putLocalBatch(ctx, retire, hydrate);
    store(ctx, state);
    return state;
  }
  async function flush(ctx) {
    let state = await reconcile(ctx);
    if (!canWrite()) { refreshStatus(state); return; }
    const activeMode = await detectMode(ctx);
    if (!current(ctx) || !canWrite()) return;
    for (const id of Object.keys(state.pending)) {
      if (!current(ctx) || !canWrite()) return;
      state = journal().read(ctx.userId);
      const entry = state.pending[id];
      if (!entry || state.conflicts[id]) continue;
      const base = state.baselines[id];
      if (entry.kind === "delete" && !base) throw new Error("Deletion has no verified cloud revision.");
      try {
        let result;
        if (entry.kind === "save") {
          // Durably note exactly what is about to be sent, so a lost reply can be recognised as this device's own write.
          entry.inflight = { revision: base?.revision || null, payload: clone(entry.record) };
          store(ctx, state);
        }
        if (entry.kind === "delete") await transport().remove(client(), ctx, id, base.revision, activeMode);
        else result = await transport().save(client(), ctx, entry.record, base?.revision || null, activeMode);
        if (!current(ctx)) return;
        state = journal().read(ctx.userId);
        if (entry.kind === "delete") delete state.baselines[id];
        else state.baselines[id] = { revision: result.updated_at, payload: clone(rowRecord(result)) };
        if (state.pending[id]?.token === entry.token) delete state.pending[id];
        else if (state.pending[id]) delete state.pending[id].inflight;
        store(ctx, state);
      } catch (error) {
        if (!current(ctx)) return;
        try { await reconcile(ctx); }
        catch (readError) { console.error("[K-Labs Studio] Could not check cloud versions:", readError); }
        failed(ctx, error);
        return;
      }
    }
    if (current(ctx)) {
      refreshStatus(journal().read(ctx.userId));
      failures = 0;
      if (deferred.size) schedule(5000);   // a cloud change is waiting behind unsaved typing: look again shortly
    }
  }
  async function run() {
    if (!userId) return;
    const active = runner;
    if (active.running) {
      active.requested = true;
      await active.running;
      if (active === runner && active.requested) return run();
      return;
    }
    const ctx = context();
    active.requested = false;
    lastRunAt = Date.now();
    active.running = (async () => {
      try { await flush(ctx); }
      catch (error) { failed(ctx, error); }
    })();
    await active.running;
    active.running = null;
    if (active === runner && active.requested) {
      active.requested = false;
      schedule();
    }
  }
  const financialKey = (account) => `klabs-financial-operation:${account}`;
  function pendingFinancial() {
    if (!userId) return null;
    const raw = window.localStorage.getItem(financialKey(userId));
    if (!raw) return null;
    const operation = JSON.parse(raw);
    if (!operation || operation.account !== userId || !operation.id || !operation.buildId ||
        !operation.revision || !operation.kind || !operation.data) {
      throw new Error("The pending financial operation is invalid. No new transaction was submitted.");
    }
    return operation;
  }
  let recordRemoval = false;
  async function recordRemovalSupported() {
    if (recordRemoval) return true;
    try {
      const { data, error } = await client().rpc("klabs_record_removal_version");
      recordRemoval = !error && data === 1;
    } catch (error) {
      recordRemoval = false;
    }
    return recordRemoval;
  }
  async function financialOperation(buildId, kind, data) {
    if (!userId || !accountMatches() || !canWrite() || window.navigator?.onLine === false ||
        !window.crypto?.randomUUID || !client()) {
      throw new Error("Connect and sign in to record financial transactions.");
    }
    const ctx = context();
    if (!current(ctx)) throw new Error("This tab does not own the account lock.");
    let operation = pendingFinancial();
    if (operation) {
      if (operation.buildId !== String(buildId)) {
        throw new Error("A previous financial operation needs confirmation on another build.");
      }
      if (kind !== operation.kind || !equal(data, operation.data)) {
        throw new Error("Retry the previous unconfirmed financial operation before starting another.");
      }
    } else {
      await run();
      if (!current(ctx) || mode !== "guarded" || status !== "synced") {
        throw new Error("Synchronise and resolve build conflicts before recording a financial transaction.");
      }
      const state = journal().read(ctx.userId);
      const id = String(buildId);
      const base = state.baselines[id];
      const local = records().find(item => String(item.id) === id);
      if (!base?.revision || !local || !same(local, base.payload) || state.pending[id] || state.conflicts[id]) {
        throw new Error("Save and synchronise this build before recording a financial transaction.");
      }
      operation = { account: ctx.userId, id: window.crypto.randomUUID(), buildId: id,
        revision: base.revision, kind, data: clone(data) };
      window.localStorage.setItem(financialKey(ctx.userId), JSON.stringify(operation));
    }
    const wasUncertain = operation.uncertain === true;
    operation.uncertain = true;
    window.localStorage.setItem(financialKey(ctx.userId), JSON.stringify(operation));
    let response;
    try {
      response = await client().rpc("klabs_financial_operation", {
        p_build_id: operation.buildId, p_revision: operation.revision,
        p_operation_id: operation.id, p_kind: operation.kind, p_data: operation.data,
      });
    } catch (error) {
      throw new Error("The result is unconfirmed. Retry the pending financial operation before making another payment.", { cause: error });
    }
    const { data: result, error } = response;
    if (error) {
      if (!wasUncertain && /^(P0001|P0010|22[0-9A-Z]{3}|23[0-9A-Z]{3}|42501|PGRST202)$/.test(error.code || "")) {
        window.localStorage.removeItem(financialKey(ctx.userId));
        throw Object.assign(new Error(error.message || "The financial operation was rejected."), { code: error.code });
      }
      throw new Error("The result is unconfirmed. Retry the pending financial operation before making another payment.");
    }
    if (!result || result.user_id !== ctx.userId || String(result.client_id) !== operation.buildId ||
        !result.updated_at || !result.payload) {
      throw new Error("The server response could not be verified. Retry the pending financial operation.");
    }
    if (!current(ctx)) throw new Error("The account changed. Retry the pending financial operation in the original account.");
    const latest = await client().from("builds").select("*").eq("user_id", ctx.userId)
      .eq("client_id", operation.buildId);
    if (latest.error || !Array.isArray(latest.data) || latest.data.length !== 1) {
      throw new Error("The operation was acknowledged, but the latest build could not be verified. Retry it.");
    }
    if (!current(ctx)) throw new Error("The account changed. Retry the pending financial operation in the original account.");
    const state = journal().read(ctx.userId);
    const base = state.baselines[operation.buildId];
    const local = records().find(item => String(item.id) === operation.buildId) || null;
    const remoteRow = latest.data[0];
    const remote = rowRecord(remoteRow);
    const alreadyReconciled = base?.revision === result.updated_at && same(base.payload, remote) && same(local, remote);
    if (state.pending[operation.buildId] || state.conflicts[operation.buildId] ||
        !base || (!alreadyReconciled && (base.revision !== operation.revision || !same(local, base.payload))) ||
        remoteRow.updated_at !== result.updated_at) {
      addConflict(state, operation.buildId, local, remote, remoteRow.updated_at,
        "A financial operation was acknowledged while this build changed. Review both versions.");
      store(ctx, state);
      setStatus("error");
      window.localStorage.removeItem(financialKey(ctx.userId));
      return { operation, record: remote, conflict: true };
    }
    state.baselines[operation.buildId] = { revision: remoteRow.updated_at, payload: clone(remote) };
    store(ctx, state);
    putLocal(ctx, remote, operation.buildId);
    window.localStorage.removeItem(financialKey(ctx.userId));
    refreshStatus(state);
    return { operation, record: remote, conflict: false };
  }
  function enqueue(kind, record) {
    if (!userId || !canWrite()) return false;
    if (!accountMatches()) {
      setStatus("error");
      throw new Error("The signed-in account changed. The build was not synchronised.");
    }
    if (!record?.id) throw new Error("A stable build ID and complete record are required.");
    const ctx = context();
    try {
      const state = journal().read(userId);
      const id = String(record.id);
      const previousPending = state.pending[id];
      const previousConflict = state.conflicts[id];
      state.pending[id] = { kind, record: clone(record), token: `${Date.now()}-${++sequence}` };
      if (previousPending?.inflight) state.pending[id].inflight = previousPending.inflight;
      if (kind === "delete-intent") {
        state.pending[id].previous = clone(previousPending);
        state.pending[id].previousConflict = clone(previousConflict);
      }
      if (kind !== "delete-intent" && state.conflicts[id]) {
        addConflict(state, id, record, state.conflicts[id].cloud, state.conflicts[id].revision,
          "Local changes require review.");
      }
      store(ctx, state);
      if (status !== "error") setStatus("pending");
      if (kind !== "delete-intent") schedule();
      return true;
    } catch (error) {
      console.error("[K-Labs Studio] Could not preserve pending build change:", error);
      setStatus("error");
      throw error;
    }
  }
  function confirmDelete(id) {
    if (!userId || !canWrite()) return;
    const ctx = context();
    const state = journal().read(userId);
    const entry = state.pending[id];
    if (!entry || entry.kind !== "delete-intent") throw new Error("The deletion was not safely prepared.");
    state.pending[id] = { kind: "delete", record: entry.record, token: entry.token };
    if (state.conflicts[id]) addConflict(state, id, entry.record, state.conflicts[id].cloud,
      state.conflicts[id].revision, "Deletion requires review.");
    store(ctx, state);
    schedule();
  }
  async function resolve(id, choice, expectedRevision) {
    if (!canWrite()) throw new Error("This account is read-only.");
    if (choice !== "local" && choice !== "cloud") throw new Error("Choose a version to keep.");
    if (hasUnsaved(id)) throw new Error("This build has typing that is not saved yet. Wait for it to save, then review again.");
    const ctx = context();
    const activeMode = await detectMode(ctx);
    if (!current(ctx) || !canWrite()) throw new Error("The account or write permission changed.");
    const rows = await fetchRows(ctx);
    const row = rows.find((item) => String(item.client_id) === String(id));
    let state = journal().read(ctx.userId);
    const conflict = state.conflicts[id];
    if (!conflict) throw new Error("This conflict is no longer available.");
    if ((row?.updated_at || null) !== expectedRevision || conflict.revision !== expectedRevision) {
      addConflict(state, id, conflict.local, row ? rowRecord(row) : null, row?.updated_at, "Cloud version changed. Review it again.");
      store(ctx, state);
      throw new Error("The cloud version changed. Review both versions again.");
    }
    const known = state.baselines[id];
    // A pending deletion IS this device's change ("Confirm deletion" in the review), even though the deleted copy itself
    // is unedited; build-sync-diff.js offers that choice for delete conflicts, so it is not refused here.
    if (choice === "local" && state.pending[id]?.kind !== "delete" && row && known && conflict.local
      && same(conflict.local, known.payload) && !same(conflict.local, rowRecord(row))) {
      throw new Error("This device has no changes of its own to keep. Use the cloud version instead.");
    }
    if (choice === "local" && row && conflict.local && !equal(conflict.local.issuedInvoice, rowRecord(row).issuedInvoice)) {
      throw new Error("An issued invoice cannot be replaced. Use the cloud version instead.");
    }
    state.archive.push({ ...clone(conflict), resolvedAt: new Date().toISOString(), choice });
    store(ctx, state);
    const pending = state.pending[id];
    if (choice === "local") {
      if (pending?.kind === "delete") {
        if (row) await transport().remove(client(), ctx, id, row.updated_at, activeMode);
      } else {
        if (!conflict.local) throw new Error("There is no local version to save.");
        const saved = await transport().save(client(), ctx, conflict.local, row?.updated_at || null, activeMode);
        row && (row.updated_at = saved.updated_at);
        if (!row) rows.push(saved);
      }
    }
    if (!current(ctx)) throw new Error("The signed-in account changed.");
    if (hasUnsaved(id)) throw new Error("This build has typing that is not saved yet. Wait for it to save, then review again.");
    state = journal().read(ctx.userId);
    if (!equal(state.conflicts[id], conflict) || state.pending[id]?.token !== pending?.token) {
      throw new Error("The local version changed during review. Review it again.");
    }
    const kept = choice === "cloud" ? (row ? rowRecord(row) : null) :
      (pending?.kind === "delete" ? null : conflict.local);
    const savedRow = choice === "local" && !row ? rows[rows.length - 1] : row;
    if (kept && savedRow) state.baselines[id] = { revision: savedRow.updated_at, payload: clone(kept) };
    else delete state.baselines[id];
    putLocal(ctx, kept, String(id));
    delete state.pending[id];
    delete state.conflicts[id];
    store(ctx, state);
    refreshStatus(state);
  }
  window.KLABS_BUILD_SYNC = {
    onAuthStateChanged(session) {
      const next = session?.user?.id || "";
      if (next !== userId) {
        if (timer) clearTimeout(timer);
        timer = null;
        userId = next;
        generation++;
        mode = "unknown";
        window.KLABS_UI?.onBuildSyncMode?.(mode);
        runner = { running: null, requested: false };
      }
      if (!userId) { setStatus("local"); return Promise.resolve(); }
      setStatus("pending");
      return run();
    },
    getStatus: () => status,
    getMode: () => mode,
    pendingFinancial,
    financialOperation,
    // Q32: whether the server lets a builder remove an issued invoice, a payment entry or an invoiced build
    // (supabase/migrations/20261123000000_q32_record_removal.sql). Until it does, Studio explains instead of failing a sync.
    recordRemovalSupported,
    retryFinancial() {
      const operation = pendingFinancial();
      if (!operation) throw new Error("There is no pending financial operation.");
      return financialOperation(operation.buildId, operation.kind, operation.data);
    },
    notifyBuildSaved: (record) => enqueue("save", record),
    notifyBuildDeleted: (record) => enqueue("delete-intent", record),
    confirmBuildDeleted: confirmDelete,
    getConflicts() { return userId ? clone(journal().read(userId).conflicts) : {}; },
    // Read-only facts the review screen needs to explain a conflict and to offer only safe choices.
    getConflictContext() {
      if (!userId) return {};
      const state = journal().read(userId);
      const out = {};
      for (const id of Object.keys(state.conflicts)) {
        const base = state.baselines[id];
        out[id] = { baseline: clone(base?.payload || null), baselineRevision: base?.revision || null,
          localUnedited: !!(base && state.conflicts[id].local && same(state.conflicts[id].local, base.payload)),
          pendingKind: state.pending[id]?.kind || null, unsaved: hasUnsaved(id) };
      }
      return out;
    },
    resolveConflict: resolve,
    retry: run,
  };
  window.addEventListener?.("online", () => { if (userId) run(); });
  // Another device may have changed or deleted records while this one was in the background: refresh when it returns.
  window.document?.addEventListener?.("visibilitychange", () => {
    if (userId && window.document.visibilityState === "visible" && Date.now() - lastRunAt > 20000) run();
  });
})();
