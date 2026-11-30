// js/studio-visuals.js
// Blank visual and guide-marker renderer for the layout screen.

(function () {
  window.StudioVisuals = window.StudioVisuals || {};

  const VIEW_BOX = { width: 1000, height: 180 };
  const TRACK = { left: 56, right: 944, y: 90 };
  const MAX_MARKERS = 40;

  let container = null;
  let markerLayer = null;
  let guideList = null;
  let markers = [];
  let activeIndex = -1;
  let wired = false;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function numberOrZero(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function ensureElements() {
    if (!container) container = document.getElementById('studioRodContainer');
    if (!container) return false;
    if (!markerLayer) markerLayer = container.querySelector('#rodBlankMarkerLayer');
    if (!markerLayer) return false;
    if (!guideList) guideList = document.getElementById('guideSpacingCards');
    if (!wired) wireInteractions();
    return true;
  }

  function createMarker(index) {
    const ns = 'http://www.w3.org/2000/svg';
    const g = document.createElementNS(ns, 'g');
    g.classList.add('rod-marker');
    g.dataset.guideIndex = String(index);
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `Guide ${index + 1}`);
    g.innerHTML = `
      <circle class="rod-marker__halo" cx="0" cy="0" r="18"></circle>
      <circle class="rod-marker__core" cx="0" cy="0" r="9"></circle>
      <circle class="rod-marker__dot" cx="0" cy="0" r="3.5"></circle>
    `;
    g.style.transformBox = 'fill-box';
    g.style.transformOrigin = 'center center';
    g.style.transition = 'transform 320ms cubic-bezier(.2,.8,.2,1), opacity 180ms ease';
    markerLayer.appendChild(g);
    return g;
  }

  function ensurePool(count) {
    while (markers.length < count && markers.length < MAX_MARKERS) {
      markers.push(createMarker(markers.length));
    }
  }

  function setMarkerTransform(marker, x, y) {
    marker.style.transform = `translate(${x}px, ${y}px)`;
  }

  function setActiveIndex(index) {
    activeIndex = typeof index === 'number' && index >= 0 ? index : -1;
    if (!guideList || !markers.length) return;

    guideList.querySelectorAll('[data-guide-index]').forEach((row) => {
      const isActive = Number(row.dataset.guideIndex) === activeIndex;
      row.classList.toggle('guide-spacing-row--active', isActive);
      row.setAttribute('aria-current', isActive ? 'true' : 'false');
    });

    markers.forEach((marker, index) => {
      marker.classList.toggle('rod-marker--active', index === activeIndex);
    });
  }

  function findGuideIndexFromTarget(target) {
    const item = target && target.closest ? target.closest('[data-guide-index]') : null;
    if (!item) return -1;
    const index = Number(item.dataset.guideIndex);
    return Number.isFinite(index) ? index : -1;
  }

  function wireInteractions() {
    wired = true;

    container.addEventListener('pointermove', (event) => {
      const index = findGuideIndexFromTarget(event.target);
      if (index >= 0) setActiveIndex(index);
    });
    container.addEventListener('pointerleave', () => setActiveIndex(-1));
    container.addEventListener('click', (event) => {
      const index = findGuideIndexFromTarget(event.target);
      if (index >= 0) setActiveIndex(index);
    });
    container.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        const index = findGuideIndexFromTarget(event.target);
        if (index >= 0) {
          event.preventDefault();
          setActiveIndex(index);
        }
      }
    });

    if (guideList) {
      guideList.addEventListener('pointermove', (event) => {
        const index = findGuideIndexFromTarget(event.target);
        if (index >= 0) setActiveIndex(index);
      });
      guideList.addEventListener('pointerleave', () => setActiveIndex(-1));
      guideList.addEventListener('click', (event) => {
        const index = findGuideIndexFromTarget(event.target);
        if (index >= 0) setActiveIndex(index);
      });
    }

    document.addEventListener('click', (event) => {
      if (!container.contains(event.target) && !(guideList && guideList.contains(event.target))) {
        setActiveIndex(-1);
      }
    });
  }

  // Q59: the tip-top sits at the tip end of the blank (position 0). It is drawn as an open ring so it never reads as a guide.
  let tipTop = null;
  function ensureTipTop() {
    if (tipTop && tipTop.isConnected) return tipTop;
    const ns = 'http://www.w3.org/2000/svg';
    tipTop = document.createElementNS(ns, 'g');
    tipTop.classList.add('rod-tip-top');
    tipTop.setAttribute('aria-label', 'Tip-top at the tip');
    tipTop.setAttribute('transform', `translate(${TRACK.right} ${TRACK.y})`);
    tipTop.innerHTML = '<circle class="rod-tip-top__ring" cx="0" cy="0" r="8"></circle>';
    markerLayer.insertBefore(tipTop, markerLayer.firstChild);
    return tipTop;
  }

  function hideMarker(marker) {
    marker.style.display = 'none';
    marker.setAttribute('aria-hidden', 'true');
    marker.setAttribute('tabindex', '-1');
    marker.classList.remove('rod-marker--active', 'rod-marker--selected');
  }

  function showMarker(marker) {
    marker.style.display = '';
    marker.removeAttribute('aria-hidden');
    marker.setAttribute('tabindex', '0');
  }

  // Each guide sits at its own calculated distance from the tip, to one scale for the whole blank shown: the tip at the
  // right-hand end, the stripper (the last row, furthest from the tip) at the left, butt side. The scale is the
  // stripper's calculated position, so every guide stays on the blank in proportion even when the guides cannot reach
  // the target exactly. Unused markers are removed from view.
  function positionsFor(r, state) {
    const rows = Array.isArray(r && r.rows) ? r.rows : [];
    const guideCount = Math.max(0, Math.min(numberOrZero(state && state.guideCount) || rows.length, rows.length));
    const active = rows.slice(0, guideCount).filter((row) => Number.isFinite(Number(row.cum)) && Number(row.cum) >= 0);
    const span = active.reduce((max, row) => Math.max(max, Number(row.cum)), 0);
    return active.map((row) => ({
      row,
      ratio: span > 0 ? clamp(Number(row.cum) / span, 0, 1) : 0,
      x: TRACK.right - (TRACK.right - TRACK.left) * (span > 0 ? clamp(Number(row.cum) / span, 0, 1) : 0),
    }));
  }

  function update(r, state) {
    if (!ensureElements() || !r || !Array.isArray(r.rows)) return;

    const placed = positionsFor(r, state);
    ensureTipTop();
    ensurePool(placed.length);

    placed.forEach(({ row, x }, index) => {
      const marker = markers[index];
      showMarker(marker);
      marker.dataset.guideIndex = String(index);
      marker.dataset.positionMm = String(row.cum);
      marker.classList.toggle('rod-marker--stripper', index === placed.length - 1);
      const measurementText = window.KLABS_MEASUREMENTS && typeof window.KLABS_MEASUREMENTS.formatValue === 'function'
        ? window.KLABS_MEASUREMENTS.formatValue(row.cum)
        : `${row.cum.toFixed(1)} mm`;
      marker.setAttribute('aria-label', `Guide ${row.g}${index === placed.length - 1 ? ' (stripper)' : ''}: ${measurementText} from the tip`);
      marker.setAttribute('aria-pressed', String(index === activeIndex));
      setMarkerTransform(marker, x, TRACK.y);
    });

    for (let i = placed.length; i < markers.length; i++) hideMarker(markers[i]);

    if (activeIndex >= placed.length) {
      setActiveIndex(-1);
    } else {
      setActiveIndex(activeIndex);
    }
  }

  window.StudioVisuals.positionsFor = positionsFor;
  window.StudioVisuals.TRACK = TRACK;
  window.StudioVisuals.update = update;
})();
