/** Angebote in Spalten. Ziehen, Pfeiltasten und die Knöpfe unter "Verschieben" tun dasselbe. */
import { Hinweis, liesZahl } from '../programm/csv.mjs';
import { abfrage, naechsteNummer } from '../programm/daten.mjs';
import { html } from '../programm/html.mjs';

export const seite = { titel: ['Angebote', 'Offers'], platz: 3 };
const STAENDE = ['draft', 'sent', 'followed', 'won', 'lost'];

export function zeige(k) {
  const { t, db, heute, teil, geld, wort, seitTagen } = k;
  if (teil === 'neu') return formular(k);
  if (teil) return null;
  const angebote = abfrage(db, 'angebote', heute);
  const offen = angebote.filter((a) => ['draft', 'sent', 'followed'].includes(a.stage));
  const karte = (a) => {
    const wartet = ['sent', 'followed'].includes(a.stage) && a.days >= 10;
    return html`<li class="karte" id="angebot-${a.id}" data-name="angebot-${a.id}" data-id="${a.id}" data-stand="${a.stage}" draggable="true" tabindex="0" aria-describedby="tastenhilfe">
  <a class="name" draggable="false" href="/kunden/${encodeURIComponent(a.customer_id)}">${a.name}</a>
  <p>${a.title}</p>
  <div class="fuss"><strong>${geld(a.net)}</strong> <span class="${wartet ? 'achtung' : 'neben'}">${wartet ? t(`wartet ${a.days} Tage`, `waiting ${a.days} days`) : seitTagen(a.touched, heute)}</span>
  <details name="verschieben"><summary>${t('Verschieben', 'Move')}</summary>
    <form method="post" action="/angebote/verschieben"><input type="hidden" name="id" value="${a.id}">
    ${STAENDE.filter((s) => s !== a.stage).map((s) => html`<button name="stage" value="${s}">${wort(s)}</button>`)}</form>
  </details></div>
</li>`;
  };
  const spalte = (stand) => {
    const hier = angebote.filter((a) => a.stage === stand);
    return html`<section class="stand ${stand}" data-stand="${stand}" aria-labelledby="stand-${stand}">
  <h2 id="stand-${stand}">${wort(stand)}</h2>
  <p class="summe"><strong>${geld(hier.reduce((s, a) => s + a.net, 0))}</strong><span>${hier.length === 1 ? t('1 Angebot', '1 offer') : t(`${hier.length} Angebote`, `${hier.length} offers`)}</span></p>
  <ul>${hier.map(karte)}</ul>
</section>`;
  };
  return html`
<div class="titelzeile"><h1>${t('Angebote', 'Offers')}</h1><a class="knopf" href="/angebote/neu">${t('Neues Angebot', 'New offer')}</a></div>
<div id="treffer">
<p class="gross">${offen.length === 1 ? t('Ein Angebot ist offen', 'One offer is open') : t(`${offen.length} Angebote sind offen`, `${offen.length} offers are open`)}, ${offen.length === 1 ? '' : t('zusammen ', 'worth ')}${geld(offen.reduce((s, a) => s + a.net, 0))}.</p>
<div class="brett">${STAENDE.map(spalte)}</div>
</div>
<p class="fussnote" id="tastenhilfe">${t('Zieh ein Angebot in eine andere Spalte. Mit der Tastatur: Angebot auswählen, dann Pfeil links oder rechts. Rot heißt, dass seit zehn Tagen niemand geschrieben oder angerufen hat.', 'Drag an offer to another column. With the keyboard, select an offer and press the left or right arrow. Red means that nobody has written or called for ten days.')}</p>`;
}

function formular({ t, db, url }) {
  const kunden = db.prepare('SELECT id, name FROM customers ORDER BY name').all();
  return html`
<h1>${t('Neues Angebot', 'New offer')}</h1>
<form method="post" action="/angebote/anlegen" class="felder">
  <div><label for="customer_id">${t('Kunde', 'Customer')}</label><select id="customer_id" name="customer_id" required><option value="">${t('Bitte wählen', 'Please choose')}</option>${kunden.map((c) => html`<option value="${c.id}"${c.id === url.searchParams.get('kunde') && html` selected`}>${c.name}</option>`)}</select></div>
  <div><label for="net">${t('Betrag in Euro, netto', 'Amount in euros, net')}</label><input id="net" name="net" inputmode="decimal" required></div>
  <div class="breit"><label for="title">${t('Worum geht es?', 'What is it about?')}</label><input id="title" name="title" required></div>
  <p class="breit"><button class="knopf">${t('Als Entwurf anlegen', 'Save as draft')}</button> <a href="/angebote">${t('Abbrechen', 'Cancel')}</a></p>
</form>`;
}

export const aktionen = {
  verschieben({ db, form, heute }) {
    if (!STAENDE.includes(form.stage)) throw new Hinweis('Diese Spalte gibt es nicht.', 'There is no such column.');
    db.prepare('UPDATE offers SET stage = ?, touched = ? WHERE id = ? AND stage <> ?').run(form.stage, heute, form.id, form.stage);
    return '/angebote';
  },
  anlegen({ db, form, heute }) {
    const net = liesZahl(form.net ?? '');
    const kunde = db.prepare('SELECT id FROM customers WHERE id = ?').get(form.customer_id ?? '');
    if (net === null || !kunde || !form.title?.trim()) throw new Hinweis('Bitte Kunde, Betrag und Titel angeben.', 'Please enter customer, amount and title.');
    const id = naechsteNummer(db, 'offers', `${heute.slice(2, 4)}-0000`);
    db.prepare("INSERT INTO offers VALUES (?, ?, ?, ?, 'draft', ?, ?)").run(id, kunde.id, form.title.trim(), net, heute, heute);
    return '/angebote';
  },
};
