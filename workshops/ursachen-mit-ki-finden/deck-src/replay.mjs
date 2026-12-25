import { esc } from "./motion.mjs";

/** Review pairs point to actual states of the deck, not a parallel account of the evidence. */
export const REPLAY = [
  { before: ["cloudflare", 1], after: ["cloudflare", 2], de: ["Cloudflare", "Mögliche Ursachen", "Was half?"], en: ["Cloudflare", "Possible causes", "What worked?"] },
  { before: ["step4", 3], after: ["step4", 4], de: ["Der Einbruch", "Wo fehlt etwas?", "Was änderte sich?"], en: ["The order drop", "Where is the loss?", "What changed?"] },
  { before: ["step5", 2], after: ["step5", 3], de: ["Österreich", "Vorhersage", "Prüfung"], en: ["Austria", "Prediction", "Check"] },
  { before: ["question", 3], after: ["notes", 4], de: ["Das Shop-Update", "Offene Frage", "Entscheidung"], en: ["The shop update", "Open question", "Decision"] },
  { before: ["digest", 4], after: ["health", 3], de: ["Das Morgenbriefing", "Daten aktuell", "Kurierdaten fehlen"], en: ["The morning briefing", "Data current", "Courier data missing"] },
];

const UI = {
  en: {
    label: "Evidence replay", intro: "Revisit a reveal, then return to the same point in the workshop.",
    unreached: "Not reached", close: "Close", back: "Resume workshop", view: "Replay controls",
  },
  de: {
    label: "Belege im Rückblick", intro: "Zeig einen Vergleich noch einmal und kehr an dieselbe Stelle zurück.",
    unreached: "Noch nicht gezeigt", close: "Schließen", back: "Zum Workshop zurück", view: "Steuerung für den Rückblick",
  },
};

export function replayMarkup(lang, slides) {
  const ui = UI[lang];
  const key = ([id, step]) => {
    const slide = slides.find((s) => s.id === id);
    if (!slide || !Number.isInteger(step) || step < 0 || step >= slide.ms.length) {
      throw new Error(`unknown evidence replay state ${id}/${step}`);
    }
    return `${id}/${step}`;
  };
  return `<div class="w07-replay-toolbar" hidden>
<button type="button" class="w07-replay-open" aria-haspopup="dialog" aria-controls="w07-replay" aria-keyshortcuts="E"><kbd>E</kbd> ${esc(ui.label)}</button>
<div class="w07-replay-controls" role="group" aria-label="${esc(ui.view)}" hidden>
  <b class="w07-replay-topic"></b><button type="button" data-replay-side="before" aria-pressed="false"></button><button type="button" data-replay-side="after" aria-pressed="false"></button>
  <button type="button" data-replay-return aria-keyshortcuts="Escape">${esc(ui.back)} <kbd>Esc</kbd></button>
</div>
</div>
<dialog id="w07-replay" class="w07-replay" aria-labelledby="w07-replay-title" aria-describedby="w07-replay-intro">
<div class="w07-replay-head"><div><h2 id="w07-replay-title">${esc(ui.label)}</h2><p id="w07-replay-intro">${esc(ui.intro)}</p></div>
<button type="button" class="w07-replay-close" autofocus>${esc(ui.close)}</button></div>
<ol>${REPLAY.map((pair, index) => {
    const [label, before, after] = pair[lang];
    return `<li><button type="button" class="w07-replay-row" data-replay-before="${key(pair.before)}" data-replay-after="${key(pair.after)}" disabled>
<span class="w07-replay-no">0${index + 1}</span><span class="w07-replay-name">${esc(label)}</span>
<span class="w07-replay-states"><span data-replay-label="before">${esc(before)}</span><span aria-hidden="true" class="w07-replay-connector"></span><span data-replay-label="after">${esc(after)}</span></span>
<span class="w07-replay-unreached">${esc(ui.unreached)}</span></button></li>`;
  }).join("")}</ol>
</dialog>`;
}
