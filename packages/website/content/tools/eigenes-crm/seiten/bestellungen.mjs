/** Alle Bestellungen, nach Monat und Kunde gefiltert. */
import { html } from '../programm/html.mjs';

export const seite = { titel: ['Bestellungen', 'Orders'], platz: 2 };

export function zeige({ t, db, heute, url, teil, geld, zahl, kurz, wort, monat }) {
  if (teil) return null;
  const monate = db.prepare('SELECT DISTINCT substr(date, 1, 7) AS m FROM orders ORDER BY m DESC').all().map((z) => z.m);
  const kunde = url.searchParams.get('kunde') ?? '';
  const gewaehlt = url.searchParams.get('monat') ?? (kunde ? '' : (monate.find((m) => m < heute.slice(0, 7)) ?? monate[0] ?? ''));
  const zeilen = db
    .prepare(
      `SELECT o.*, c.name, k.name AS campaign FROM orders AS o
       JOIN customers AS c ON c.id = o.customer_id LEFT JOIN campaigns AS k ON k.id = o.campaign_id
       WHERE (:monat = '' OR substr(o.date, 1, 7) = :monat) AND (:kunde = '' OR o.customer_id = :kunde)
       ORDER BY o.date DESC, o.id DESC`,
    )
    .all({ monat: gewaehlt, kunde });
  const summe = zeilen.reduce((s, z) => s + z.net, 0);
  const name = kunde && (db.prepare('SELECT name FROM customers WHERE id = ?').get(kunde)?.name ?? kunde);
  return html`
<div class="titelzeile"><h1>${t('Bestellungen', 'Orders')}</h1>
<form class="filter" data-suche>
  <label for="monat">${t('Monat', 'Month')}</label>
  <select id="monat" name="monat"><option value=""${!gewaehlt && html` selected`}>${t('Alle Monate', 'All months')}</option>${monate.map((m) => html`<option value="${m}"${m === gewaehlt && html` selected`}>${monat(m)}</option>`)}</select>
  ${kunde && html`<input type="hidden" name="kunde" value="${kunde}">`}
  <button class="ohne-skript">${t('Zeigen', 'Show')}</button>
</form></div>
<div id="treffer">
<p class="gross">${gewaehlt ? monat(gewaehlt) : t('Alle Monate', 'All months')}${name && `, ${name}`}: ${t(zeilen.length === 1 ? '1 Bestellung' : `${zahl(zeilen.length)} Bestellungen`, zeilen.length === 1 ? '1 order' : `${zahl(zeilen.length)} orders`)}, ${geld(summe)}.${name && html` <a href="/bestellungen">${t('Alle Kunden zeigen', 'Show all customers')}</a>`}</p>
<table class="umbruch">
<thead><tr><th>${t('Datum', 'Date')}</th><th>${t('Kunde', 'Customer')}</th><th>${t('Warengruppe', 'Product group')}</th><th>${t('Kam über', 'Came by')}</th><th class="zahl">${t('Betrag', 'Amount')}</th></tr></thead>
<tbody>${zeilen.slice(0, 500).map((z) => html`<tr><td>${kurz(z.date)}</td><td class="haupt"><a href="/kunden/${encodeURIComponent(z.customer_id)}">${z.name}</a></td><td>${wort(z.product_group)}</td><td>${wort(z.channel === 'shop' ? 'online' : z.channel)}${z.campaign && html`<span class="neben">${t('nach einem Klick auf', 'after a click on')} ${z.campaign}</span>`}</td><td class="zahl">${geld(z.net)}</td></tr>`)}</tbody>
</table>
${zeilen.length > 500 && html`<p>${t('Hier stehen die ersten 500. Wähle einen Monat, um alle zu sehen.', 'These are the first 500. Choose a month to see them all.')}</p>`}
</div>`;
}
