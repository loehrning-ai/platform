/** Was die App noch lernen kann. Jede .md-Datei in wuensche/ ist ein Wunsch, deutsch und nach --- englisch. */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ORDNER } from '../programm/daten.mjs';
import { html } from '../programm/html.mjs';

export const seite = { titel: ['Wünsche', 'Wishes'], platz: 91 };

/** Liest die wenigen Formen, die in den Dateien vorkommen: Überschrift, Zitat, Liste, Absatz, Link, Code. */
function zeilen(text) {
  const inline = (s) => s.split(/(\[[^\]]+\]\(https:\/\/[^)\s]+\)|`[^`]+`)/).map((stueck) => {
    const link = /^\[([^\]]+)\]\((.+)\)$/.exec(stueck);
    if (link) return html`<a href="${link[2]}" target="_blank" rel="noreferrer">${link[1]}</a>`;
    return stueck.startsWith('`') ? html`<code>${stueck.slice(1, -1)}</code>` : stueck;
  });
  return text.split('\n').filter((z) => z.trim()).map((z) => {
    if (z.startsWith('## ')) return html`<h3>${z.slice(3)}</h3>`;
    return z.startsWith('- ') ? html`<p class="punkt">${inline(z.slice(2))}</p>` : html`<p>${inline(z)}</p>`;
  });
}

export function zeige({ t, teil }) {
  if (teil) return null;
  const ordner = join(ORDNER, 'wuensche');
  const alle = readdirSync(ordner).filter((n) => /^\d\d-.*\.md$/.test(n)).sort().map((name) => {
    const [de, en = de] = readFileSync(join(ordner, name), 'utf8').replace(/\r/g, '').split(/^---$/m);
    const text = t(de, en);
    return { name, titel: /^# (.+)$/m.exec(text)?.[1] ?? name, satz: /^> (.+)$/m.exec(text)?.[1] ?? '', rest: text.replace(/^(#|>) .+$/gm, '') };
  });
  return html`
<h1>${t('Wünsche', 'Wishes')}</h1>
<p class="gross">${t('Such dir einen Satz aus, öffne diesen Ordner in Claude Code und füg ihn dort ein.', 'Choose a sentence, open this folder in Claude Code and paste it there.')}</p>
<ul class="liste wuensche">${alle.map((w, i) => html`<li>
  <h2>${w.titel}</h2>
  <blockquote id="wunsch-${i}">${w.satz}</blockquote>
  <button class="knopf ruhig nur-mit-skript" type="button" data-kopiere="wunsch-${i}">${t('Satz kopieren', 'Copy sentence')}</button>
  <details><summary>${t('Mehr dazu', 'More')}</summary>${zeilen(w.rest)}<p class="neben">wuensche/${w.name}</p></details>
</li>`)}</ul>
<p class="fussnote">${t('Eigene Wünsche gehen genauso: ein Satz, was die App können soll. Claude macht vorher eine Sicherung, ändert die App und zeigt dir das Ergebnis.', 'Your own wishes work the same way: one sentence saying what the app should do. Claude makes a backup first, changes the app and shows you the result.')}</p>`;
}
