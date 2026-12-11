/* Q18 Demo Mode: the demonstration player and its director. Loaded only on a Demo Mode page, after Studio's interface.
 *
 * The director works the real Studio screens the way a person would - it taps real buttons and types into real fields,
 * one character at a time - so Studio's own handlers, checks, pricing (quoteMaths) and saving run exactly as in normal
 * use. It never writes data, works out figures or bypasses Studio navigation. Every change happens inside one director
 * step (KLABS_DEMO.claimDirector in js/demo-mode.js); outside it - and while the visitor has paused the demonstration -
 * the demo Store refuses all writes, and the visitor shield turns away the visitor's own taps and typing, so the
 * visitor watches and only the player's controls respond.
 *
 * The journey follows Jordan Ellis's job from enquiry to paid in full: 1 enquiry and customer, 2 rod specification,
 * 3 components, 4 live pricing (Rod Price and Your Return) and courier delivery, 5 the customer quote, 6 the customer accepts (Confirm
 * Build), 7 the deposit, 8 workshop progress, 9 the final payment and Mark Complete, 10 the final invoice and the
 * completed build summary. Payments and the invoice go through Studio's own screens to a local demo-only stand-in for
 * the payment service (js/public-entry.js); every document is shown with a DEMO watermark (css/studio.css).
 * Replay and the chapter controls reload the demonstration page (?demo&chapter=N), so every run starts from the same
 * fresh in-memory data without leaving Demo Mode; chapters before the chosen one are worked through quickly on the
 * same real screens.
 *
 * Pacing (Phase 3): one steady typing speed and one short beat between actions. Before every action its control is
 * brought fully into view, and the control is highlighted (data-demo-highlight, css/studio.css) while it is used, so
 * nothing changes off screen and every tap, entry and choice is obvious. Key moments get a short hold (1-2 s).
 *
 * Phase 3 review: a control is brought into view with the smallest scroll that shows it whole (so the page moves on in
 * reading order), and centred only if that is not enough. A watchdog stops the demonstration calmly - "Demonstration
 * paused. Press Replay to watch again." - if one step cannot finish within WATCHDOG_MS of playing time (paused time
 * does not count); the stuck step can do nothing afterwards. DEMO_BUILD is checked against the other demonstration
 * files before anything is shown (js/public-entry.js), so an older cached copy is never run with newer ones.
 *
 * Q24: a second journey, the Components Library (COMPONENTS_JOURNEY), chosen on the introduction (Build a Rod |
 * Components Library) and played by the same player and director on the same real screens: a new component, a new Fuji
 * guide family, seven sizes from Sizes & Prices with their own Buy and Sell prices, an edit, Duplicate Family, then the
 * v280 picker's sizes and quantities and one Add to Build on a Components job, with its Components Cost and Job Price.
 * Its Replay and chapters reload ?demo&tour=components&chapter=N, so it starts from the same fresh in-memory data.
 *
 * Q44: a third journey, the Workshop tools (WORKSHOP_JOURNEY), chosen on the introduction and played the same way on the
 * real tool screens with their own calculations: Guide Setup (spacing inputs, orientation - spinning, casting Standard,
 * the Progressive, Acute and Offset spirals, left and right - then the placement view), Grip Wrap (straight, tapered and
 * the cut template preview; printing stays off), Diameter & Circumference both ways with wraps, KR Guide Layout and Thread
 * Design Studio (a diamond design, its rod size and its marking steps). The last two are embedded tool documents, worked
 * through the same way inside their frames (ftap, fshow, funtil). Replay and chapters reload ?demo&tour=workshop&chapter=N. */
(function () {
  "use strict";
  const DEMO_BUILD = "build148-v385";
  // Milliseconds. key: every typed character; beat: before and after every action, and between chapters; a caption is
  // read for captionBase + captionPerChar per character; scroll: reading down a document; view: the longest wait for a
  // control to come fully into view.
  const PACE = Object.freeze({ key: 60, beat: 600, transition: 1850, captionBase: 2700, captionPerChar: 26, scroll: 4600, view: 1500 });
  const STEP_TIMEOUT_MS = 10000;
  const WATCHDOG_MS = 20000;
  const SETTLE_LIMIT_MS = 5000;
  const RESTING = "Fictional records stay in the demo.";
  const PLAYING = "Demonstration playing. Fictional records stay in the demo.";
  const FINISHED = "That's the job, from enquiry to paid in full. Replay or pick a chapter.";
  const FINISHED_COMPONENTS = "That's the library, new part to priced job. Replay or pick a chapter.";
  const FINISHED_WORKSHOP = "That's the Workshop, guides to thread design. Replay or pick a chapter.";
  const STOPPED = "Demonstration paused. Press Replay to watch again.";
  const PAUSED = "Paused. Press Play to carry on.";
  const skippingTo = (title, n) => `Skipping ahead to chapter ${n}: ${title}...`;

  const freeze = (value) => {
    if (value && typeof value === "object") { Object.values(value).forEach(freeze); Object.freeze(value); }
    return value;
  };
  const toggle = (bodyId) => `[aria-controls="${bodyId}"]`;
  const cssString = (text) => `"${String(text).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
  // The journey. Steps: caption(text), tap(selector), type(selector, text), open(section toggle), pick([category,
  // subcategory, component], quantity) from the component library - the quantity is set in the library before Add to
  // Build -, qty(component, quantity) on its line, name(build name) for the
  // new build, date(selector, daysAhead), show(selector or [selectors], ms) - brought into view and
  // highlighted for a moment -, until(selector visible), untilHidden(selector), untilValue(selector, value),
  // untilText(selector, text), scroll(selector) and hold(ms) on a key moment. Q24 adds select(field, option) for one of
  // Studio's lists, choose(name) for a category, family or size in the component library, and pickQty(component,
  // quantity) for a component's quantity there; the picker stays open until Add to Build is tapped.
  const stageContinue = (n) => `#layoutScreen [data-guide-stage-continue="${n}"]`;
  const orientation = (attribute, value) => `#workshopToolSpiral [data-${attribute}="${value}"]`;
  const JOURNEY = freeze([
    { title: "Enquiry", steps: [
      ["caption", "New enquiry: Jordan Ellis wants a snapper spin rod."],
      ["tap", "#homeEnterRodBtn"],
      ["caption", "Jordan is new, so add their details."],
      ["tap", "#customerFinderAddNewAction"],
      ["type", "#customerFinderNewCustomerName", "Jordan Ellis"],
      ["type", "#customerFinderNewPhone", "021 555 0142"],
      ["type", "#customerFinderNewEmail", "jordan.ellis@example.com"],
      ["type", "#customerFinderNewAddress1", "8 Dune Street"],
      ["type", "#customerFinderNewSuburb", "Mount Maunganui"],
      ["type", "#customerFinderNewCity", "Tauranga"],
      ["type", "#customerFinderNewRegion", "Bay of Plenty"],
      ["type", "#customerFinderNewPostcode", "3116"],
      ["type", "#customerFinderNewCountry", "New Zealand"],
      ["caption", "Save the customer. Studio starts the build."],
      ["tap", "#customerFinderSubmitNewCustomerBtn"],
      ["untilHidden", "#customerFinderSheet"],
      ["until", "#workshopScreen.active"],
      ["untilValue", "#quoteCustomerName", "Jordan Ellis"],
      // The build starts with its real name; renaming stays in the build's ••• menu and is not demonstrated.
      ["name", "7' Snapper Spin"],
      ["untilText", "#quoteBuilderTitle", "7' Snapper Spin"],
    ] },
    { title: "Rod spec", steps: [
      ["caption", "Set the expected completion date and add a note."],
      ["open", toggle("workshopBuildSpecsBody")],
      ["date", "#quoteEstimatedCompletionDate", 21],
      ["type", "#quoteNotes", "Black wraps with gloss finish. Split grip."],
      ["caption", "Record the length, reel seat and grip sizes."],
      ["type", "#quoteSpecFinishedRodLength", "2134"],
      // Measurement first, then the point of the seat it is measured to, then straight on to the grips.
      ["type", "#quoteSpecReelSeatPosition", "330 mm"],
      ["tap", "#quoteSpecReelSeatRef [data-layout-seat-ref=\"rear\"]"],
      ["type", "#quoteSpecRearGripLength", "75 mm"],
      ["type", "#quoteSpecGripBelowReelSeatLength", "75 mm"],
      ["type", "#quoteSpecForeGripLength", "100 mm"],
      ["caption", "Set up seven guides for this spinning rod."],
      ["tap", "#editGuideLayoutBtn"],
      ["until", "#layoutScreen.active"],
      ["edit", "guideCount", "7"],
      ["edit", "firstGuide", "100"],
      ["edit", "targetStripper", "1120"],
      ["tap", stageContinue(0)],
      ["caption", "Spinning orientation puts the guides underneath."],
      ["tap", orientation("spiral-rod-style", "spinning")],
      ["tap", stageContinue(1)],
      ["show", "#studioRodContainer", 1800],
      ["tap", "#layoutSaveToBuildBtn"],
      ["until", "#workshopScreen.active"],
      ["untilText", "#guideSpecCount", "7"],
    ] },
    { title: "Components", steps: [
      ["caption", "Pick the parts from your component library."],
      ["open", toggle("workshopComponentsBody")],
      ["pick", ["Blanks", "Spinning Blanks", "7'0\" Medium Spin 6-10 kg"]],
      ["caption", "Guides, reel seat and grip."],
      ["pick", ["Guides", "Spinning Guide Sets", "Medium Spin Guide Set"]],
      ["pick", ["Reel Seats", "Threaded Reel Seats", "DPS 18"]],
      // Two identical 75 mm grips: the quantity is set in the library, then one line at Qty 2, costed at twice the unit price.
      ["caption", "Two 75 mm EVA grips: set Qty 2, then Add to Build."],
      ["pick", ["Grips", "EVA Grips", "EVA Grip 75 mm"], 2],
      ["caption", "Add the 100 mm EVA fore grip as a separate part."],
      ["pick", ["Grips", "EVA Grips", "EVA Grip 100 mm"], 1],
      ["caption", "Then the winding check and thread."],
      ["pick", ["Winding Checks", "Grip Winding Checks", "Aluminium Winding Check 16 mm"]],
      ["pick", ["Thread", "Nylon", "NCP Nylon Thread A Black"]],
    ] },
    { title: "Pricing", steps: [
      ["caption", "Studio adds up what the parts cost you."],
      ["open", toggle("workshopQuoteSummaryBody")],
      ["show", "#quoteCostBeforeMarginField", 1500],
      ["caption", "Set the Job Price, before GST. Your Return updates live."],
      ["type", "#quoteTotal", "780"],
      ["show", ["#quoteTotalField", "#quoteEarningsSummary"], 1500],
      ["caption", "Turn GST off to see the total without tax."],
      ["tap", "#quoteIncludeGst:checked"],
      ["show", "#quoteTotalPriceRow", 1200],
      ["caption", "Turn GST back on for this quote."],
      ["tap", "#quoteIncludeGst:not(:checked)"],
      ["show", ["#quoteGstField", "#quoteTotalPriceRow"], 1600],
      // Advanced pricing only proposes a price: it opens on Return $ with the current return filled in, then a margin is
      // typed. The demo closes it without applying, so the Job Price stays as typed.
      ["caption", "Advanced Pricing: a Target Return, in dollars."],
      ["tap", "#quoteAdvancedToggle"],
      ["show", ["#quoteAdvancedTarget", "#quoteAdvancedProposed"], 1000],
      ["caption", "Or a Target Margin. Studio proposes a Job Price."],
      ["tap", "[data-advanced-method=\"percent\"]"],
      ["type", "#quoteAdvancedTarget", "40"],
      ["show", "#quoteAdvancedProposed", 1000],
      ["tap", "#quoteAdvancedToggle"],
      ["caption", "Jordan wants it couriered, not collected."],
      ["show", "#quoteFulfilmentGroup", 1200],
      ["tap", "[data-fulfilment-method=\"shipping\"]"],
      ["caption", "Add the freight and packaging."],
      ["type", "#quoteFreight", "18"],
      ["type", "#quotePackaging", "12"],
      ["show", "#quoteTotalPriceRow", 1200],
      ["caption", "Delivery is charged on top. Your return stays the same."],
      ["show", ["#quoteTotalPriceRow", "#quoteEarningsSummary"], 1800],
    ] },
    { title: "Quote", steps: [
      ["caption", "Open the quote, exactly as Jordan will see it."],
      ["tap", "#viewQuoteBtn"],
      ["until", "#invoicePreviewSheet"],
      ["caption", "Parts, spec, delivery and price, under your name."],
      ["scroll", "#invoicePreviewSheet .invoice-preview__viewport"],
      ["hold", 2400],
      ["caption", "Marked DEMO here. In Studio it's ready to send."],
    ] },
    { title: "Accepted", steps: [
      ["caption", "Jordan says yes. Confirm the build."],
      ["tap", "#invoicePreviewSheet .component-sheet__close"],
      ["untilHidden", "#invoicePreviewSheet"],
      ["tap", "#confirmBuildBtn"],
      ["until", "#confirmSheet"],
      ["tap", "#confirmSheet [data-confirm-action=\"confirm\"]"],
      ["untilHidden", "#confirmSheet"],
      ["untilText", "#workshopBuildLifecycleStatus", "Active"],
      ["caption", "Same job, same quote number. Now it's Active."],
    ] },
    { title: "Deposit", steps: [
      ["caption", "Jordan pays a $300 deposit. Record it."],
      ["tap", "#quoteRecordPaymentBtn"],
      ["until", "#quoteBalanceReceivedForm"],
      ["type", "#quoteBalanceReceivedAmount", "300"],
      ["tap", "#quoteBalanceReceivedSave"],
      ["untilHidden", "#quoteBalanceReceivedForm"],
      ["caption", "Deposit recorded. The balance owing updates."],
    ] },
    { title: "Workshop", steps: [
      ["caption", "Into the workshop. The job waits in Active Jobs."],
      ["openActiveJobs"],
      ["until", "#buildsScreen.active"],
      ["caption", "Open Jordan's job."],
      ["tap", "#buildsScreen [data-build-action=\"open\"]"],
      ["until", "#workshopScreen.active"],
      ["untilValue", "#quoteCustomerName", "Jordan Ellis"],
      ["caption", "Private workshop notes. Jordan never sees these."],
      ["open", toggle("workshopBuildSpecsBody")],
      ["type", "#quoteSpecBuilderNotes", "Blank spined. Guides wrapped and coated. Grip and reel seat fitted."],
    ] },
    { title: "Final payment", steps: [
      ["caption", "Rod finished. Jordan pays the balance."],
      ["open", toggle("workshopQuoteSummaryBody")],
      ["tap", "#quoteRecordPaymentBtn"],
      ["until", "#quoteBalanceReceivedForm"],
      ["caption", "Studio fills in what's still owing."],
      ["show", "#quoteBalanceReceivedAmount", 900],
      ["tap", "#quoteBalanceReceivedSave"],
      ["untilHidden", "#quoteBalanceReceivedForm"],
      ["caption", "Paid in full. Mark the build complete."],
      ["tap", "#toggleCurrentBuildStatusBtn"],
      ["untilText", "#workshopBuildLifecycleStatus", "Complete"],
    ] },
    { title: "Invoice", steps: [
      ["caption", "Issue the final invoice: both payments, nothing owing."],
      ["tap", "#viewInvoicePreviewBtn"],
      ["until", "#invoicePreviewSheet"],
      ["tap", "#invoicePreviewSheet [data-invoice-preview-action=\"issue\"]"],
      ["until", "#confirmSheet"],
      ["tap", "#confirmSheet [data-confirm-action=\"issue\"]"],
      ["untilText", "#invoicePreviewBody .invoice-document[data-invoice-issued=\"true\"]", "Invoice"],
      ["caption", "Marked DEMO here. In Studio it's ready to print or send."],
      ["hold", 3000],
      ["tap", "#invoicePreviewSheet .component-sheet__close"],
      ["untilHidden", "#invoicePreviewSheet"],
      ["caption", "And the completed build summary, for your records."],
      ["tap", "#viewQuoteBtn"],
      ["until", "#invoicePreviewSheet"],
      ["scroll", "#invoicePreviewSheet .invoice-preview__viewport"],
      ["hold", 1400],
    ] },
  ]);

  // Q24: the Components Library journey. Everything is made on the library's own screens and saved by Studio itself
  // into the demonstration's in-memory library; the guide set is then picked for a Components job with the v280 picker.
  const libraryRow = (attribute, name) => `#studioComponentsList [${attribute}=${cssString(name)}]`;
  const FAMILY = "Fuji KR Spinning Guides";
  const GUIDE = "Fuji KR Guide";
  const sizeField = (index, field) => `#studioFamilySizeRows [data-family-size-index="${index}"][data-family-size-field="${field}"]`;
  const COMPONENTS_JOURNEY = freeze([
    { title: "Component", steps: [
      ["caption", "Your Components Library: every part you build with."],
      ["tap", "[data-nav=\"workshopScreen\"]"],
      ["tap", "[data-studio-action=\"components\"]"],
      ["until", "#studioComponentsPanel"],
      ["caption", "Add a new tip top to your Tip Tops."],
      ["tap", libraryRow("data-studio-library-open-category", "Tip Tops")],
      ["tap", libraryRow("data-studio-library-open-subcategory", "Tip Top Guides")],
      ["tap", "#studioComponentsAddBtn"],
      ["type", "#studioComponentName", "Fuji KR Tip Top 5.5"],
      ["select", "Brand / Manufacturer", "Fuji"],
      ["caption", "Buy Price is what you pay. Sell Price is what you charge."],
      ["type", "#studioComponentCost", "9"],
      ["type", "#studioComponentUnitPrice", "16"],
      ["tap", "#studioComponentSaveBtn"],
      ["untilText", "#studioComponentsTitle", "FUJI KR TIP TOP 5.5"],
      ["tap", "#studioComponentsBackBtn"],
      ["until", libraryRow("data-studio-library-open-component", "Fuji KR Tip Top 5.5")],
      ["show", libraryRow("data-studio-library-open-component", "Fuji KR Tip Top 5.5"), 1200],
    ] },
    { title: "Family", steps: [
      ["caption", "Now a new family for Fuji spinning guides."],
      ["tap", "#studioComponentsBackBtn"],
      ["untilText", "#studioComponentsTitle", "TIP TOPS"],
      ["tap", "#studioComponentsBackBtn"],
      ["untilText", "#studioComponentsTitle", "COMPONENTS"],
      ["tap", libraryRow("data-studio-library-open-category", "Guides")],
      ["tap", "#studioComponentsAddBtn"],
      ["type", "#studioLibrarySubcategoryName", FAMILY],
      ["tap", "#studioComponentDetails [data-studio-library-action=\"subcategory-add\"]"],
      ["untilText", "#studioComponentsTitle", FAMILY.toUpperCase()],
      ["show", "#studioComponentsTitle", 900],
    ] },
    { title: "Sizes", steps: [
      ["caption", "Sizes & Prices: seven guides in one go."],
      ["tap", "#studioComponentsGenerateSizesBtn"],
      ["until", "#studioFamilySizeSheet"],
      ["type", "#studioFamilySizeBase", GUIDE],
      ["type", "#studioFamilySizeList", "30, 20, 16, 12, 10, 8, 6"],
      ["caption", "A starting Buy and Sell price fills every size."],
      ["type", "#studioFamilySizeBuy", "8"],
      ["type", "#studioFamilySizeSell", "14"],
      ["tap", "#studioFamilySizeBuild"],
      ["until", sizeField(6, "sell")],
      ["show", "#studioFamilySizeRows", 1200],
    ] },
    { title: "Prices", steps: [
      ["caption", "Bigger guides cost more. Each size has its own prices."],
      ["type", sizeField(0, "buy"), "15"],
      ["type", sizeField(0, "sell"), "26"],
      ["type", sizeField(1, "buy"), "12"],
      ["type", sizeField(1, "sell"), "21"],
      ["type", sizeField(2, "buy"), "10"],
      ["type", sizeField(2, "sell"), "18"],
      ["caption", "Save all seven, each its own component."],
      ["tap", "#studioFamilySizeConfirm"],
      ["untilHidden", "#studioFamilySizeSheet"],
      ["until", libraryRow("data-studio-library-open-component", `${GUIDE} 6`)],
      ["show", "#studioComponentsList", 1500],
    ] },
    { title: "Edit", steps: [
      ["caption", "Open a size to edit it. Brand: Fuji."],
      ["tap", libraryRow("data-studio-library-open-component", `${GUIDE} 6`)],
      ["select", "Brand / Manufacturer", "Fuji"],
      ["type", "#studioComponentUnitPrice", "13.5"],
      ["tap", "#studioComponentSaveBtn"],
      ["caption", "Saved. Duplicate the family to start a new range."],
      ["tap", "#studioComponentsBackBtn"],
      ["until", "#studioComponentsDuplicateFamilyBtn"],
      ["tap", "#studioComponentsDuplicateFamilyBtn"],
      ["until", "#studioComponentDuplicateSheet"],
      ["type", "#studioComponentDuplicateName", "Fuji KR Gold Guides"],
      ["tap", "#studioComponentDuplicateConfirm"],
      ["untilHidden", "#studioComponentDuplicateSheet"],
    ] },
    { title: "Choose", steps: [
      ["caption", "Sam wants a guide set. Start a Components job."],
      ["tap", "[data-nav=\"homeScreen\"]"],
      ["tap", "#homeComponentsBtn"],
      ["tap", "#customerFinderAddNewAction"],
      ["type", "#customerFinderNewCustomerName", "Sam Carter"],
      ["type", "#customerFinderNewPhone", "021 555 0187"],
      ["tap", "#customerFinderSubmitNewCustomerBtn"],
      ["untilHidden", "#customerFinderSheet"],
      ["until", "#workshopScreen.active"],
      ["untilValue", "#quoteCustomerName", "Sam Carter"],
      ["caption", "Pick the family once, then choose sizes and quantities."],
      ["open", toggle("workshopComponentsBody")],
      ["tap", "#addComponentBtn"],
      ["choose", "Guides"],
      ["choose", FAMILY],
      ["caption", "Two each of the small running guides."],
      ["pickQty", `${GUIDE} 6`, 2],
      ["pickQty", `${GUIDE} 8`, 2],
      ["caption", "One each of the larger sizes."],
      ["pickQty", `${GUIDE} 12`, 1],
      ["pickQty", `${GUIDE} 16`, 1],
      ["pickQty", `${GUIDE} 20`, 1],
      ["pickQty", `${GUIDE} 30`, 1],
    ] },
    { title: "Guide set", steps: [
      ["caption", "Back to the library for the matching tip top."],
      ["tap", "#choicePickerBack"],
      ["tap", "#choicePickerBack"],
      ["choose", "Tip Tops"],
      ["choose", "Tip Top Guides"],
      ["pickQty", "Fuji KR Tip Top 5.5", 1],
      ["caption", "Every choice is kept. One Add to Build adds the set."],
      ["show", "#choicePickerAddToBuild", 900],
      ["tap", "#choicePickerAddToBuild"],
      ["untilHidden", "#choicePickerSheet"],
      // Studio may fold the Components section away after Add to Build; it is opened again to show the new lines.
      ["open", toggle("workshopComponentsBody")],
      ["show", "#quoteComponentsList", 1500],
    ] },
    { title: "Job price", steps: [
      ["caption", "Components Cost: what the set costs you."],
      ["open", toggle("workshopQuoteSummaryBody")],
      ["show", "#quoteCostBeforeMarginField", 1500],
      ["caption", "Job Price, from each part's Sell Price, before GST."],
      ["show", ["#quoteTotalField", "#quoteEarningsSummary"], 4200],
    ] },
  ]);
  // Q44: the Workshop tools. Steps added for it: edit(field, text) types into one of Guide Setup's value boxes, and
  // ftap/fshow/funtil work a control inside an embedded tool document (KR Guide Layout, Thread Design Studio), named by
  // its card and a selector in the tool's own page.
  const KR = "#workshopToolKrGuide";
  const THREAD = "#workshopToolThreadStudio";
  const ORIENTATION_VIEW = ["#workshopSpiralMethodNote", "#workshopSpiralVisualCanvas"];
  const toolBack = (card) => `${card} [data-workshop-tool-back]`;
  const WORKSHOP_JOURNEY = freeze([
    { title: "Spacing", steps: [
      ["caption", "The Workshop: precision tools for the rod-building bench."],
      ["tap", "[data-nav=\"workshopLandingScreen\"]"],
      ["until", "#workshopToolsList"],
      ["caption", "Guide Setup works out where every guide goes."],
      ["tap", "[data-workshop-tool-open=\"guide-spacing\"]"],
      ["until", "#layoutScreen.active"],
      ["caption", "A casting rod: eight guides plus the tip top."],
      ["edit", "guideCount", "8"],
      ["caption", "First guide 110 mm from the tip; stripper at 1180 mm."],
      ["edit", "firstGuide", "110"],
      ["edit", "targetStripper", "1180"],
      ["tap", stageContinue(0)],
    ] },
    { title: "Orientation", steps: [
      ["caption", "Spinning rods use Standard: every guide underneath."],
      ["tap", orientation("spiral-rod-style", "spinning")],
      ["show", ORIENTATION_VIEW, 1800],
      ["caption", "Casting, Standard: every guide on top."],
      ["tap", orientation("spiral-rod-style", "casting")],
      ["tap", orientation("spiral-method", "standard")],
      ["show", ORIENTATION_VIEW, 1800],
      ["caption", "Progressive spiral: a gradual turn under the blank."],
      ["tap", orientation("spiral-method", "progressive")],
      ["show", ORIENTATION_VIEW, 1800],
      ["caption", "Spiral to the left or the right."],
      ["tap", orientation("spiral-direction", "right")],
      ["show", ORIENTATION_VIEW, 1500],
      ["caption", "Acute: a quick transition through one guide at 90°."],
      ["tap", orientation("spiral-method", "acute")],
      ["show", ORIENTATION_VIEW, 1500],
      ["caption", "Offset: the stripper set off the reel line."],
      ["tap", orientation("spiral-method", "offset")],
      ["show", ORIENTATION_VIEW, 1500],
      ["caption", "Back to Progressive, spiralling right."],
      ["tap", orientation("spiral-method", "progressive")],
      ["tap", stageContinue(1)],
    ] },
    { title: "Placement", steps: [
      ["caption", "The guides on the blank, from the tip."],
      ["show", "#studioRodContainer", 1800],
      ["caption", "Each guide's distance from the tip and its turn from the reel side."],
      ["show", "#guideSpacingCards", 4200],
    ] },
    { title: "Straight grip", steps: [
      ["caption", "Grip Wrap: how much material a wrapped grip needs."],
      ["tap", "#layoutScreen [data-workshop-return-landing]"],
      ["tap", "[data-workshop-tool-open=\"grip\"]"],
      ["until", "#workshopToolGrip"],
      ["tap", "#workshopToolGrip [data-grip-profile=\"straight\"]"],
      ["caption", "A straight 26 mm grip, 250 mm long, in 20 mm cork tape."],
      ["type", "#workshopGripDiameter", "26"],
      ["type", "#workshopGripLength", "250"],
      ["type", "#workshopGripCoverWidth", "20"],
      ["type", "#workshopGripAllowance", "8"],
      ["caption", "Material to cut, with 8% allowance, and the cut angle."],
      ["show", ["#workshopGripMaterialRequired", "#workshopGripRevolutions", "#workshopGripStartCutAngle"], 2200],
    ] },
    { title: "Tapered grip", steps: [
      ["caption", "Tapered: 30 mm at the start, 24 mm at the end."],
      ["tap", "#workshopToolGrip [data-grip-profile=\"tapered\"]"],
      ["type", "#workshopGripStartDiameter", "30"],
      ["type", "#workshopGripEndDiameter", "24"],
      ["caption", "Start and finish cut angles for the taper."],
      ["show", ["#workshopGripMaterialRequired", "#workshopGripStartCutAngle", "#workshopGripFinishCutAngle"], 2200],
      ["caption", "The cut template, at actual size. Printing is off in the demonstration."],
      ["tap", "#workshopGripPrintTemplateBtn"],
      ["until", "#gripTemplatePreviewSheet .grip-template-preview__sheet"],
      ["show", "#gripTemplatePreviewSheet .grip-template-preview__summary", 1800],
      ["show", "#gripTemplatePreviewSheet .grip-template-preview__guides", 2000],
      ["tap", "#gripTemplatePreviewSheet .grip-template-preview__actions [data-grip-template-action=\"close\"]"],
      ["untilHidden", "#gripTemplatePreviewSheet"],
    ] },
    { title: "Diameter", steps: [
      ["caption", "Diameter & Circumference converts both ways."],
      ["tap", toolBack("#workshopToolGrip")],
      ["tap", "[data-workshop-tool-open=\"diameter\"]"],
      ["until", "#workshopToolDiameter"],
      ["caption", "A 12.5 mm blank: its circumference."],
      ["type", "#workshopDcDiameter", "12.5"],
      ["show", "#workshopDcCircumference", 1500],
      ["caption", "Or measure round it: 50 mm gives the diameter."],
      ["type", "#workshopDcCircumference", "50"],
      ["show", "#workshopDcDiameter", 1500],
      ["caption", "Thread for two wraps."],
      ["type", "#workshopDcWraps", "2"],
      ["show", "#workshopDcWrapLength", 1800],
    ] },
    { title: "KR layout", steps: [
      ["caption", "KR Guide Layout: a starting layout from the Fuji KR chart."],
      ["tap", toolBack("#workshopToolDiameter")],
      ["tap", "[data-workshop-tool-open=\"kr-guide\"]"],
      ["funtil", KR, "[data-rod]"],
      ["caption", "A 6'6\" spinning rod."],
      ["ftap", KR, "[data-rod=\"6'6\\\"\"]"],
      ["caption", "Stripper, reduction train, choke point and running guides."],
      ["fshow", KR, ".s-sum", 2400],
      ["caption", "The layout from the tip, drawn to scale."],
      ["fshow", KR, ".s-dia", 2000],
      ["caption", "Every guide's model and distance from the tip."],
      ["fshow", KR, ".s-gui", 4200],
    ] },
    { title: "Thread design", steps: [
      ["caption", "Thread Design Studio: decorative wraps you can follow at the bench."],
      ["tap", toolBack(KR)],
      ["tap", "[data-workshop-tool-open=\"thread-studio\"]"],
      ["ftap", THREAD, "[data-act=\"gallery\"]"],
      ["caption", "A diamond cross wrap."],
      ["ftap", THREAD, "[data-pat=\"diamonds\"]"],
      ["fshow", THREAD, "canvas", 1600],
      ["caption", "Choose a colour area, then its thread."],
      ["ftap", THREAD, "[data-slot=\"1\"]"],
      ["ftap", THREAD, "[data-col=\"gold\"]"],
      ["ftap", THREAD, "[data-act=\"turn\"]"],
      ["fshow", THREAD, "canvas", 1400],
      ["caption", "Start wrapping: first the rod size, here 8.5 mm."],
      ["ftap", THREAD, "[data-act=\"start\"]"],
      ["ftap", THREAD, "[data-st=\"di+\"]"],
      ["ftap", THREAD, "[data-st=\"di+\"]"],
      ["ftap", THREAD, "[data-st=\"di+\"]"],
      ["ftap", THREAD, "[data-st=\"di+\"]"],
      ["ftap", THREAD, "[data-st=\"di+\"]"],
      ["ftap", THREAD, "[data-act=\"usesize\"]"],
      ["caption", "Then step by step: threads, underwrap, centre lines."],
      ["ftap", THREAD, "[data-act=\"next\"]"],
      ["ftap", THREAD, "[data-act=\"next\"]"],
      ["ftap", THREAD, "[data-act=\"next\"]"],
      ["caption", "Where to mark the crossing points on this rod."],
      ["funtil", THREAD, "h3.stepTitle"],
      ["fshow", THREAD, "section.card.stage", 1400],
      ["fshow", THREAD, "section.card:not(.stage)", 2400],
      ["ftap", THREAD, "[data-act=\"next\"]"],
      ["ftap", THREAD, "[data-act=\"next\"]"],
      ["caption", "Then each pass of thread, in order."],
      ["fshow", THREAD, "section.card.stage", 1400],
      ["fshow", THREAD, "section.card:not(.stage)", 2000],
    ] },
  ]);
  const settingsCard = (name) => `#settings${name}Card > summary`;
  const SETTINGS_JOURNEY = freeze([
    { title: "Business setup", steps: [
      ["caption", "Open Settings to configure the fictional Harbourline workshop."],
      ["tap", ".bottom-nav [data-nav=settingsScreen]"],
      ["until", "#settingsScreen.active"],
      ["tap", settingsCard("BusinessProfile")],
      ["caption", "Your business name and contact details identify you on documents."],
      ["caption", "Add your website and postal address if customers need them."],
      ["type", "#settingsBusinessName", "Harbourline Rodworks"],
      ["type", "#settingsBusinessPhone", "09 555 0176"],
      ["show", "#settingsBusinessCountry", 900],
      ["caption", "Upload or remove your logo here. The demo keeps the picker closed."],
      ["caption", "Without a logo, documents use your business name."],
      ["show", "#settingsBusinessLogoChoose", 900],
      ["tap", settingsCard("PricingTax")],
      ["caption", "Turn default tax on or off for new work."],
      ["caption", "Enter the tax rate, name and optional registration number."],
      ["tap", "#settingsTaxEnabled:checked"],
      ["caption", "Tax is now off by default. Switch it on for taxable work."],
      ["tap", "#settingsTaxEnabled:not(:checked)"],
      ["untilText", "#settingsTaxRegistrationLabel", "GST Number"],
      ["caption", "Change GST to Sales Tax for this fictional US example."],
      ["type", "#settingsTaxName", "Sales Tax"],
      ["untilText", "#settingsTaxRegistrationLabel", "Sales Tax Number"],
      ["type", "#settingsTaxRate", "8.25"],
      ["show", "#settingsTaxRegistrationLabel", 1200],
      ["caption", "A custom name also changes the matching registration label."],
      ["type", "#settingsTaxName", "Local Levy"],
      ["untilText", "#settingsTaxRegistrationLabel", "Local Levy Number"],
      ["show", "#settingsTaxRegistrationLabel", 1200],
      ["caption", "For this VAT example, enter 20% and a sample VAT number."],
      ["type", "#settingsTaxName", "VAT"],
      ["untilText", "#settingsTaxRegistrationLabel", "VAT Number"],
      ["type", "#settingsTaxRate", "20"],
      ["type", "#settingsBusinessGstNumber", "DEMO VAT 001"],
      ["caption", "Set the default hourly rate used when you add labour."],
      ["type", "#settingsDefaultLabourRate", "45"],
      ["caption", "New work will be in pounds. Existing jobs keep their currency."],
      ["select", "Currency", "GBP — British pound", "#settingsPricingTaxCard"],
      ["untilValue", "#settingsCurrency", "GBP"],
      ["tap", settingsCard("PaymentDetails")],
      ["caption", "Enter the payee name and bank account for bank transfers."],
      ["caption", "Quotes show these details when both fields are filled."],
      ["type", "#settingsPaymentAccountName", "Harbourline Rods"],
      ["type", "#settingsPaymentAccountNumber", "00-0000-0000000-00"],
      ["tap", settingsCard("QuoteNumbering")],
      ["caption", "Set a prefix for future quotes."],
      ["caption", "Studio assigns the next number for signed-in builders."],
      ["type", "#settingsQuotePrefix", "HR-"],
      ["show", "#settingsQuoteNextNumber", 900],
      ["show", "#settingsQuoteNumberPreview", 1000],
    ] },
    { title: "Preferences", steps: [
      ["tap", settingsCard("TrackStock")],
      ["caption", "Track stock to see how many parts are on hand or committed to builds."],
      ["tap", "#settingsTrackComponentStock"],
      ["tap", settingsCard("EmailSignature")],
      ["caption", "Turn off the Studio signature if your email app already adds one."],
      ["tap", "#settingsEmailIncludeSignature"],
      ["tap", settingsCard("MeasurementUnits")],
      ["caption", "Choose millimetres, decimal inches or fractional inches."],
      ["caption", "The way measurements display changes. The underlying sizes stay put."],
      ["tap", "#settingsUnitsImperialDecimal"],
      ["tap", "#settingsUnitsImperialFractional"],
      ["tap", "#settingsUnitsMetric"],
      ["tap", settingsCard("DateFormat")],
      ["caption", "Choose how dates display. For example, 23 July is 23/07 or 07/23."],
      ["tap", "#settingsDateFormatCard [data-settings-date-format='mm/dd/yyyy']"],
      ["tap", "#settingsDateFormatCard [data-settings-date-format='dd/mm/yyyy']"],
      ["tap", settingsCard("Appearance")],
      ["caption", "Switch between Dark Carbon and Light Titanium instantly."],
      ["tap", "#studioAppearance [data-studio-appearance=dark]"],
      ["untilText", "#settingsAppearanceCurrent", "Dark Carbon"],
      ["hold", 1100],
      ["tap", "#studioAppearance [data-studio-appearance=light]"],
      ["untilText", "#settingsAppearanceCurrent", "Light Titanium"],
      ["caption", "Studio remembers your theme on this device, including offline."],
      ["caption", "Your own theme returns when you exit this demo."],
    ] },
    { title: "Recovery and account", steps: [
      ["tap", settingsCard("Appearance")],
      ["caption", "Open Local Data Recovery to find Export Studio Data."],
      ["caption", "Export downloads a private copy of data on this device."],
      ["caption", "In Account, use Your details to set your full name and country."],
      ["caption", "Choose Save Details when you finish editing."],
      ["caption", "Account shows your subscription status."],
      ["caption", "Use Manage billing, when shown, for payment details or cancellation."],
      ["caption", "Use Retry Sync in Account if Studio reports a sync problem."],
      ["caption", "Use Log Out when you finish on a shared device."],
      ["caption", "This demo leaves your account, subscription and device data alone."],
    ] },
    { title: "Pricing in practice", steps: [
      ["caption", "Let's see those settings on a new quote for Jordan's rod."],
      ["tap", ".bottom-nav [data-nav=homeScreen]"],
      ["until", "#homeScreen.active"],
      ...JOURNEY[0].steps.slice(1),
      ["caption", "Add a pair of EVA grips to give the job a real component cost."],
      ["pick", ["Grips", "EVA Grips", "EVA Grip 75 mm"], 2],
      ["open", toggle("workshopQuoteSummaryBody")],
      ["caption", "Enter £250 before VAT. At 20%, the customer total is £300."],
      ["type", "#quoteTotal", "250"],
      ["untilText", "#quoteTotalPrice", "£300.00"],
      ["show", "#quoteTotalPriceRow", 4400],
      ["tap", "#quoteIncludeGst:checked"],
      ["caption", "Without VAT, the customer total drops to £250."],
      ["untilText", "#quoteTotalPrice", "£250.00"],
      ["show", "#quoteTotalPriceRow", 4200],
      ["tap", "#quoteIncludeGst:not(:checked)"],
      ["caption", "Advanced Pricing can work backwards from the return you need."],
      ["tap", "#quoteAdvancedToggle"],
      ["tap", "[data-advanced-method=return]"],
      ["type", "#quoteAdvancedTarget", "120"],
      ["show", "#quoteAdvancedProposed", 4200],
      ["caption", "Or set a target margin. Apply the proposal if it suits the job."],
      ["tap", "[data-advanced-method=percent]"],
      ["type", "#quoteAdvancedTarget", "40"],
      ["show", "#quoteAdvancedProposed", 4200],
      ["tap", "#quoteAdvancedToggle"],
      ["caption", "The original £250 job price stays until a proposal is applied."],
      ["open", "#quoteDeliveryToggle"],
      ["tap", "#quoteFulfilmentGroup [data-fulfilment-method=collection]"],
      ["untilText", "#quoteDeliverySummary", "Collection"],
      ["tap", "#viewQuoteBtn"],
      ["until", "#invoicePreviewSheet"],
      ["caption", "The quote carries your business details and the VAT total in GBP."],
      ["scroll", "#invoicePreviewSheet .invoice-preview__viewport"],
      ["hold", 2600],
    ] },
  ]);
  const FINISHED_SETTINGS = "That's Studio Settings. Replay or pick a chapter.";
  const JOURNEYS = freeze({ rod: JOURNEY, components: COMPONENTS_JOURNEY, workshop: WORKSHOP_JOURNEY, settings: SETTINGS_JOURNEY });
  const CHAPTER_ATTRIBUTE = Object.freeze({ rod: "data-demo-chapter", components: "data-demo-components-chapter", workshop: "data-demo-workshop-chapter", settings: "data-demo-settings-chapter" });
  const FINISHED_FOR = Object.freeze({ rod: FINISHED, components: FINISHED_COMPONENTS, workshop: FINISHED_WORKSHOP, settings: FINISHED_SETTINGS });
  // The journey playing on this page: chosen on the introduction, or by ?tour= on Replay and the chapter controls.
  let tour = "rod";
  let journey = JOURNEY;
  function setTour(name) {
    tour = JOURNEYS[name] ? name : "rod";
    journey = JOURNEYS[tour];
  }

  const byId = (id) => document.getElementById(id);
  const visible = (el) => !!el && el.isConnected && !el.hidden && !el.closest("[hidden]") && el.getClientRects().length > 0;

  // Playback state. The director only moves while playing; a pause can fall anywhere, even mid-word.
  const SPEEDS = [0.75, 1, 1.5, 2];
  let playbackSpeed = 1;
  let paused = false;
  let skipping = false;
  let resume = [];
  const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
  // parked: the director has reached a pause point and stopped; the write window closes only after that.
  let parked = false;
  // halted: the watchdog has stopped the demonstration; a step still in hand stops at its next wait.
  let halted = false;
  const HALTED = "The demonstration was stopped.";
  const gate = () => (halted ? Promise.reject(new Error(HALTED)) : paused ? new Promise((resolve) => { parked = true; resume.push(resolve); }) : Promise.resolve());
  async function wait(ms) {
    let remaining = skipping ? 0 : Math.max(0, ms);
    await gate();
    while (remaining > 0) {
      const speed = playbackSpeed;
      const slice = Math.min(remaining, 100 * speed);
      await sleep(slice / speed);
      remaining -= slice;
      await gate();
    }
  }
  async function waitFor(check, label) {
    let waited = 0;
    for (;;) {
      await gate();
      const result = check();
      if (result) return result;
      if (waited >= STEP_TIMEOUT_MS) throw new Error(`The demonstration could not find ${label}.`);
      await sleep(50);
      waited += 50;
    }
  }
  // ---- In view and highlighted. A control is fully in view when the whole of it is on screen below the dock, inside
  // every scrolling area that holds it, and nothing of Studio's (a bar, another sheet) lies over it - the visitor shield
  // and the dock aside.
  const HIGHLIGHT = "data-demo-highlight";
  // Q59: the highlight ring reaches 6 px outside the control (css/studio.css: 2 px outline offset, 4 px glow).
  const RING = 6;
  // The screen left clear for Studio: below the dock, above Studio's floating bottom bar when it is shown.
  // With a control, the bar counts only where it actually lies over that control (a sheet can sit above the bar).
  function clearSpace(el) {
    const dock = byId("demoModeBar");
    const bar = document.querySelector(".bottom-nav");
    const top = dock && !dock.hidden ? Math.max(0, dock.getBoundingClientRect().bottom) : 0;
    const height = window.innerHeight || 0;
    if (!bar || !visible(bar) || window.getComputedStyle(bar).visibility === "hidden") return { top, bottom: height };
    const barBox = bar.getBoundingClientRect();
    if (el && typeof document.elementsFromPoint === "function") {
      const r = el.getBoundingClientRect();
      if (r.bottom + RING <= barBox.top) return { top, bottom: height };
      const y = Math.min(height - 1, Math.max(barBox.top + 1, Math.min(r.bottom, barBox.bottom) - 1));
      const onTop = document.elementsFromPoint(r.left + r.width / 2, y).find((node) => node.id !== "demoShield" && !node.closest("[data-demo-player]"));
      if (!onTop || !bar.contains(onTop)) return { top, bottom: height };
    }
    return { top, bottom: Math.min(height, barBox.top) };
  }
  function fullyInView(el) {
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 || r.height > 0)) return false;
    const { top, bottom } = clearSpace(el);
    const inside = (box) => r.top >= box.top - 1 && r.bottom <= box.bottom + 1 && r.left >= box.left - 1 && r.right <= box.right + 1;
    // Q59: the highlight ring (outline and glow) must show too, and the bottom bar counts as covering whatever lies
    // under it even where the corner sample points miss it.
    if (!inside({ top: top + RING, bottom: bottom - RING, left: 0, right: window.innerWidth || 0 })) return false;
    for (let parent = el.parentElement; parent && parent !== document.body && parent !== document.documentElement; parent = parent.parentElement) {
      const style = window.getComputedStyle(parent);
      if (/auto|scroll|hidden|clip/.test(`${style.overflowX} ${style.overflowY}`) && !inside(parent.getBoundingClientRect())) return false;
    }
    if (typeof document.elementsFromPoint !== "function") return true;
    // Phase 3 review change: points nearer the corners (was 15/85 % across, 25/75 % down), so a small floating
    // control over one corner (Back to top) counts as covering it.
    return [[0.5, 0.5], [0.1, 0.2], [0.9, 0.2], [0.1, 0.8], [0.9, 0.8]].every(([fx, fy]) => {
      const onTop = document.elementsFromPoint(r.left + r.width * fx, r.top + r.height * fy).find((node) => node.id !== "demoShield" && !node.closest("[data-demo-player]"));
      return !!onTop && el.contains(onTop);
    });
  }
  // Phase 3 review: first the smallest scroll that shows the control whole, just below the dock (css/studio.css sets the
  // page's scroll padding to the dock), so the page moves on in reading order; if that leaves it out of view, it is
  // centred. Each time it waits until the control is fully in view and has stopped moving (at most PACE.view; a control
  // taller than the screen is left as close as it comes).
  async function scrollUntilInView(el, block) {
    if (typeof el.scrollIntoView === "function") el.scrollIntoView({ block, inline: "nearest", behavior: skipping ? "auto" : "smooth" });
    let waited = 0;
    let last = "";
    let still = 0;
    for (;;) {
      await gate();
      const r = el.getBoundingClientRect();
      const now = `${Math.round(r.top)},${Math.round(r.left)}`;
      const inView = fullyInView(el);
      still = now === last ? still + 1 : 0;
      if (inView && still > 0) return true;
      // Stopped moving but not in view: this alignment is not enough.
      if (waited >= PACE.view || (still >= 4 && waited >= 250)) return inView;
      last = now;
      await sleep(50);
      waited += 50;
    }
  }
  // Studio's floating bottom bar covers the bottom of the screen; the page's bottom scroll padding (css/studio.css)
  // keeps clear of it, measured each time because it is not on every screen.
  function measureBottomBar() {
    const bar = document.querySelector(".bottom-nav");
    const top = bar && visible(bar) ? bar.getBoundingClientRect().top : Infinity;
    const clear = Number.isFinite(top) ? Math.max(0, Math.ceil((window.innerHeight || 0) - top)) : 0;
    document.documentElement.style.setProperty("--demo-bottom-clear", `${clear}px`);
  }
  async function bringIntoView(el) {
    if (fullyInView(el)) return;
    measureBottomBar();
    // Q59: a section taller than the clear space is shown from its top, just below the dock, so its heading and start
    // are never left under the dock; the visitor (and any later step) reaches the rest by scrolling.
    const space = clearSpace();
    if (el.getBoundingClientRect().height + 2 * RING > space.bottom - space.top) {
      await scrollUntilInView(el, "start");
      return;
    }
    if (await scrollUntilInView(el, "nearest")) return;
    await scrollUntilInView(el, "center");
  }
  const highlight = (els, on) => els.forEach((el) => { if (on) el.setAttribute(HIGHLIGHT, ""); else el.removeAttribute(HIGHLIGHT); });
  const shown = (selector) => waitFor(() => { const found = document.querySelector(selector); return visible(found) ? found : null; }, selector);
  // The control for the next action: on screen, in view, highlighted, then a beat so the visitor sees it first.
  async function control(selector) {
    const el = await shown(selector);
    await bringIntoView(el);
    highlight([el], true);
    await wait(PACE.beat);
    // Phase 3 review: something of Studio's can float over it once scrolling stops (the Back to top button): then it is
    // centred, clear of the screen's edges, before it is used.
    if (!fullyInView(el)) {
      await scrollUntilInView(el, "center");
      await wait(PACE.beat);
    }
    return el;
  }
  async function tap(selector) {
    const el = await control(selector);
    if (el.disabled) throw new Error(`${selector} is not available.`);
    if (el.type === "checkbox") {
      // Browser-generated change events can be trusted even after a scripted click.
      // Dispatch the same field events as typing so the visitor shield can stay enabled.
      el.checked = !el.checked;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      el.click();
    }
    await wait(PACE.beat);
    highlight([el], false);
  }
  // A key moment: what to look at is brought into view and highlighted for a moment.
  async function show(selectors, ms) {
    const els = [];
    for (const selector of [].concat(selectors)) els.push(await shown(selector));
    for (const el of els) await bringIntoView(el);
    highlight(els, true);
    await wait(ms);
    highlight(els, false);
  }
  // Typed one character at a time. The director keeps its own copy of what it has typed, because Studio may reformat a
  // field after each character (a margin of "2" is shown as "2.0" until the "5" arrives).
  async function type(selector, text) {
    const el = await control(selector);
    let typed = "";
    el.value = "";
    el.dispatchEvent(new Event("input", { bubbles: true }));
    for (const character of String(text)) {
      await wait(PACE.key);
      typed += character;
      el.value = typed;
      el.dispatchEvent(new InputEvent("input", { bubbles: true, data: character, inputType: "insertText" }));
    }
    el.dispatchEvent(new Event("change", { bubbles: true }));
    await wait(PACE.beat);
    highlight([el], false);
  }
  async function setDate(selector, daysAhead) {
    const el = await control(selector);
    if (el.type !== "date") throw new Error(`${selector} is not a date field.`);
    const date = new Date();
    date.setDate(date.getDate() + daysAhead);
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const value = `${date.getFullYear()}-${mm}-${dd}`;
    // Native date controls accept complete date values only.
    el.value = value;
    if (el.value !== value) throw new Error(`${selector} did not accept ${value}.`);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    await wait(PACE.beat);
    highlight([el], false);
  }
  // Category and family, then the component (chosen at 1), its + to the quantity, and Add to Build.
  const pickOption = (name) => `#choicePickerList [data-choice-option=${cssString(name)}]`;
  const pickRow = (name) => `#choicePickerList .component-sheet__row--pick[data-pick-name=${cssString(name)}]`;
  // Q24: a component's quantity in the open picker - a tap chooses it at 1, then + up to the quantity.
  async function setPick(name, qty) {
    const value = () => Number(document.querySelector(`${pickRow(name)} .component-pick__value`)?.textContent || 0);
    if (value() === 0) await tap(pickOption(name));
    for (let n = value(); n < qty; n++) await tap(`${pickRow(name)} [data-pick-step="1"]`);
    if (value() !== qty) throw new Error(`${name} did not reach Qty ${qty}.`);
  }
  async function pick(path, qty = 1) {
    await tap("#addComponentBtn");
    for (const name of path.slice(0, -1)) await tap(pickOption(name));
    await setPick(path[path.length - 1], qty);
    await tap("#choicePickerAddToBuild");
    await waitFor(() => !visible(byId("choicePickerSheet")), "the component library closing");
  }
  // Q24: a choice from one of Studio's lists (a component's Brand), made as a person makes it: tap the list's button,
  // then the option in Studio's own list sheet; the button then shows the choice.
  const listButton = (field, scope) => `${scope} .studio-custom-select-trigger[aria-label^=${cssString(`${field}:`)}]`;
  async function select(field, label, scope = "#studioComponentDetails") {
    await tap(listButton(field, scope));
    const option = await waitFor(() => Array.from(document.querySelectorAll("#studioCustomSelectList [data-studio-select-option]"))
      .find((button) => visible(button) && button.textContent.trim() === label), `${label} in ${field}`);
    await tap(`#studioCustomSelectList [data-studio-select-option="${option.getAttribute("data-studio-select-option")}"]`);
    await waitFor(() => document.querySelector(listButton(field, scope))?.getAttribute("aria-label") === `${field}: ${label}`, `${field} showing ${label}`);
  }
  // Sets a component line's quantity by typing it into the line's own Quantity field. The line's +/- steppers stay
  // blocked in Demo Mode (js/supabase-client.js), so they are not used. Then the quantity is shown and the row closed again.
  async function setQuantity(name, qty) {
    const open = `#quoteComponentsList [data-component-action="open-row"][aria-label$=${cssString(` for ${name}`)} i]`; // Studio title-cases the line label ("75 Mm")
    const trigger = await shown(open);
    const index = trigger.getAttribute("data-component-index");
    if (trigger.getAttribute("aria-expanded") !== "true") await tap(open);
    const field = `#quoteComponentsList [data-component-key="quantity"][data-component-index="${index}"]`;
    await type(field, String(qty));
    if (Number(document.querySelector(field)?.value || 0) !== qty) throw new Error(`${name} did not reach Qty ${qty}.`);
    await show(field, 1200);
    const close = `#quoteComponentsList [data-component-action="open-row"][data-component-index="${index}"][aria-expanded="true"]`;
    if (document.querySelector(close)) await tap(close);
  }
  async function scrollThrough(selector) {
    const el = await waitFor(() => { const found = document.querySelector(selector); return visible(found) ? found : null; }, selector);
    const steps = 6;
    for (let i = 1; i <= steps; i++) {
      el.scrollTo({ top: ((el.scrollHeight - el.clientHeight) * i) / steps, behavior: skipping ? "auto" : "smooth" });
      await wait(PACE.scroll / steps);
    }
    await wait(PACE.scroll / 3);
  }
  // Q44: one of Guide Setup's value boxes, typed as a person types it. The box takes its value when it is left (blur),
  // the same as for a person; focus and blur are only signalled to Studio's own handlers, so no keyboard opens.
  async function edit(field, text) {
    const el = await control(`#layoutScreen .layout-control-card__value[data-field="${field}"]`);
    el.dispatchEvent(new FocusEvent("focus"));
    let typed = "";
    el.textContent = "";
    for (const character of String(text)) {
      await wait(PACE.key);
      typed += character;
      el.textContent = typed;
      el.dispatchEvent(new InputEvent("input", { bubbles: true, data: character, inputType: "insertText" }));
    }
    await wait(PACE.beat);
    el.dispatchEvent(new FocusEvent("blur"));
    await wait(PACE.beat);
    highlight([el], false);
    if ((el.textContent || "").trim() !== String(text)) throw new Error(`${field} did not take ${text}.`);
  }
  // Q44: a control inside an embedded tool document (same origin, with the demonstration's guards installed first by
  // its host). It is brought into view within the tool and then on the page, below the dock and clear of the bottom bar,
  // and highlighted with the same outline as Studio's controls.
  const FRAME_HIGHLIGHT = `[${HIGHLIGHT}] { outline:2px solid rgba(226,181,83,.8) !important;outline-offset:2px !important;box-shadow:0 0 0 4px rgba(226,181,83,.12) !important; }`;
  function frameFind(card, selector) {
    const frame = document.querySelector(`${card} iframe`);
    if (!visible(frame)) return null;
    let doc = null;
    try { doc = frame.contentDocument; } catch (error) { return null; }
    if (!doc || !doc.head) return null;
    if (!doc.querySelector("style[data-demo-highlight-style]")) {
      const style = doc.createElement("style");
      style.setAttribute("data-demo-highlight-style", "");
      style.textContent = FRAME_HIGHLIGHT;
      doc.head.appendChild(style);
    }
    const el = Array.from(doc.querySelectorAll(selector)).find((node) => node.getClientRects().length > 0 && !node.closest("[hidden]"));
    return el ? { frame, el } : null;
  }
  const frameShown = (card, selector) => waitFor(() => frameFind(card, selector), `${selector} in ${card}`);
  function frameBox(frame, el) {
    const f = frame.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const dock = byId("demoModeBar");
    const bar = document.querySelector(".bottom-nav");
    const top = Math.max(0, dock && !dock.hidden ? dock.getBoundingClientRect().bottom : 0) + 8;
    const bottom = (bar && visible(bar) ? bar.getBoundingClientRect().top : window.innerHeight) - 8;
    return { top: f.top + r.top, bottom: f.top + r.bottom, inFrame: r.top >= -1 && r.bottom <= frame.clientHeight + 1, min: top, max: bottom };
  }
  async function settleFrame(frame, el) {
    let waited = 0;
    let last = "";
    while (waited < PACE.view) {
      await gate();
      const b = frameBox(frame, el);
      const now = `${Math.round(b.top)}`;
      if (now === last) return;
      last = now;
      await sleep(100);
      waited += 100;
    }
  }
  async function frameIntoView(frame, el) {
    const behavior = skipping ? "auto" : "smooth";
    if (!frameBox(frame, el).inFrame) {
      el.scrollIntoView({ block: "center", inline: "nearest", behavior });
      await settleFrame(frame, el);
    }
    const b = frameBox(frame, el);
    if (b.top < b.min || b.bottom > b.max) {
      // Taller than the space: its top just below the dock; otherwise centred in the space.
      const by = b.bottom - b.top > b.max - b.min ? b.top - b.min : (b.top + b.bottom) / 2 - (b.min + b.max) / 2;
      window.scrollBy({ top: by, behavior });
      await settleFrame(frame, el);
    }
  }
  async function frameTap(card, selector) {
    const { frame, el } = await frameShown(card, selector);
    await frameIntoView(frame, el);
    highlight([el], true);
    await wait(PACE.beat);
    if (el.disabled) throw new Error(`${selector} is not available.`);
    el.click();
    await wait(PACE.beat);
    highlight([el], false);
  }
  async function frameShow(card, selector, ms) {
    const { frame, el } = await frameShown(card, selector);
    await frameIntoView(frame, el);
    highlight([el], true);
    await wait(ms);
    highlight([el], false);
  }

  // ---- The write window while paused. Pausing closes the director's write window, so nothing at all can change the
  // demonstration data while it stands still; Play reopens it before the director moves again. The window closes once
  // Studio has finished the change in hand - its autosave, a payment being recorded, or the saving that follows a tap
  // such as Confirm Build - shown by QUIET_MS without any change to the demo data, so no part-saved change is refused.
  // The quiet time is only counted once the director itself has stopped at a pause point (every wait checks for a
  // pause at least every 100 ms). If Studio is still busy after SETTLE_LIMIT_MS it closes anyway.
  const QUIET_MS = 800;
  let directorChannel = null;
  let suspended = false;
  let pauseToken = 0;
  function studioBusy() {
    try {
      const ui = window.KLABS_UI;
      const id = typeof ui?.readRecoveryDraft === "function" ? ui.readRecoveryDraft()?.quote?.id : "";
      if (id && typeof ui.hasUnsavedEdits === "function" && ui.hasUnsavedEdits(id)) return true;
      return typeof window.KLABS_BUILD_SYNC?.busy === "function" && window.KLABS_BUILD_SYNC.busy() === true;
    } catch (error) {
      return false;
    }
  }
  const writeCount = () => (typeof window.KLABS_DEMO?.writeCount === "function" ? window.KLABS_DEMO.writeCount() : 0);
  async function closeWindowWhenSettled(token) {
    let waited = 0;
    let quiet = 0;
    let last = writeCount();
    while (waited < SETTLE_LIMIT_MS) {
      const count = writeCount();
      if (count !== last || !parked || studioBusy()) quiet = 0;
      else quiet += 100;
      last = count;
      if (quiet >= QUIET_MS) break;
      await sleep(100);
      waited += 100;
      if (token !== pauseToken || !paused) return;
    }
    if (suspended) return;
    directorChannel.suspend();
    suspended = true;
  }

  // ---- The player: introduction, caption, Pause/Play (Replay once finished), Replay and chapters.
  let chapterIndex = -1;
  let playerState = "ready";
  function setCaption(text) {
    const caption = byId("demoCaption");
    if (caption) caption.textContent = text;
  }
  function setMessage(text) {
    const message = byId("demoModeMessage");
    if (message) message.textContent = text;
  }
  function showChapter(index) {
    chapterIndex = index;
    const label = byId("demoChapterLabel");
    if (label) label.textContent = index >= journey.length ? "Finished" : index >= 0 ? `${index + 1}/${journey.length} ${journey[index].title}` : "";
    const attribute = CHAPTER_ATTRIBUTE[tour];
    document.querySelectorAll(`[${attribute}]`).forEach((button) => {
      const n = Number(button.getAttribute(attribute)) - 1;
      if (n === index) button.setAttribute("aria-current", "step"); else button.removeAttribute("aria-current");
      button.setAttribute("data-done", String(n < index));
      // Keep the chapter playing in view in the chapter row (it scrolls sideways on a phone); the page itself never moves.
      const list = button.closest("ol");
      if (n === index && list && list.scrollWidth > list.clientWidth) list.scrollLeft = Math.max(0, button.offsetLeft - list.offsetLeft - list.clientWidth / 2 + button.offsetWidth / 2);
    });
  }
  function setPlayButton(state) {
    playerState = state;
    const button = byId("demoPlayPauseBtn");
    if (!button) return;
    button.textContent = state === "paused" ? "Play" : state === "finished" ? "Replay" : "Pause";
    button.disabled = false;
    button.setAttribute("aria-pressed", String(state === "paused"));
    // Once finished, this button is the Replay button, so the separate one steps aside.
    const replay = byId("demoReplayBtn");
    if (replay) replay.hidden = state === "finished";
  }
  function togglePause() {
    if (chapterIndex < 0 || playerState === "finished") return;
    paused = !paused;
    if (paused) pauses += 1;
    setPlayButton(paused ? "paused" : "playing");
    pauseToken += 1;
    if (paused) {
      setCaption(PAUSED);
      closeWindowWhenSettled(pauseToken);
    } else {
      if (suspended) {
        directorChannel.resume();
        suspended = false;
      }
      parked = false;
      setCaption(captionNow);
      const waiting = resume;
      resume = [];
      waiting.forEach((go) => go());
    }
  }
  let captionNow = "";
  async function runStep(step) {
    const [kind, a, b] = step;
    if (kind === "caption") {
      if (!skipping) {
        captionNow = a;
        setCaption(a);
      }
      return wait(PACE.captionBase + a.length * PACE.captionPerChar);
    }
    if (kind === "tap") return tap(a);
    if (kind === "openActiveJobs") {
      // The Studio tab keeps the current build open, so its landing actions are hidden here.
      await gate();
      window.KLABS_UI.openActiveBuildsList();
      return wait(PACE.beat);
    }
    if (kind === "type") return type(a, b);
    if (kind === "date") return setDate(a, b);
    if (kind === "open") {
      const trigger = await shown(a);
      if (trigger.getAttribute("aria-expanded") === "true") return undefined;
      return tap(a);
    }
    if (kind === "pick") return pick(a, b);
    if (kind === "choose") return tap(pickOption(a));
    if (kind === "pickQty") return setPick(a, b);
    if (kind === "select") return select(a, b, step[3]);
    if (kind === "qty") return setQuantity(a, b);
    if (kind === "name") {
      const named = window.KLABS_UI?.nameCurrentBuild?.(a);
      if (named === false) throw new Error(`The build could not be named ${a}.`);
      return named;
    }
    if (kind === "show") return show(a, b);
    if (kind === "until") return waitFor(() => visible(document.querySelector(a)), a);
    if (kind === "untilHidden") return waitFor(() => !visible(document.querySelector(a)), `${a} closing`);
    if (kind === "untilValue") return waitFor(() => document.querySelector(a)?.value === b, `${a} showing ${b}`);
    if (kind === "untilText") return waitFor(() => String(document.querySelector(a)?.textContent || "").includes(b), `${a} showing ${b}`);
    if (kind === "scroll") return scrollThrough(a);
    if (kind === "edit") return edit(a, b);
    if (kind === "ftap") return frameTap(a, b);
    if (kind === "fshow") return frameShow(a, b, step[3]);
    if (kind === "funtil") return frameShown(a, b);
    if (kind === "hold") return wait(a);
    throw new Error(`Unknown demonstration step: ${kind}`);
  }
  // Phase 3 review: the watchdog. A step that has not finished after WATCHDOG_MS of playing time stops the
  // demonstration (a pause starts the count again, so paused time never counts). The stuck step is halted (when the
  // demonstration stops, below): its next wait refuses to go on, and the write window has closed by then.
  let pauses = 0;
  function watched(step) {
    const running = runStep(step);
    return new Promise((resolve, reject) => {
      let done = false;
      const finish = (fn, value) => { if (!done) { done = true; fn(value); } };
      const armWatchdog = (seenPauses) => window.setTimeout(() => {
        if (done) return;
        if (paused || pauses !== seenPauses) { armWatchdog(pauses); return; }
        finish(reject, new Error(`A demonstration step did not finish in time: ${step[0]} ${JSON.stringify(step[1])}`));
      }, WATCHDOG_MS);
      armWatchdog(pauses);
      running.then((value) => finish(resolve, value), (error) => finish(reject, error));
    });
  }
  async function play(director, startAt) {
    await director.run(async () => {
      skipping = startAt > 0;
      showChapter(startAt);
      if (skipping) {
        captionNow = skippingTo(journey[startAt].title, startAt + 1);
        setCaption(captionNow);
      }
      await wait(PACE.beat);
      for (let i = 0; i < journey.length; i++) {
        skipping = i < startAt;
        if (!skipping) showChapter(i);
        for (const step of journey[i].steps) await watched(step);
        if (i + 1 < journey.length) await wait(PACE.transition);
      }
      // Let Studio finish saving the last change before the write window closes.
      await sleep(1500);
    });
  }
  function restartAt(chapter, name = tour) {
    window.location.replace(`${window.KLABS_DEMO.enterUrl()}${name !== "rod" && JOURNEYS[name] ? `&tour=${name}` : ""}&chapter=${chapter}${playbackSpeed === 1 ? "" : `&speed=${playbackSpeed}`}`);
  }
  const requestedTour = () => {
    const match = /(?:^|[?&])tour=(components|workshop|settings)(?:&|$)/.exec(window.location.search || "");
    return match ? match[1] : "rod";
  };
  function requestedChapter(name) {
    const match = /(?:^|[?&])chapter=(\d{1,2})(?:&|$)/.exec(window.location.search || "");
    const n = match ? Number(match[1]) : 0;
    return n >= 1 && n <= JOURNEYS[name].length ? n : 0;
  }
  // Q24: the chapter row of the journey playing; the other journey's row stays hidden.
  function showChapterRow() {
    const rod = document.querySelector("[data-demo-chapter]")?.closest("ol");
    if (rod) rod.hidden = tour !== "rod";
    document.querySelectorAll("[data-demo-tour-chapters]").forEach((row) => { row.hidden = row.getAttribute("data-demo-tour-chapters") !== tour; });
  }
  function watchDockHeight(dock) {
    const root = document.documentElement;
    const apply = () => {
      root.style.setProperty("--demo-dock-height", `${Math.ceil(dock.getBoundingClientRect().height)}px`);
      measureBottomBar();
    };
    apply();
    if (typeof window.ResizeObserver === "function") {
      const observer = new window.ResizeObserver(apply);
      observer.observe(dock);
      const bar = document.querySelector(".bottom-nav");
      if (bar) observer.observe(bar);
    }
    window.addEventListener("resize", apply);
  }

  let opened = false;
  function open(director) {
    if (opened) throw new Error("The demonstration player is already open.");
    if (!director || typeof director.run !== "function" || typeof director.suspend !== "function" || typeof director.resume !== "function") {
      throw new Error("The demonstration director is unavailable.");
    }
    opened = true;
    directorChannel = director;
    const intro = byId("demoIntro");
    const start = byId("demoStartBtn");
    const exit = byId("demoIntroExitBtn");
    const playerPanel = byId("demoPlayer");
    const dock = byId("demoModeBar");
    const playPause = byId("demoPlayPauseBtn");
    const replay = byId("demoReplayBtn");
    const playerExit = byId("demoPlayerExitBtn");
    if (!intro || !start || !exit || !playerPanel || !dock || !playPause || !replay || !playerExit) throw new Error("The demonstration player is missing.");
    exit.addEventListener("click", () => window.KLABS_DEMO.exit());
    playerExit.addEventListener("click", () => window.KLABS_DEMO.exit());
    playPause.addEventListener("click", () => { if (playerState === "finished") restartAt(1); else togglePause(); });
    replay.addEventListener("click", () => restartAt(1));
    Object.entries(CHAPTER_ATTRIBUTE).forEach(([name, attribute]) => document.querySelectorAll(`[${attribute}]`).forEach((button) => {
      button.addEventListener("click", () => {
        const chapter = Number(button.getAttribute(attribute));
        if (name === tour && chapter === chapterIndex + 1 && playerState !== "finished") return;
        restartAt(chapter, name);
      });
    }));
    const speedControl = byId("demoSpeed");
    if (speedControl) {
      const requestedSpeed = Number(/(?:^|[?&])speed=([^&]+)(?:&|$)/.exec(window.location.search)?.[1]);
      playbackSpeed = SPEEDS.includes(requestedSpeed) ? requestedSpeed : 1;
      speedControl.value = String(playbackSpeed);
      speedControl.addEventListener("change", () => {
        const next = Number(speedControl.value);
        if (SPEEDS.includes(next)) playbackSpeed = next;
      });
    }
    watchDockHeight(dock);
    let started = false;
    const startComponents = byId("demoStartComponentsBtn");
    const startWorkshop = byId("demoStartWorkshopBtn");
    const startSettings = byId("demoStartSettingsBtn");
    const begin = async (chapter, name = "rod") => {
      if (started) return;
      started = true;
      setTour(name);
      showChapterRow();
      start.disabled = true;
      if (startComponents) startComponents.disabled = true;
      if (startWorkshop) startWorkshop.disabled = true;
      if (startSettings) startSettings.disabled = true;
      intro.hidden = true;
      playerPanel.hidden = false;
      dock.setAttribute("data-player-open", "true");
      dock.setAttribute("data-playing", "true");
      setMessage(PLAYING);
      setPlayButton("playing");
      try {
        await play(director, chapter - 1);
        showChapter(journey.length);
        setCaption(FINISHED_FOR[tour]);
      } catch (error) {
        halted = true;
        console.warn("[K-Labs Studio] The demonstration stopped:", error);
        setCaption(STOPPED);
      }
      setPlayButton("finished");
      dock.setAttribute("data-playing", "false");
      setMessage(RESTING);
    };
    start.addEventListener("click", () => begin(1));
    if (startComponents) startComponents.addEventListener("click", () => begin(1, "components"));
    if (startWorkshop) startWorkshop.addEventListener("click", () => begin(1, "workshop"));
    if (startSettings) startSettings.addEventListener("click", () => begin(1, "settings"));
    setMessage(RESTING);
    const requested = requestedTour();
    const chapter = requestedChapter(requested);
    if (chapter) {
      // Replay or a chapter choice: the visitor asked for it, so it plays without the introduction.
      if (window.history && typeof window.history.replaceState === "function") window.history.replaceState(null, "", window.KLABS_DEMO.enterUrl());
      begin(chapter, requested);
      return;
    }
    intro.hidden = false;
    try { (startSettings || start).focus({ preventScroll: true }); } catch (error) { /* focus is a convenience only */ }
  }

  // messages: everything else the caption line can show (the browser test checks none of it is cut off either).
  const MESSAGES = Object.freeze([PAUSED, FINISHED, FINISHED_COMPONENTS, FINISHED_WORKSHOP, FINISHED_SETTINGS, STOPPED,
    ...Object.values(JOURNEYS).flatMap((steps) => steps.map((chapter, i) => skippingTo(chapter.title, i + 1)))]);
  window.KLABS_DEMO_PLAYER = Object.freeze({ open, build: DEMO_BUILD, journey: JOURNEY, journeys: JOURNEYS, pace: PACE, watchdog: WATCHDOG_MS, messages: MESSAGES });
})();
