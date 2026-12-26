/** HTML mit html`...`. Jeder eingesetzte Wert wird maskiert, ein <script> im Kundennamen bleibt Text. */

class Fertig {
  constructor(text) {
    this.text = text;
  }
  toString() {
    return this.text;
  }
}

const ZEICHEN = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function einsetzen(wert) {
  if (wert == null || wert === false) return '';
  if (wert instanceof Fertig) return wert.text;
  if (Array.isArray(wert)) return wert.map(einsetzen).join('');
  return String(wert).replace(/[&<>"']/g, (z) => ZEICHEN[z]);
}

export function html(teile, ...werte) {
  return new Fertig(teile.reduce((text, teil, i) => text + einsetzen(werte[i - 1]) + teil));
}

// Bilder sind SVG, denn die Sicherheitsregeln der App erlauben keine style-Angaben im HTML.
const prozent = (anteil) => `${(Math.max(0, Math.min(1, anteil)) * 100).toFixed(2)}%`;

export const balken = (anteil) => html`<svg class="balken" aria-hidden="true"><rect width="${prozent(anteil)}" height="100%"/></svg>`;

/** Ein Kästchen je gemeldeter Bestellung, die gebuchten gefüllt. Bei großen Zahlen ein Balken. */
export function kaestchen(gebucht, gemeldet, hoechste, art) {
  const feld = (von, breite, voll) => html`<rect x="${prozent(von / hoechste)}" y="1" width="${prozent(breite / hoechste)}" class="${voll ? 'voll' : 'leer'}"/>`;
  const felder = hoechste > 24 ? [feld(0, gemeldet, false), feld(0, gebucht, true)] : Array.from({ length: Math.max(gebucht, gemeldet) }, (_, i) => feld(i, 0.8, i < gebucht));
  return html`<svg class="kaestchen ${art}" aria-hidden="true">${felder}</svg>`;
}

/**
 * Zwölf Monate auf einer Linie: jede Bestellung ein Strich an ihrem Tag, so hoch wie ihr Betrag.
 * striche: [{ ort: 0 bis 1, wert, text }], monate: [{ ort, text }], luecke: { text } bei zu langer Pause.
 */
export function rhythmus(striche, monate, luecke) {
  const hoechste = Math.max(1, ...striche.map((s) => s.wert));
  const ende = striche.at(-1)?.ort ?? 0;
  return html`<svg class="rhythmus" aria-hidden="true">
${striche.map((s, i) => html`<line x1="${prozent(s.ort)}" x2="${prozent(s.ort)}" y1="${(140 - Math.max(0.06, s.wert / hoechste) * 128).toFixed(1)}" y2="140"${i === striche.length - 1 && html` class="letzte"`}><title>${s.text}</title></line>`)}
<line class="grund" x1="0" x2="100%" y1="140.5" y2="140.5"/>
${luecke && html`<line class="luecke" x1="${prozent(ende + 0.012)}" x2="100%" y1="137" y2="137"/>${1 - ende > 0.09 && html`<text class="achtung wie-lange" x="100%" y="126" text-anchor="end">${luecke.text}</text>`}`}
${monate.filter((m) => m.ort < 0.95).map((m) => html`<text class="monat" x="${prozent(m.ort)}" y="162">${m.text}</text>`)}
</svg>`;
}

/** Säulen nebeneinander, die letzte ist hervorgehoben. */
export function saeulen(werte, art = '') {
  const hoechste = Math.max(1, ...werte);
  const saeule = art === 'hoch' ? 5 : 7;
  const breite = 10 * (werte.length - 1) + saeule;
  return html`<svg class="saeulen ${art}" viewBox="0 0 ${breite} 40" preserveAspectRatio="none" aria-hidden="true">${werte.map((wert, i) => {
    const hoehe = wert > 0 ? Math.max(1.5, (wert / hoechste) * 40) : 0.6;
    return html`<rect x="${i * 10}" y="${(40 - hoehe).toFixed(1)}" width="${saeule}" height="${hoehe.toFixed(1)}"${i === werte.length - 1 ? html` class="letzte"` : ''}/>`;
  })}</svg>`;
}
