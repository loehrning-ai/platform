/* Optional chapter controls. The deck's fragment engine owns the current beat. */
(() => {
  "use strict";
  const mode = new URLSearchParams(location.search);
  if (mode.has("preview") || mode.has("export")) return;

  const slide = document.getElementById("cloudflare");
  const stage = slide?.closest("deck-stage");
  const rail = slide?.querySelector(".cf-rail");
  if (!stage || !rail) return;

  const buttons = [...rail.querySelectorAll("button[data-cf-chapter]")];
  const last = Number(slide.dataset.stepTotal);
  const step = () => Number(slide.dataset.stepCurrent || 0);
  if (!Number.isInteger(last) || last < 1 || buttons.length !== last + 1) return;
  if (buttons.some((button, i) => button.dataset.cfChapter !== String(i))) return;

  function sync() {
    const at = step();
    buttons.forEach((button, i) => {
      if (i === at) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
  }

  rail.addEventListener("click", (event) => {
    const button = event.target?.closest?.("button[data-cf-chapter]");
    if (!button || !buttons.includes(button) || stage.currentSlide !== slide) return;
    // Pointer presenters return straight to the deck. Keyboard presenters keep their place.
    if (event.detail > 0) button.blur();
    const current = step();
    const wanted = Number(button.dataset.cfChapter);
    if (wanted === current) return;
    // Adjacent chapters play like a press. A deliberate jump settles at the exact chapter.
    if (wanted === current + 1) stage.fragment(1);
    else if (wanted === current - 1) stage.fragment(-1);
    else location.replace("#" + slide.id + "/" + wanted);
  });

  // Normal presses, presenter commands, hash entry, and resets all change the same authoritative step.
  new MutationObserver(sync).observe(slide, { attributes: true, attributeFilter: ["data-step-current"] });
  stage.addEventListener("slidechange", (event) => { if (event.detail?.slide === slide) sync(); });
  sync();
  rail.hidden = false;
  rail.setAttribute("data-cf-ready", "");
})();
