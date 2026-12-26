/** Fragen an die Zahlen. Jede .sql-Datei in fragen/ steht hier, siehe programm/fragen.mjs. */
import { balken, html } from '../programm/html.mjs';
import { beantworte, fragen } from '../programm/fragen.mjs';

export const seite = { titel: ['Fragen', 'Questions'], platz: 7 };

export async function zeige(k) {
  const { t, teil, datei, heute, spalte, zelle, zahl } = k;
  const alle = fragen();
  if (!teil) {
    return html`
<h1>${t('Fragen', 'Questions')}</h1>
<ul class="liste fragen">${alle.map((f) => html`<li><a class="name" href="/fragen/${encodeURIComponent(f.id)}">${t(...f.titel)}</a><code>fragen/${f.id}.sql</code></li>`)}</ul>
<p class="fussnote">${t('Sag Claude, was du wissen willst. Claude legt eine neue Datei in den Ordner fragen, und die Frage steht hier. Die Abfragen können nur lesen.', 'Tell Claude what you want to know. Claude puts a new file into the folder fragen and the question appears here. The queries can only read.')}</p>`;
  }
  if (!alle.some((f) => f.id === teil)) return null;
  const { frage, zeilen, anzahl } = await beantworte(teil, { datei, heute });
  // Eine Zahl, die in jeder Zeile gleich ist, steht einmal über der Tabelle.
  const gleich = Object.keys(zeilen[0] ?? {}).filter((n) => zeilen.length > 1 && typeof zeilen[0][n] === 'number' && zeilen.every((z) => z[n] === zeilen[0][n]));
  const oben = gleich.filter((n) => !n.startsWith('is_') || zeilen[0][n]);
  const namen = Object.keys(zeilen[0] ?? {}).filter((n) => !gleich.includes(n) && !(n === 'customer_id' && 'name' in zeilen[0]));
  // Balken bekommt die letzte Spalte mit lauter positiven Zahlen.
  const gemessen = namen.findLast((n) => !n.startsWith('is_') && zeilen.every((z) => typeof z[n] === 'number' && z[n] >= 0));
  const mitBalken = gemessen && zeilen.length > 1;
  const hoechste = Math.max(1, ...zeilen.map((z) => z[gemessen] ?? 0));
  return html`
<p class="zurueck"><a href="/fragen">${t('Alle Fragen', 'All questions')}</a></p>
<h1>${t(...frage.titel)}</h1>
${zeilen.length === 0 && html`<p class="gross">${t('Dazu gibt es keine Zeile.', 'There is no row for this.')}</p>`}
${oben.length > 0 && html`<p class="gross">${oben.map((n) => `${spalte(n)}: ${zelle(n, zeilen[0][n])}`).join(', ')}</p>`}
${zeilen.length > 0 && html`<div class="rollen" tabindex="0" role="region" aria-label="${t('Antwort', 'Answer')}"><table>
<thead><tr>${namen.map((n) => html`<th${typeof zeilen[0][n] === 'number' && html` class="zahl"`}>${spalte(n)}</th>`)}${mitBalken && html`<th aria-hidden="true" class="bild"></th>`}</tr></thead>
<tbody>${zeilen.map((z) => html`<tr>${namen.map((n) => html`<td${typeof z[n] === 'number' && html` class="zahl"`}>${n === 'name' && z.customer_id ? html`<a href="/kunden/${encodeURIComponent(z.customer_id)}">${z.name}</a>` : zelle(n, z[n])}</td>`)}${mitBalken && html`<td class="bild">${balken((z[gemessen] ?? 0) / hoechste)}</td>`}</tr>`)}</tbody></table></div>`}
${anzahl > zeilen.length && html`<p>${t(`Hier stehen die ersten ${zeilen.length} von ${zahl(anzahl)} Zeilen.`, `These are the first ${zeilen.length} of ${zahl(anzahl)} rows.`)}</p>`}
<details class="abfrage"><summary>${t('Die Abfrage dahinter', 'The query behind it')}</summary><p class="neben">fragen/${frage.id}.sql</p><pre>${frage.sql}</pre></details>`;
}
