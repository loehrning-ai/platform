/** Workshop links and self-contained QR codes on the final main slide. */
import { createRequire } from "node:module";
import { esc } from "./motion.mjs";
import { head } from "./parts.mjs";

const requireFromSite = createRequire(new URL("../../../packages/website/package.json", import.meta.url));
const QRCode = requireFromSite("qrcode");
const workshop = "/workshops/ursachen-mit-ki-finden";

export const CLOSING_URLS = Object.freeze({
  de: Object.freeze({
    site: `https://loehrning.ai${workshop}`,
    kit: `https://loehrning.ai${workshop}/sivec-rca-kit-de.zip`,
  }),
  en: Object.freeze({
    site: `https://loehrning.ai/en${workshop}`,
    kit: `https://loehrning.ai${workshop}/sivec-rca-kit.zip`,
  }),
});

/** Build only. Draw connected dark runs so the exact integer grid stays compact in the deck HTML. */
export function closingQr(url) {
  const { modules } = QRCode.create(url, { errorCorrectionLevel: "Q" });
  const margin = 4, size = modules.size + margin * 2;
  let runs = "";
  for (let row = 0; row < modules.size; row++) {
    let previousEnd = null;
    for (let col = 0; col < modules.size; col++) {
      if (!modules.get(row, col)) continue;
      const begin = col;
      while (col + 1 < modules.size && modules.get(row, col + 1)) col++;
      runs += `${previousEnd === null ? `M${begin + margin} ${row + margin + 0.5}` : `m${begin - previousEnd} 0`}h${col - begin + 1}`;
      previousEnd = col + 1;
    }
  }
  return `<svg class="w07-close__qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" aria-hidden="true" focusable="false" data-w07-qr="${esc(url)}"><rect width="${size}" height="${size}" fill="#fff"/><path d="${runs}" stroke="#10252d" stroke-width="1" fill="none"/></svg>`;
}

const graphics = Object.fromEntries(
  [...new Set(Object.values(CLOSING_URLS).flatMap((urls) => Object.values(urls)))].map((url) => [url, closingQr(url)]),
);

const arrow = '<svg class="w07-close__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';

export function closing(it, _ctx, d, c) {
  const copy = c.s.closing, urls = CLOSING_URLS[d.lang];
  const cards = ["site", "kit"].map((kind, index) => {
    const url = urls[kind], item = copy[kind];
    return it({
      id: kind, tag: "a", cls: `w07-close__card w07-close__card--${kind}`, zone: `close-${kind}`,
      k: 0, fx: "move", win: index === 0 ? ".15,.69" : ".33,.87",
      attrs: `href="${esc(url)}" target="_blank" rel="noopener" style="--dx:18px"`,
      html: `<span class="w07-close__index fig" aria-hidden="true">0${index + 1}</span>${graphics[url]}<span class="w07-close__copy"><strong>${esc(item.title)}</strong><span>${esc(item.description)}</span><span class="w07-close__action">${esc(item.action)}${arrow}</span></span>`,
    });
  }).join("");
  return {
    head: head(it, copy.h, { kick: copy.kicker, kickFig: true, win: "0,.35" }),
    stage: `<div class="w07-close__cards">${cards}</div>`,
  };
}
