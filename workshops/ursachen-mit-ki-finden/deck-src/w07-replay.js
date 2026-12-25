/* Replay real deck states and resume at the precise press. No state outside this tab is written. */
(() => {
  "use strict";
  const query = new URLSearchParams(location.search);
  if (query.has("preview") || query.has("export")) return;
  const stage = document.querySelector("deck-stage");
  const toolbar = document.querySelector(".w07-replay-toolbar");
  const dialog = document.querySelector("#w07-replay");
  if (!stage || !toolbar || !dialog || typeof dialog.showModal !== "function") return;

  const slides = [...stage.querySelectorAll(":scope > section.slide")];
  const rows = [...dialog.querySelectorAll(".w07-replay-row")];
  const open = toolbar.querySelector(".w07-replay-open");
  const controls = toolbar.querySelector(".w07-replay-controls");
  const topic = controls.querySelector(".w07-replay-topic");
  const rewind = controls.querySelector('[data-replay-side="before"]');
  const reveal = controls.querySelector('[data-replay-side="after"]');
  const resume = controls.querySelector("[data-replay-return]");
  const current = () => {
    const slide = stage.currentSlide;
    return slide ? slide.id + "/" + (slide.dataset.stepCurrent || "0") : null;
  };
  const order = (position) => {
    const [id, step] = (position || "").split("/");
    return (slides.findIndex((slide) => slide.id === id) + 1) * 100 + Number(step || 0);
  };
  const focusDeck = () => {
    if (stage.currentSlide?.hasAttribute("tabindex")) stage.currentSlide.focus({ preventScroll: true });
    else if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };
  let furthest = 0;
  let active = null;
  let returnTo = null;
  let trigger = null;

  function refresh() {
    const position = current();
    if (!active) furthest = Math.max(furthest, order(position));
    rows.forEach((row) => { row.disabled = order(row.dataset.replayAfter) > furthest; });
    if (active) {
      rewind.setAttribute("aria-pressed", String(position === active.before));
      reveal.setAttribute("aria-pressed", String(position === active.after));
    }
  }

  function seek(position) {
    if (position && current() !== position) location.replace("#" + position);
    else refresh();
  }

  function returnToWorkshop() {
    const position = returnTo;
    active = null;
    returnTo = null;
    controls.hidden = true;
    seek(position);
    focusDeck();
  }

  function review(row) {
    if (row.disabled) return;
    const { replayBefore: before, replayAfter: after } = row.dataset;
    returnTo ??= current();
    active = { before, after };
    topic.textContent = row.querySelector(".w07-replay-name").textContent;
    rewind.textContent = row.querySelector('[data-replay-label="before"]').textContent;
    reveal.textContent = row.querySelector('[data-replay-label="after"]').textContent;
    controls.hidden = false;
    dialog.close("review");
    seek(before);
    focusDeck();
  }

  function show() {
    if (dialog.open) {
      dialog.close();
      return;
    }
    refresh();
    trigger = document.activeElement;
    dialog.returnValue = "";
    dialog.showModal();
    rows.find((row) => !row.disabled)?.focus({ preventScroll: true });
  }

  toolbar.hidden = false;
  open.addEventListener("click", show);
  dialog.querySelector(".w07-replay-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    if (dialog.returnValue !== "review" && trigger instanceof HTMLElement && trigger !== document.body) {
      trigger.focus({ preventScroll: true });
    }
  });
  rows.forEach((row) => row.addEventListener("click", () => review(row)));
  rewind.addEventListener("click", () => { if (active) seek(active.before); });
  reveal.addEventListener("click", () => {
    if (!active) return;
    const [id, step] = active.before.split("/");
    // Adjacent states use the deck’s normal press, so the presenter can replay the actual reveal.
    if (current() === active.before && active.after === id + "/" + (Number(step) + 1)) stage.fragment(1);
    else seek(active.after);
  });
  resume.addEventListener("click", returnToWorkshop);
  stage.addEventListener("slidechange", refresh);
  stage.addEventListener("fragmentrequest", () => queueMicrotask(refresh));
  stage.addEventListener("deckreset", () => {
    furthest = 0;
    active = null;
    returnTo = null;
    controls.hidden = true;
  });
  refresh();

  window.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    if (event.target?.closest?.("input, select, textarea, [contenteditable]")) return;
    if (dialog.open && event.key === "Escape") {
      // Let the native dialog close. Don't also leave an appendix behind it.
      event.stopImmediatePropagation();
      return;
    }
    if (dialog.open && ["ArrowLeft", "ArrowRight", "r", "R", "p", "P"].includes(event.key)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if ((event.key.toLowerCase() === "e") || (active && event.key === "Escape")) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.repeat) return;
      if (event.key === "Escape") returnToWorkshop();
      else show();
    }
  }, { capture: true });
})();
