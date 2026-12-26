/** Die Kundenliste und das Blatt eines Kunden. */
import { Hinweis, liesDatum } from '../programm/csv.mjs';
import { abfrage, naechsteNummer } from '../programm/daten.mjs';
import { html, rhythmus, saeulen } from '../programm/html.mjs';
import { tageZwischen } from '../programm/sprache.mjs';

export const seite = { titel: ['Kunden', 'Customers'], platz: 1 };

const FELDER = [
  ['name', 'Name', 'Name'],
  ['city', 'Ort', 'Town'],
  ['kind', 'Art', 'Type'],
  ['contact', 'Ansprechperson', 'Contact'],
  ['phone', 'Telefon', 'Phone'],
  ['email', 'E-Mail', 'Email'],
  ['owner', 'Betreut von', 'Looked after by'],
  ['since', 'Kunde seit', 'Customer since'],
];
const ARTEN = ['shop', 'workshop', 'online', 'club'];
const einfach = (text) => String(text ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Dieselbe Regel wie in anrufen.sql: ab vier Bestellungen und nach dem Anderthalbfachen des üblichen Abstands. */
const istStill = (z) => z.orders >= 4 && z.days_since > 1.5 * z.usual_gap;

/** Zwölf Kalendermonate bis heute, der älteste zuerst. */
function monate(heute) {
  const [jahr, monat] = heute.split('-').map(Number);
  return Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(jahr, monat - 12 + i, 1)).toISOString().slice(0, 7));
}

function letzteBestellung(z, { t, zahl }) {
  if (z.last_order === null) return t('Keine Bestellung in zwölf Monaten', 'No order in twelve months');
  const vor = z.days_since === 0 ? t('Heute bestellt', 'Ordered today') : z.days_since === 1 ? t('Gestern bestellt', 'Ordered yesterday') : t(`Vor ${z.days_since} Tagen bestellt`, `Ordered ${z.days_since} days ago`);
  return istStill(z) ? t(`${vor}, sonst alle ${zahl(z.usual_gap)}`, `${vor}, usually every ${zahl(z.usual_gap)}`) : vor;
}

export function zeige(k) {
  if (k.teil === 'neu') return formular(k, { owner: '' }, []);
  if (k.teil) return blatt(k);
  const { t, db, heute, url, geld, zahl, wort } = k;
  const suche = url.searchParams.get('suche') ?? '';
  const sortierung = url.searchParams.get('nach') ?? 'name';
  const reihe = { umsatz: (a, b) => b.net - a.net, still: (a, b) => (b.days_since ?? 9999) - (a.days_since ?? 9999), name: (a, b) => a.name.localeCompare(b.name, 'de') };
  const alle = abfrage(db, 'kunden', heute);
  const zeilen = alle
    .filter((z) => einfach([z.id, z.name, z.city, z.contact, z.email, z.owner, wort(z.kind)].join(' ')).includes(einfach(suche).trim()))
    .sort(reihe[sortierung] ?? reihe.name);
  const jeMonat = new Map(abfrage(db, 'kunde-monate', heute).map((m) => [`${m.customer_id} ${m.month}`, m.net]));
  const zwoelf = monate(heute);
  const nach = (wert, text) => html`<a href="?${new URLSearchParams({ suche, nach: wert })}"${sortierung === wert && html` aria-current="true"`}>${text}</a>`;
  return html`
<div class="titelzeile">
  <h1>${t('Kunden', 'Customers')}</h1>
  <a class="knopf" href="/kunden/neu">${t('Neuer Kunde', 'New customer')}</a>
</div>
<form class="suche" role="search" data-suche>
  <label for="suche">${t('Name, Ort oder Person', 'Name, town or person')}</label>
  <input id="suche" name="suche" type="search" value="${suche}" autocomplete="off">
  <input type="hidden" name="nach" value="${sortierung}">
  <button class="ohne-skript">${t('Suchen', 'Search')}</button>
</form>
<div id="treffer">
<p class="sortierung"><span>${zeilen.length === alle.length ? t(`${alle.length} Kunden`, `${alle.length} customers`) : t(`${zeilen.length} von ${alle.length} Kunden`, `${zeilen.length} of ${alle.length} customers`)}</span> ${t('Sortiert nach', 'Sorted by')} ${nach('name', t('Name', 'name'))} ${nach('umsatz', t('Umsatz', 'revenue'))} ${nach('still', t('letzter Bestellung', 'last order'))}</p>
${zeilen.length === 0 && html`<p class="gross">${alle.length ? t('Kein Kunde passt dazu.', 'No customer matches.') : html`${t('Hier steht noch niemand.', 'There is nobody here yet.')} <a href="/eigene-daten">${t('Kundenliste einlesen', 'Import your customer list')}</a>`}</p>`}
<ul class="liste kunden">
${zeilen.slice(0, 300).map((z) => html`<li data-name="kunde-${z.id}">
  <div><a class="name" href="/kunden/${encodeURIComponent(z.id)}">${z.name}</a><span class="neben">${[z.city, wort(z.kind)].filter(Boolean).join(', ')}</span></div>
  <span class="${istStill(z) ? 'achtung' : ''}">${letzteBestellung(z, k)}</span>
  ${saeulen(zwoelf.map((m) => jeMonat.get(`${z.id} ${m}`) ?? 0))}
  <span class="betrag">${geld(Math.round(z.net))}<span class="neben">${t(z.orders === 1 ? '1 Bestellung' : `${zahl(z.orders)} Bestellungen`, z.orders === 1 ? '1 order' : `${zahl(z.orders)} orders`)}</span></span>
</li>`)}
</ul>
${zeilen.length > 300 && html`<p>${t('Hier stehen die ersten 300. Die Suche findet alle.', 'These are the first 300. The search finds them all.')}</p>`}
<p class="fussnote">${t('Die Säulen zeigen den Umsatz der letzten zwölf Monate, die Summe daneben ebenso.', 'The bars show the revenue of the last twelve months, and so does the total beside them.')}</p>
</div>`;
}

function blatt(k) {
  const { t, db, heute, teil, geld, kurz, datum, seitTagen, zahl, wort, monatKurz, url } = k;
  const kunde = db.prepare('SELECT * FROM customers WHERE id = ?').get(teil);
  if (!kunde) return null;
  if (url.searchParams.has('bearbeiten')) return formular(k, kunde);
  const zahlen = abfrage(db, 'kunden', heute).find((z) => z.id === teil);
  const zwoelf = monate(heute);
  const bestellungen = db.prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY date DESC, id DESC').all(teil);
  const anfang = `${zwoelf[0]}-01`;
  const ort = (tag) => tageZwischen(anfang, tag) / tageZwischen(anfang, heute);
  const striche = bestellungen.filter((b) => b.date >= anfang && b.date <= heute).reverse().map((b) => ({ ort: ort(b.date), wert: b.net, text: `${datum(b.date)}: ${geld(b.net)}, ${wort(b.product_group)}` }));
  const still = istStill(zahlen);
  const angebote = db.prepare('SELECT * FROM offers WHERE customer_id = ? ORDER BY created DESC').all(teil);
  const kontakte = db.prepare('SELECT * FROM contacts WHERE customer_id = ? ORDER BY date DESC, id DESC LIMIT 20').all(teil);
  return html`
<div class="titelzeile">
  <h1 data-name="kunde-${kunde.id}">${kunde.name}</h1>
  <a class="knopf ruhig" href="?bearbeiten">${t('Ändern', 'Edit')}</a>
</div>
<p class="gross">${zahlen.last_order === null ? t('In den letzten zwölf Monaten gab es keine Bestellung.', 'There was no order in the last twelve months.') : html`<strong${still && html` class="achtung"`}>${t(`Letzte Bestellung ${seitTagen(zahlen.last_order, heute)}.`, `Last order ${seitTagen(zahlen.last_order, heute)}.`)}</strong>${zahlen.usual_gap && html` ${t(`Sonst kommt alle ${zahl(zahlen.usual_gap)} Tage eine.`, `Usually there is one every ${zahl(zahlen.usual_gap)} days.`)}`}`}</p>
<div class="spalten">
<section>
  <figure class="jahr">
    ${rhythmus(striche, zwoelf.map((m) => ({ ort: ort(`${m}-01`), text: monatKurz(m) })), still && { text: t(`${zahlen.days_since} Tage`, `${zahlen.days_since} days`) })}
    <figcaption>${t(`Jeder Strich ist eine Bestellung. ${zahl(zahlen.orders)} in zwölf Monaten, zusammen ${geld(Math.round(zahlen.net))}.`, `Every line is an order. ${zahl(zahlen.orders)} in twelve months, worth ${geld(Math.round(zahlen.net))}.`)}</figcaption>
  </figure>
  <h2>${t('Letzte Bestellungen', 'Latest orders')}</h2>
  ${bestellungen.length === 0 && html`<p>${t('Noch keine.', 'None yet.')}</p>`}
  <table class="ohne-kopf"><tbody>${bestellungen.slice(0, 10).map((b) => html`<tr><td>${kurz(b.date)}</td><td>${wort(b.product_group)}</td><td class="nebenbei">${b.id}</td><td class="zahl">${geld(b.net)}</td></tr>`)}</tbody></table>
  ${bestellungen.length > 10 && html`<p class="mehr"><a href="/bestellungen?kunde=${encodeURIComponent(kunde.id)}">${t(`Alle ${zahl(bestellungen.length)} Bestellungen`, `All ${zahl(bestellungen.length)} orders`)}</a></p>`}
</section>
<section>
  <dl>${FELDER.slice(1).concat([['note', 'Notiz', 'Note']]).map(([feld, de, en]) => kunde[feld] && html`<div><dt>${t(de, en)}</dt><dd>${
    feld === 'email' ? html`<a href="mailto:${kunde.email}">${kunde.email}</a>` : feld === 'phone' ? html`<a href="tel:${kunde.phone.replace(/[^\d+]/g, '')}">${kunde.phone}</a>` : feld === 'since' ? datum(kunde.since) : wort(kunde[feld])
  }</dd></div>`)}<div><dt>${t('Kundennummer', 'Customer no.')}</dt><dd>${kunde.id}</dd></div></dl>
  <h2>${t('Angebote', 'Offers')}</h2>
  ${angebote.length === 0 && html`<p>${t('Noch keine.', 'None yet.')}</p>`}
  <table class="ohne-kopf"><tbody>${angebote.map((a) => html`<tr><td>${a.title}<span class="neben">${wort(a.stage)}, ${kurz(a.touched)}</span></td><td class="zahl">${geld(a.net)}</td></tr>`)}</tbody></table>
  <h2>${t('Anrufe und Notizen', 'Calls and notes')}</h2>
  <form method="post" action="/kunden/notieren" class="notiz">
    <input type="hidden" name="id" value="${kunde.id}">
    <label for="text">${t('Was wurde besprochen?', 'What was discussed?')}</label>
    <textarea id="text" name="text" rows="2" required></textarea>
    <button class="knopf ruhig">${t('Notieren', 'Save note')}</button>
  </form>
  ${kontakte.map((n) => html`<p class="eintrag"><span class="neben">${datum(n.date)}</span>${n.text}</p>`)}
</section>
</div>`;
}

function formular({ t, wort }, kunde) {
  const zurueck = kunde.id ? `/kunden/${encodeURIComponent(kunde.id)}` : '/kunden';
  return html`
<h1>${kunde.id ? t(`${kunde.name} ändern`, `Edit ${kunde.name}`) : t('Neuer Kunde', 'New customer')}</h1>
<form method="post" action="/kunden/speichern" class="felder">
  ${kunde.id && html`<input type="hidden" name="id" value="${kunde.id}">`}
  ${FELDER.map(([feld, de, en]) => html`<div><label for="${feld}">${t(de, en)}</label>
    <input id="${feld}" name="${feld}" value="${feld === 'kind' ? wort(kunde.kind) : kunde[feld]}"${feld === 'name' && html` required`}${feld === 'kind' && html` list="arten"`} type="${{ email: 'email', phone: 'tel', since: 'date' }[feld] ?? 'text'}"></div>`)}
  <datalist id="arten">${ARTEN.map((a) => html`<option>${wort(a)}</option>`)}</datalist>
  <div class="breit"><label for="note">${t('Notiz', 'Note')}</label><textarea id="note" name="note" rows="3">${kunde.note}</textarea></div>
  <p class="breit"><button class="knopf">${t('Speichern', 'Save')}</button> <a href="${zurueck}">${t('Abbrechen', 'Cancel')}</a></p>
</form>`;
}

export const aktionen = {
  speichern({ db, form, wort }) {
    const felder = [...FELDER.map(([feld]) => feld), 'note'];
    const wert = (feld) => {
      const text = (form[feld] ?? '').trim();
      if (feld === 'kind') return ARTEN.find((a) => wort(a) === text) ?? (text || null);
      return feld === 'since' ? liesDatum(text) : text || null;
    };
    if (!wert('name')) throw new Hinweis('Ein Kunde braucht einen Namen.', 'A customer needs a name.');
    const id = form.id || naechsteNummer(db, 'customers', 'K-1000');
    if (form.id) db.prepare(`UPDATE customers SET ${felder.map((f) => `${f} = ?`).join(', ')} WHERE id = ?`).run(...felder.map(wert), id);
    else db.prepare(`INSERT INTO customers (id, ${felder.join(', ')}) VALUES (?${', ?'.repeat(felder.length)})`).run(id, ...felder.map(wert));
    return `/kunden/${encodeURIComponent(id)}`;
  },
  notieren({ db, form, heute }) {
    if (!db.prepare('SELECT 1 FROM customers WHERE id = ?').get(form.id ?? '')) throw new Hinweis('Diesen Kunden gibt es nicht mehr.', 'This customer no longer exists.');
    if (form.text?.trim()) db.prepare('INSERT INTO contacts (customer_id, date, text) VALUES (?, ?, ?)').run(form.id, heute, form.text.trim());
    return form.weiter === 'anrufen' ? '/anrufen' : `/kunden/${encodeURIComponent(form.id)}`;
  },
};
