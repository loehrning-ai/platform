/**
 * The in-page half of the Workshop 07 layout audit. collectState runs inside the deck page (layout-check.mjs serialises it
 * with page.evaluate and puts the helpers of layout-geometry.mjs on window.__lg first), looks at the ACTIVE slide as it is
 * painted right now and returns every collision it finds, in canvas pixels (1920 x 1080), as plain objects.
 *
 * What it sees (objects):  text (every visible text node, grouped by its block, one box per line), icons (small inline svg and
 *   glyph `use`), panels (HTML boxes with a face: the Claude window, the card 'Was wir bisher wissen', the slip, cards, the page chip),
 *   rules (thin HTML lines) and strokes (visible svg outlines, sampled along their length every 4 px).
 * How it knows what paints over what: it turns pointer events on for the whole page and asks document.elementsFromPoint at a
 * stroke point inside an object's box; the answer is the real paint order, stacking contexts and z-index included. A stroke
 * under an opaque panel is not visible and is skipped; a stroke under the object's own opaque backplate is a knockout.
 * Nothing here knows a slide id: it works on whatever the built deck contains.
 */
export function collectState(opts) {
  const LG = window.__lg;
  const SLACK = 2, MIN_OP = 0.2, STEP = 4, EDGE = 48, MAX_SAMPLES = 3200, DISPLAY_GAP = 24, LEADER_TOL = 6;
  const slide = document.querySelector("deck-stage > section.slide[data-deck-active]");
  if (!slide) return null;
  const cr = slide.getBoundingClientRect();
  const S = cr.width / 1920;
  const toBox = (r) => ({ x0: (r.left - cr.left) / S, y0: (r.top - cr.top) / S, x1: (r.right - cr.left) / S, y1: (r.bottom - cr.top) / S });
  const rnd = (b) => ({ x0: Math.round(b.x0), y0: Math.round(b.y0), x1: Math.round(b.x1), y1: Math.round(b.y1) });
  const CANVAS = { x0: 0, y0: 0, x1: 1920, y1: 1080 };
  const findings = [];
  const stats = { objects: 0, strokes: 0, sampled: 0, paintFallback: 0, strokeMissed: 0 };

  /* ── style, opacity, clip ── */
  const csMap = new Map();
  const cs = (el) => { let c = csMap.get(el); if (!c) { c = getComputedStyle(el); csMap.set(el, c); } return c; };
  const opMap = new Map();
  const op = (el) => {
    if (!el || el === document.documentElement) return 1;
    if (opMap.has(el)) return opMap.get(el);
    const c = cs(el);
    const o = c.display === "none" ? 0 : Number(c.opacity) * op(el.parentElement);
    opMap.set(el, o);
    return o;
  };
  const shown = (el) => cs(el).visibility !== "hidden" && op(el) >= MIN_OP;
  const bgAlpha = (el) => LG.colorAlpha(cs(el).backgroundColor);
  const isOpaque = (el) => bgAlpha(el) >= 0.85 && op(el) >= 0.9;

  const clipSelf = new Map();
  const ownClip = (a) => {
    if (clipSelf.has(a)) return clipSelf.get(a);
    const c = cs(a);
    let box = null;
    const put = (b) => { box = box ? LG.intersectBox(box, b) || { x0: 0, y0: 0, x1: 0, y1: 0 } : b; };
    if (c.overflowX !== "visible" || c.overflowY !== "visible") {
      const r = a.getBoundingClientRect();
      const bl = Number.parseFloat(c.borderLeftWidth) || 0, bt = Number.parseFloat(c.borderTopWidth) || 0;
      const br = Number.parseFloat(c.borderRightWidth) || 0, bb = Number.parseFloat(c.borderBottomWidth) || 0;
      put(toBox({ left: r.left + bl * S, top: r.top + bt * S, right: r.right - br * S, bottom: r.bottom - bb * S }));
    }
    if (c.clipPath && c.clipPath.startsWith("inset(")) {
      const b = toBox(a.getBoundingClientRect());
      const ins = LG.parseInset(c.clipPath, b.x1 - b.x0, b.y1 - b.y0);
      if (ins) put({ x0: b.x0 + ins.x0, y0: b.y0 + ins.y0, x1: b.x0 + ins.x1, y1: b.y0 + ins.y1 });
    }
    clipSelf.set(a, box);
    return box;
  };
  const containing = (node, pos) => {
    for (let a = node.parentElement; a; a = a.parentElement) {
      const c = cs(a);
      if (pos === "absolute" && c.position !== "static") return a;
      if (c.transform !== "none" || c.filter !== "none" || c.perspective !== "none" || /paint|layout|strict|content/.test(c.contain) || /transform/.test(c.willChange)) return a;
    }
    return null;
  };
  /** The box the element is clipped to by its containers and the camera clip (canvas coordinates), or null when unclipped. */
  const clipMap = new Map();
  const clipOf = (el) => {
    if (clipMap.has(el)) return clipMap.get(el);
    let box = null;
    const put = (b) => { if (b) box = box ? LG.intersectBox(box, b) || { x0: 0, y0: 0, x1: 0, y1: 0 } : b; };
    put(ownClip(el));
    let node = el;
    while (node.parentElement) {
      const pos = cs(node).position;
      let par = node.parentElement;
      if (pos === "absolute" || pos === "fixed") { par = containing(node, pos); if (!par) break; }
      put(ownClip(par));
      node = par;
    }
    clipMap.set(el, box);
    return box;
  };

  /* ── naming ── */
  const sel = (el) => {
    const parts = [];
    for (let e = el, n = 0; e && e !== slide && e !== document.body && n < 4; e = e.parentElement, n++) {
      let p = e.localName;
      const classes = (e.getAttribute("class") || "").split(/\s+/).filter(Boolean).slice(0, 2);
      if (e.id) p += "#" + e.id;
      else if (classes.length) p += "." + classes.join(".");
      else if (e.parentElement) {
        const sibs = Array.from(e.parentElement.children).filter((x) => x.localName === e.localName);
        if (sibs.length > 1) p += ":nth-of-type(" + (sibs.indexOf(e) + 1) + ")";
      }
      const zone = e.getAttribute("data-zone");
      if (zone) p += "[data-zone=" + zone + "]";
      parts.unshift(p);
      if (e.id || classes.length) break;
    }
    return parts.join(" > ");
  };
  const textOf = (el) => (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
  const desc = (o) => ({ selector: o.sel, text: o.text, box: rnd(o.box) });
  const add = (severity, kind, a, b, detail) => findings.push({ severity, kind, a, b: b || null, detail: detail || "" });

  /* ── objects: text ── */
  const roots = [slide];
  const chip = document.querySelector(".deck-back");
  if (chip) roots.push(chip);
  const blockOf = (el) => {
    let e = el;
    while (e.parentElement && cs(e).display.startsWith("inline") && !(e instanceof SVGElement)) e = e.parentElement;
    return e;
  };
  const groups = new Map();
  const SKIP = "script, style, title, desc, defs, symbol, clipPath, mask, pattern, template, noscript, [hidden]";
  for (const root of roots) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) {
      const raw = n.nodeValue || "";
      if (!/\S/.test(raw)) continue;
      const pe = n.parentElement;
      if (!pe || pe.closest(SKIP)) continue;
      const owner = pe instanceof SVGElement ? (pe.closest("text") || pe) : blockOf(pe);
      if (!shown(pe) || !shown(owner)) continue;
      const c = cs(pe);
      if (Number.parseFloat(c.fontSize) < 1 || LG.colorAlpha(c.color) < 0.1) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      let rects = Array.from(range.getClientRects()).filter((r) => r.width >= 1 && r.height >= 1);
      if (!rects.length) { const r = pe.getBoundingClientRect(); if (r.width >= 1 && r.height >= 1) rects = [r]; }
      if (!rects.length) continue;
      const fs = Number.parseFloat(c.fontSize); // computed lengths are local px, which are canvas px (the stage scales the whole canvas)
      const lines = rects.map((r) => {
        const b = toBox(r), shrink = Math.max(0, (b.y1 - b.y0 - fs) / 2 + fs * 0.04);
        return { x0: b.x0, y0: b.y0 + shrink, x1: b.x1, y1: b.y1 - shrink };
      });
      let g = groups.get(owner);
      if (!g) { g = { kind: "text", owner, lines: [], fs: 0, text: "" }; groups.set(owner, g); }
      g.lines.push(...lines);
      g.fs = Math.max(g.fs, fs);
      g.text += (g.text ? " " : "") + raw.replace(/\s+/g, " ").trim();
      g.pe = pe;
    }
  }
  const DISPLAY_CLASS = /\bw07-(big(--\w+)?|disp)\b|\bcf-disp\b|\bcv-num\b/;
  const HEAD_CLASS = /\b(headline|cv-title)\b/;
  const objects = [];
  for (const g of groups.values()) {
    const o = { kind: "text", el: g.owner, owner: g.owner, lines: g.lines, fs: g.fs, text: g.text.slice(0, 40), sel: sel(g.owner) };
    const cls = (g.owner.getAttribute("class") || "") + " " + ((g.pe && g.pe.getAttribute("class")) || "");
    const anc = g.owner.closest("[class]");
    o.headline = HEAD_CLASS.test(cls) || !!g.owner.closest(".headline, .cv-title");
    o.display = !o.headline && (DISPLAY_CLASS.test(cls) || (anc && DISPLAY_CLASS.test(anc.getAttribute("class") || "")) || g.fs >= 64);
    o.world = !!g.owner.closest(".w07-labels");
    o.chrome = !!g.owner.closest(".foot, .deck-back");
    objects.push(o);
  }

  /* ── objects: icons ── */
  const iconSvgs = new Set();
  for (const sv of slide.querySelectorAll("svg")) {
    if (sv.parentElement && sv.parentElement.closest("svg")) continue;
    if (sv.closest("defs, symbol, clipPath, mask, pattern")) continue;
    const r = sv.getBoundingClientRect();
    const w = r.width / S, h = r.height / S;
    if (w < 3 || h < 3 || Math.max(w, h) > 160) continue;
    if (sv.querySelector("svg")) continue;
    if (!shown(sv)) continue;
    iconSvgs.add(sv);
    objects.push({ kind: "icon", el: sv, owner: sv, lines: [toBox(r)], fs: 0, text: "", sel: sel(sv), world: !!sv.closest(".w07-labels"), chrome: false, display: false, headline: false });
  }
  for (const u of slide.querySelectorAll("svg use")) {
    const href = u.getAttribute("href") || u.getAttribute("xlink:href") || "";
    if (!/^#w07-g-/.test(href) || /parcel-dot/.test(href)) continue;
    if (u.ownerSVGElement && iconSvgs.has(u.ownerSVGElement)) continue;
    if (u.closest("defs, symbol, clipPath, mask, pattern")) continue;
    if (!shown(u)) continue;
    const r = u.getBoundingClientRect();
    if (r.width / S < 3 || r.height / S < 3) continue;
    objects.push({ kind: "icon", el: u, owner: u, lines: [toBox(r)], fs: 0, text: href.replace("#w07-g-", "glyph:"), sel: sel(u), world: !!u.closest(".w07-labels"), chrome: false, display: false, headline: false });
  }
  for (const o of objects) {
    o.box = LG.unionBox(o.lines);
    if (!o.text && o.kind === "icon") o.text = "icon";
  }

  /* ── plates (opaque backing of an object) and panels ── */
  const PANEL_SEL = ".cw, .w07-know, .w07-slip, .w07-env, .w07-card, .w07-post, .w07-q, .w07-pareto, .w07-money, .w07-pair, .w07-mini-cw__b, .w07-lap, .w07-box, .w07-strip, .deck-back";
  const panels = [];
  const panelSet = new Set();
  const boxFace = (el) => {
    const c = cs(el);
    if (bgAlpha(el) >= 0.5) return true;
    const bw = ["Top", "Right", "Bottom", "Left"].some((s) => Number.parseFloat(c["border" + s + "Width"]) >= 1 && LG.colorAlpha(c["border" + s + "Color"]) > 0.3);
    return bw || (c.boxShadow && c.boxShadow !== "none");
  };
  const contentIn = (el) => objects.filter((o) => o.owner !== el && el.contains(o.owner));
  const skipPanel = (el) => el === slide || el.matches(".slide, .stage, .w07-scene, .w07-labels, .w07-at, .hd, .w07-host, .foot");
  const panelCandidates = new Set(slide.querySelectorAll(PANEL_SEL));
  if (chip) panelCandidates.add(chip);
  for (const el of slide.querySelectorAll("*")) {
    if (el instanceof SVGElement || skipPanel(el) || panelCandidates.has(el)) continue;
    if (!boxFace(el)) continue;
    panelCandidates.add(el);
  }
  for (const el of panelCandidates) {
    if (el instanceof SVGElement || !shown(el)) continue;
    const r = el.getBoundingClientRect();
    const box = toBox(r);
    const area = LG.boxArea(box);
    if (box.x1 - box.x0 < 24 || box.y1 - box.y0 < 14) continue;
    const known = el.matches(PANEL_SEL);
    if (known && !boxFace(el)) continue;
    if (!known) {
      if (area > 0.6 * 1920 * 1080 || area < 8000) continue;
      if (contentIn(el).length < 2) continue;
    }
    if (known && el.matches(".w07-pair, .w07-box") && contentIn(el).length === 0) continue;
    panels.push({ kind: "panel", el, owner: el, box, lines: [box], text: textOf(el).slice(0, 24), sel: sel(el), chrome: !!el.closest(".deck-back"), display: false, headline: false, world: false });
    panelSet.add(el);
  }
  const panelOf = (el) => { for (let e = el; e && e !== slide; e = e.parentElement) if (panelSet.has(e)) return e; return null; };
  for (const o of objects) {
    o.panel = panelOf(o.owner);
    const outer = o.owner;
    let plate = null;
    let e = o.kind === "text" ? outer : outer.parentElement;
    for (let n = 0; e && n < 3 && e !== slide; e = e.parentElement, n++) {
      if (e instanceof SVGElement) break;
      if (isOpaque(e) && !panelSet.has(e) && LG.boxContains(LG.insetBox(toBox(e.getBoundingClientRect()), -2), o.box, 0)) { plate = e; break; }
    }
    if (!plate && o.owner instanceof SVGElement && o.kind === "text") {
      const par = o.owner.parentElement;
      for (const sib of par ? par.children : []) {
        if (sib === o.owner || sib.localName !== "rect") continue;
        const fa = LG.colorAlpha(cs(sib).fill) * Number(cs(sib).fillOpacity);
        if (fa >= 0.85 && op(sib) >= 0.9 && LG.boxContains(LG.insetBox(toBox(sib.getBoundingClientRect()), -2), o.box, 0)) { plate = sib; break; }
      }
    }
    o.plate = plate;
    o.plateBox = plate ? toBox(plate.getBoundingClientRect()) : null;
    o.outer = o.plateBox ? LG.unionBox([o.plateBox, o.box]) : o.box;
  }
  stats.objects = objects.length;
  const content = objects;
  // a world label is often a name and a date in one wrapper: its leader belongs to the wrapper, not to one of the two lines
  const unitBoxes = new Map();
  for (const o of content) {
    const w = o.owner.closest(".w07-at");
    o.unit = o.panel || w || o.owner;
    const mine = o.panel ? LG.unionBox([o.outer, toBox(o.panel.getBoundingClientRect())]) : o.outer;
    unitBoxes.set(o.unit, unitBoxes.has(o.unit) ? LG.unionBox([unitBoxes.get(o.unit), mine]) : mine);
  }
  for (const o of content) o.unitBox = unitBoxes.get(o.unit);

  /* ── clipping, canvas ── */
  for (const o of content) {
    const clip = clipOf(o.el);
    const vis = clip ? LG.intersectBox(o.box, clip) : o.box;
    const out = LG.overhang(o.box, CANVAS);
    const offCanvas = Math.max(out.l, out.t, out.r, out.b);
    const fullyOffCanvas = !LG.intersectBox(o.box, CANVAS);
    if (offCanvas > SLACK && !o.chrome && o.el.localName !== "use") {
      add("blocker", "object-off-canvas", desc(o), null, fullyOffCanvas ? "the object sits outside the canvas" : "the object leaves the canvas by " + Math.round(offCanvas) + " px");
      continue;
    }
    if (clip) {
      if (!vis) {
        if (o.world && op(o.el) >= 0.35) add("blocker", "text-outside-clip", desc(o), null, "a visible label sits outside the camera clip");
        continue;
      }
      const hang = LG.overhang(o.box, clip);
      const worst = Math.max(hang.l, hang.t, hang.r, hang.b);
      if (worst > SLACK) add("blocker", "text-clipped", desc(o), { selector: "clip", text: "", box: rnd(clip) }, "clipped by its container or the camera clip by " + Math.round(worst) + " px");
    }
    if (o.kind === "text" && !findings.some((f) => f.kind === "text-clipped" && f.a.selector === o.sel && f.a.text === o.text)) {
      const el = o.owner;
      const c = cs(el);
      if (c.overflowX !== "visible" || c.overflowY !== "visible") {
        if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) add("blocker", "text-clipped", desc(o), null, "the text is larger than its own box (scroll " + el.scrollWidth + " x " + el.scrollHeight + ", box " + el.clientWidth + " x " + el.clientHeight + ")");
      }
    }
  }

  /* ── the kit prompts: every [data-prompt] on screen is readable in full (major) ──
     its font at least PROMPT_MIN_PX canvas px; its text fits its own box, its containers' clip and its Claude window */
  const PROMPT_MIN_PX = 17;
  for (const el of slide.querySelectorAll("[data-prompt]")) {
    if (!shown(el)) continue;
    const name = el.getAttribute("data-prompt");
    const box = toBox(el.getBoundingClientRect());
    const one = { selector: sel(el), text: name, box: rnd(box) };
    const fs = Number.parseFloat(cs(el).fontSize);
    if (fs < PROMPT_MIN_PX) add("major", "prompt-too-small", one, null, "the prompt is set at " + fs + " px (min " + PROMPT_MIN_PX + ")");
    if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) add("major", "prompt-clipped", one, null, "the prompt is larger than its own box (scroll " + el.scrollWidth + " x " + el.scrollHeight + ", box " + el.clientWidth + " x " + el.clientHeight + ")");
    const clip = clipOf(el);
    const hang = clip ? LG.overhang(box, clip) : null;
    if (hang && Math.max(hang.l, hang.t, hang.r, hang.b) > 1) add("major", "prompt-clipped", one, { selector: "clip", text: "", box: rnd(clip) }, "the prompt is cut by its container by " + Math.round(Math.max(hang.l, hang.t, hang.r, hang.b)) + " px");
    const win = el.closest(".cw");
    if (win) {
      const wh = LG.overhang(box, toBox(win.getBoundingClientRect()));
      if (Math.max(wh.l, wh.t, wh.r, wh.b) > 1) add("major", "prompt-clipped", one, { selector: sel(win), text: "", box: rnd(toBox(win.getBoundingClientRect())) }, "the prompt leaves its Claude window by " + Math.round(Math.max(wh.l, wh.t, wh.r, wh.b)) + " px");
    }
  }

  /* ── round 5: text inside its frame, inside the margins ──
     (1) a text sits inside its nearest framed ancestor (a border, an inset box-shadow or a background), inset by 4 px;
     (4) a text stays inside x 64..1856 and 8 px from the top and the bottom of the canvas. Both are blockers. */
  const INSET = 4, MARGIN = { x0: 64, y0: 8, x1: 1856, y1: 1072 };
  // a frame is a drawn outline on all four sides: a ring of inset box-shadow (no offset, a spread) or four visible borders;
  // a knockout background or a one-sided bar is not a frame
  const ring = (shadow) => (shadow || "").split(/,(?![^(]*\))/).some((one) => {
    if (!/inset/.test(one)) return false;
    const n = (one.replace(/rgba?\([^)]*\)/, "").match(/-?[\d.]+px/g) || []).map(Number.parseFloat);
    return n.length >= 4 && n[0] === 0 && n[1] === 0 && n[3] > 0;
  });
  const framed = (el) => {
    const c = cs(el);
    if (ring(c.boxShadow)) return true;
    return ["Top", "Right", "Bottom", "Left"].every((side) => Number.parseFloat(c[`border${side}Width`]) > 0 && c[`border${side}Style`] !== "none" && LG.colorAlpha(c[`border${side}Color`]) > 0.2);
  };
  const frameOf = (el) => {
    for (let e = el.parentElement; e && e !== slide; e = e.parentElement) {
      if (skipPanel(e) || e.localName === "svg" || e.closest("svg")) continue;
      if (framed(e)) return e;
    }
    return null;
  };
  for (const o of content) {
    if (o.kind !== "text" || o.chrome || o.owner instanceof SVGElement) continue;
    const ink = LG.unionBox(o.lines);
    const frame = frameOf(o.owner);
    if (frame && !framed(o.owner)) {
      const fr = toBox(frame.getBoundingClientRect()), fb = LG.insetBox(fr, INSET);
      const hang = LG.overhang(ink, fb), worst = Math.max(hang.l, hang.t, hang.r, hang.b);
      // a text set wholly outside its frame (a tab, a date over a strip) is placed there on purpose; one that starts inside and runs out is not
      if (worst > SLACK && LG.intersectBox(ink, fr)) add("blocker", "text-outside-frame", desc(o), { selector: sel(frame), text: textOf(frame).slice(0, 24), box: rnd(toBox(frame.getBoundingClientRect())) }, "the text runs " + Math.round(worst) + " px past the inner edge of its frame");
    }
    if (o.el.closest(".foot, .w07-rail")) continue;
    const m = LG.overhang(ink, MARGIN), worstM = Math.max(m.l, m.t, m.r, m.b);
    if (worstM > SLACK) add("blocker", "text-outside-margin", desc(o), null, "the text leaves the margin x 64..1856 (or 8 px from the top and the bottom) by " + Math.round(worstM) + " px");
  }

  /* ── object against object (text, icon, panel) ── */
  const lineHit = (a, b) => a.lines.some((la) => b.lines.some((lb) => LG.boxesHit(la, lb, SLACK)));
  const unitOf = (a, b) => {
    const BAD = ".slide, .stage, .w07-scene, .w07-labels, .hd, .foot";
    let e = a.owner;
    // a wrapper that holds the two on purpose is small; the whole canvas, the stage or a scene is not a unit
    while (e && e !== slide) {
      if (e.contains(b.owner) && !e.matches(BAD) && LG.boxArea(toBox(e.getBoundingClientRect())) <= 0.4 * 1920 * 1080) return e;
      e = e.parentElement;
    }
    return null;
  };
  const panelPairs = new Set();
  for (let i = 0; i < panels.length; i++) {
    for (let j = i + 1; j < panels.length; j++) {
      const a = panels[i], b = panels[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if (!LG.boxesHit(a.box, b.box, SLACK)) continue;
      panelPairs.add(a.el); panelPairs.add(b.el);
      add("blocker", "panel-overlap", desc(a), desc(b), "two panels overlap");
    }
  }
  for (let i = 0; i < content.length; i++) {
    const a = content[i];
    for (let j = i + 1; j < content.length; j++) {
      const b = content[j];
      if (!LG.boxesHit(LG.insetBox(a.outer, -1), LG.insetBox(b.outer, -1), SLACK)) continue;
      const inkHit = lineHit(a, b);
      const plateHit = (a.plateBox && !a.plate.contains(b.owner) && b.lines.some((l) => LG.boxesHit(a.plateBox, l, SLACK))) || (b.plateBox && !b.plate.contains(a.owner) && a.lines.some((l) => LG.boxesHit(b.plateBox, l, SLACK)));
      if (!inkHit && !plateHit) continue;
      add("blocker", a.kind === "icon" || b.kind === "icon" ? "icon-overlap" : "text-overlap", desc(a), desc(b), inkHit ? "the drawn objects overlap" : "one object sits under the other one's backplate");
    }
    for (const p of panels) {
      if (p.el.contains(a.owner) || a.owner.contains(p.el)) continue;
      if (!a.lines.some((l) => LG.boxesHit(l, p.box, SLACK))) continue;
      const own = panelOf(a.owner);
      if (own && panelPairs.has(own) && panelPairs.has(p.el)) continue;
      add("blocker", "object-over-panel", desc(a), desc(p), "an object sits on a panel it does not belong to");
    }
  }
  /* display numbers keep 24 px of air */
  for (const a of content) {
    if (!a.display) continue;
    for (const b of content) {
      if (a === b || b.chrome) continue;
      const unit = unitOf(a, b) || unitOf(b, a);
      if (unit) continue;
      const gap = LG.boxGap(a.box, b.kind === "text" || b.kind === "icon" ? b.box : b.box);
      if (gap > 0 && gap < DISPLAY_GAP && !LG.boxesHit(a.outer, b.outer, SLACK)) add("major", "display-too-close", desc(a), desc(b), "a display number is " + Math.round(gap) + " px from another object (min " + DISPLAY_GAP + ")");
    }
  }
  /* thin html rules */
  const rules = [];
  for (const el of slide.querySelectorAll("*")) {
    if (el instanceof SVGElement || !shown(el)) continue;
    const r = toBox(el.getBoundingClientRect());
    const w = r.x1 - r.x0, h = r.y1 - r.y0;
    if (Math.min(w, h) > 3 || Math.max(w, h) < 20) continue;
    if (bgAlpha(el) < 0.25 || el.childElementCount) continue;
    rules.push({ el, box: r, sel: sel(el) });
  }
  for (const rule of rules) {
    for (const o of content) {
      if (rule.el.contains(o.owner) || o.owner.contains(rule.el)) continue;
      if (o.lines.some((l) => LG.boxesHit(l, LG.insetBox(rule.box, -1), 0))) add("major", "rule-through-object", desc(o), { selector: rule.sel, text: "", box: rnd(rule.box) }, "a drawn rule runs through an object");
    }
  }

  /* ── strokes ── */
  const SVG_NS = "http://www.w3.org/2000/svg";
  const strokeEls = [];
  for (const el of slide.querySelectorAll("svg path, svg line, svg polyline, svg polygon, svg rect, svg circle, svg ellipse")) {
    if (el.closest("defs, pattern, clipPath, mask, marker, symbol")) continue;
    const root = el.ownerSVGElement;
    if (!root || iconSvgs.has(root)) continue;
    const c = cs(el);
    if (c.stroke === "none" || c.visibility === "hidden") continue;
    const sw = Number.parseFloat(c.strokeWidth);
    if (!(sw > 0)) continue;
    const ea = op(el) * (Number.parseFloat(c.strokeOpacity) || 0) * LG.colorAlpha(c.stroke);
    if (ea < 0.25) continue;
    // a paper-coloured stroke is a knockout halo under a line (the leaders' halo), not a line anyone sees
    const rgb = /rgba?\((\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(c.stroke);
    if (rgb && Math.min(+rgb[1], +rgb[2], +rgb[3]) >= 225) continue;
    strokeEls.push({ el, c, sw });
  }
  stats.strokes = strokeEls.length;
  const strokeBox = (el, sw, k) => { const b = toBox(el.getBoundingClientRect()); const pad = (sw * k) / 2 + 2; return { x0: b.x0 - pad, y0: b.y0 - pad, x1: b.x1 + pad, y1: b.y1 + pad }; };
  const faceOf = (el, c) => {
    const fa = c.fill && c.fill !== "none" && (LG.colorAlpha(c.fill) > 0.05 || /url\(/.test(c.fill));
    if (!fa) return false;
    return el.localName !== "path" || /Z\s*$/i.test(el.getAttribute("d") || "");
  };
  /** Samples a geometry element: {pts: [{cx, cy, X, Y, s}], on: [bool], step, L, ends} in canvas and client pixels. */
  const sampleGeometry = (geo, c, pathLengthAttr) => {
    let L = 0;
    try { L = geo.getTotalLength(); } catch (e) { return null; }
    if (!(L > 0.5)) return null;
    const ctm = geo.getScreenCTM();
    if (!ctm) return null;
    const k = Math.hypot(ctm.a, ctm.b) / S;
    if (!(k > 0)) return null;
    const factor = pathLengthAttr > 0 ? L / pathLengthAttr : 1;
    const dash = LG.parseDashArray(c.strokeDasharray).map((v) => v * factor);
    const off = (Number.parseFloat(c.strokeDashoffset) || 0) * factor;
    // a dotted line (1 px on, 6 off) needs a sample finer than its dot, or the dots fall between the samples
    const smallest = dash.filter((v) => v > 0).reduce((m, v) => Math.min(m, v * k), Infinity);
    const stepU = Math.min(STEP, Math.max(0.4, smallest / 2.5)) / k;
    const count = Math.min(MAX_SAMPLES, Math.ceil(L / stepU));
    const pts = [], on = [];
    for (let i = 0; i <= count; i++) {
      const s = Math.min(L, (i * L) / count);
      const p = geo.getPointAtLength(s);
      const X = ctm.a * p.x + ctm.c * p.y + ctm.e, Y = ctm.b * p.x + ctm.d * p.y + ctm.f;
      pts.push({ cx: (X - cr.left) / S, cy: (Y - cr.top) / S, X, Y });
      on.push(LG.dashOn(s, dash, off));
    }
    return { pts, on, step: (L / count) * k, L, ctm };
  };
  const k0 = (smp) => Math.hypot(smp.ctm.a, smp.ctm.b) / S;
  const toCanvasPt = (ctm, x, y) => [(ctm.a * x + ctm.c * y + ctm.e - cr.left) / S, (ctm.b * x + ctm.d * y + ctm.f - cr.top) / S];

  const probe = (strokeEl, o, pt) => {
    const list = document.elementsFromPoint(pt.X, pt.Y);
    const is = list.indexOf(strokeEl);
    if (is < 0) { stats.strokeMissed++; return { visible: false }; }
    for (let i = 0; i < is; i++) if (panelSet.has(list[i]) && isOpaque(list[i])) return { visible: false };
    const paintEl = o.plate || o.owner;
    let io = list.indexOf(paintEl);
    if (io < 0 && o.plate) io = list.indexOf(o.owner);
    if (io < 0) {
      stats.paintFallback++;
      const later = !!(strokeEl.compareDocumentPosition(paintEl) & Node.DOCUMENT_POSITION_FOLLOWING);
      return { visible: true, paint: later ? "above" : "below" };
    }
    return { visible: true, paint: io < is ? "above" : "below" };
  };

  const ISLE = content.filter((o) => !o.chrome);
  const gapSeen = new Set();
  for (const st of strokeEls) {
    const { el, c, sw } = st;
    const ctm0 = el.getScreenCTM();
    if (!ctm0) continue;
    const kk = Math.hypot(ctm0.a, ctm0.b) / S;
    const bb = strokeBox(el, sw, kk);
    if (bb.x1 < -EDGE || bb.x0 > 1920 + EDGE || bb.y1 < -EDGE || bb.y0 > 1080 + EDGE) continue;
    const near = ISLE.filter((o) => LG.boxesHit(bb, LG.insetBox(o.outer, -(28 + 4)), 0));
    if (!near.length) continue;
    const d = el.localName === "path" ? el.getAttribute("d") || "" : "";
    const subs = el.localName === "path" ? LG.parseSubpaths(d) : null;
    const plA = Number.parseFloat(el.getAttribute("pathLength")) || 0;
    const face = faceOf(el, c);
    const units = [];
    if (subs && subs.length > 1) {
      const tr = el.getAttribute("transform");
      for (const sp of subs) {
        const dd = "M" + sp.pts.map((p) => p[0] + " " + p[1]).join("L") + (sp.closed ? "Z" : "");
        const tmp = document.createElementNS(SVG_NS, "path");
        tmp.setAttribute("d", dd);
        if (tr) tmp.setAttribute("transform", tr);
        el.parentNode.insertBefore(tmp, el.nextSibling);
        units.push({ geo: tmp, sub: sp, tmp });
      }
    } else {
      units.push({ geo: el, sub: subs && subs.length === 1 ? subs[0] : null, tmp: null });
    }
    for (const u of units) {
      const smp = sampleGeometry(u.geo, c, plA);
      if (!smp) { if (u.tmp) u.tmp.remove(); continue; }
      stats.sampled += smp.pts.length;
      const sub = u.sub;
      const leaderLike = !!sub && !sub.closed && sub.pts.length >= 2 && sub.pts.length <= 3 && !face;
      const ends = leaderLike ? [sub.pts[0], sub.pts[sub.pts.length - 1]].map((p) => toCanvasPt(smp.ctm, p[0], p[1])) : null;
      const nbs = leaderLike ? [sub.pts[1], sub.pts[sub.pts.length - 2]].map((p) => toCanvasPt(smp.ctm, p[0], p[1])) : null;
      const own = new Set();
      if (ends) {
        for (const e of ends) {
          let best = null, bd = LEADER_TOL;
          for (const o of ISLE) { const dd2 = LG.pointBoxDistance(e[0], e[1], o.unitBox); if (dd2 <= bd && o.kind === "text") { bd = dd2; best = o; } }
          if (best) for (const o of ISLE) if (o.unit === best.unit) own.add(o);
        }
        if (!own.size && smp.L * k0(smp) >= 24) {
          for (let ei = 0; ei < 2; ei++) {
            const e = ends[ei], f = nbs[ei];
            const len2 = Math.hypot(e[0] - f[0], e[1] - f[1]);
            if (len2 < 4) continue;
            const ux = (e[0] - f[0]) / len2, uy = (e[1] - f[1]) / len2;
            let best = null, bd = 24;
            for (const o of ISLE) {
              if (o.kind !== "text" || !o.plate) continue;
              const dd2 = LG.pointBoxDistance(e[0], e[1], o.unitBox);
              // the leader points at this label: its straight continuation meets the label box
              const aimed = dd2 > LEADER_TOL && dd2 <= bd && LG.pointInBox(e[0] + ux * (dd2 + 2), e[1] + uy * (dd2 + 2), LG.insetBox(o.unitBox, -2));
              if (aimed && !gapSeen.has(o.unit + "|" + sel(el) + ei)) { bd = dd2; best = o; }
            }
            if (best) gapSeen.add(best.unit + "|" + sel(el) + ei);
            if (best) add("minor", "leader-gap", desc(best), { selector: sel(el), text: "", box: rnd({ x0: e[0] - 3, y0: e[1] - 3, x1: e[0] + 3, y1: e[1] + 3 }) }, "a leader ends " + Math.round(bd) + " px from its label (max " + LEADER_TOL + ")");
          }
        }
      }
      for (const o of ISLE) {
        if (o.owner.contains(el) || o.plate === el || (o.owner instanceof SVGElement && o.owner.parentElement && o.owner.parentElement.contains(el) && o.plate && o.plate.contains(el))) continue;
        const boxes = o.display ? o.lines.map((l) => LG.insetBox(l, -2)) : o.plateBox ? [o.plateBox] : o.lines.map((l) => LG.insetBox(l, 1));
        if (!LG.boxesHit(bb, LG.unionBox(boxes), 0)) continue;
        const flags = smp.pts.map((p) => boxes.some((b) => LG.pointInBox(p.cx, p.cy, b)));
        const runs = LG.runsOf(flags);
        if (!runs.length) continue;
        const n = flags.filter(Boolean).length;
        const ink = flags.filter((f, i) => f && smp.on[i]).length;
        const firstIdx = flags.indexOf(true), lastIdx = flags.lastIndexOf(true);
        const through = firstIdx > 0 && lastIdx < flags.length - 1;
        // the stroke element itself is what the hit test returns (a temporary subpath shares its parent's paint)
        let rel = { visible: false };
        for (const idx of [firstIdx, lastIdx, flags.indexOf(true, Math.floor((firstIdx + lastIdx) / 2))]) {
          if (idx < 0 || !smp.pts[idx]) continue;
          rel = probe(el, o, smp.pts[idx]);
          if (rel.visible) break;
        }
        if (!rel.visible) continue;
        const own2 = own.has(o);
        const verdict = LG.classifyStroke({ len: n * smp.step, ink, paint: rel.paint || "above", plate: !!o.plate && !o.display, through, ownLeader: own2, otherLeader: own.size > 0 && !own2, display: o.display, face });
        if (!verdict) continue;
        const hit = flags.map((f, i) => (f ? smp.pts[i] : null)).filter(Boolean);
        const box = { x0: Math.min(...hit.map((p) => p.cx)) - 2, y0: Math.min(...hit.map((p) => p.cy)) - 2, x1: Math.max(...hit.map((p) => p.cx)) + 2, y1: Math.max(...hit.map((p) => p.cy)) + 2 };
        add(verdict.severity, verdict.kind, desc(o), { selector: sel(el) + (u.tmp ? " (subpath)" : ""), text: "", box: rnd(box), len: Math.round(n * smp.step) }, Math.round(n * smp.step) + " px of the stroke inside the object" + (rel.paint ? ", object painted " + rel.paint + " the stroke" : ""));
      }
      if (u.tmp) u.tmp.remove();
    }
  }
  /* the edge margin: nothing but a full-bleed drawing within 48 px of the canvas edge (page chrome is exempt) */
  for (const o of content.concat(panels)) {
    if (o.chrome) continue;
    const b = o.box;
    const side = [b.x0 < EDGE ? "left" : "", b.y0 < EDGE ? "top" : "", b.x1 > 1920 - EDGE ? "right" : "", b.y1 > 1080 - EDGE ? "bottom" : ""].filter(Boolean);
    if (side.length && !(b.x0 < -SLACK || b.y0 < -SLACK || b.x1 > 1920 + SLACK || b.y1 > 1080 + SLACK)) add("minor", "edge-margin", desc(o), null, "within " + EDGE + " px of the " + side.join(" and ") + " edge");
  }
  for (const st of strokeEls) {
    const { el, c } = st;
    if (el.localName !== "path" || /Z\s*$/i.test(el.getAttribute("d") || "") || (c.fill && c.fill !== "none")) continue;
    let L = 0;
    try { L = el.getTotalLength(); } catch (e) { continue; }
    if (!(L > 8)) continue;
    const ctm = el.getScreenCTM();
    if (!ctm) continue;
    for (const s of [0, L]) {
      const p = el.getPointAtLength(s), q = toCanvasPt(ctm, p.x, p.y);
      const dEdge = Math.min(q[0], q[1], 1920 - q[0], 1080 - q[1]);
      if (dEdge > 2 && dEdge < EDGE && q[0] > -1 && q[1] > -1 && q[0] < 1921 && q[1] < 1081) { add("minor", "drawing-near-edge", { selector: sel(el), text: "", box: rnd({ x0: q[0] - 4, y0: q[1] - 4, x1: q[0] + 4, y1: q[1] + 4 }) }, null, "a line ends " + Math.round(dEdge) + " px from the canvas edge without bleeding off"); break; }
    }
  }

  /* one finding per object and kind: a label that crosses five strokes is one problem, not five */
  const STROKE_KINDS = new Set(["line-through-object", "stroke-over-object", "label-crosses-edge", "line-under-label", "display-touches-stroke", "leader-crosses-label"]);
  const merged = [];
  const byKey = new Map();
  for (const f of findings) {
    if (!STROKE_KINDS.has(f.kind)) { merged.push(f); continue; }
    const key = [f.severity, f.kind, f.a.selector, f.a.text, f.a.box.x0, f.a.box.y0].join("|");
    const got = byKey.get(key);
    if (!got) { const first = { ...f, b: { ...f.b, boxes: [f.b.box], strokes: 1 } }; byKey.set(key, first); merged.push(first); continue; }
    got.b.strokes += 1;
    got.b.boxes.push(f.b.box);
    if (f.b.len > got.b.len) { got.b.selector = f.b.selector; got.b.len = f.b.len; }
    got.b.box = { x0: Math.min(got.b.box.x0, f.b.box.x0), y0: Math.min(got.b.box.y0, f.b.box.y0), x1: Math.max(got.b.box.x1, f.b.box.x1), y1: Math.max(got.b.box.y1, f.b.box.y1) };
  }
  for (const f of merged) if (f.b && f.b.strokes > 1) f.detail += "; " + f.b.strokes + " strokes in all";
  return { slide: slide.id, size: { w: Math.round(cr.width), h: Math.round(cr.height) }, findings: merged, stats };
}
