/** Was die Werbung meldet und was davon in den Büchern steht. Die Rechnung steht in werbung.sql. */
import { abfrage } from '../programm/daten.mjs';
import { html, kaestchen } from '../programm/html.mjs';

export const seite = { titel: ['Werbung', 'Ads'], platz: 5 };

export function zeige({ t, db, heute, teil, geld, kurz, zahl, wort }) {
  if (teil) return null;
  const zeilen = abfrage(db, 'werbung', heute);
  if (zeilen.length === 0) {
    return html`<h1>${t('Werbung', 'Ads')}</h1>
<p class="gross">${t('Für die letzten drei Monate gibt es noch keine Kosten aus Google Ads oder Meta.', 'There are no costs from Google Ads or Meta for the last three months yet.')}</p>
<p>${t('Unter', 'Under')} <a href="/wuensche">${t('Wünsche', 'Wishes')}</a> ${t('steht, wie Claude sie einliest.', 'you can read how Claude imports them.')}</p>`;
  }
  const kampagne = new Map(zeilen.map((z) => [z.campaign_id, z.name]));
  const gebucht = abfrage(db, 'werbung-bestellungen', heute);
  const summe = (feld) => zeilen.reduce((s, z) => s + z[feld], 0);
  const hoechste = Math.max(...zeilen.map((z) => Math.max(z.claimed_orders, z.booked_orders)));
  return html`
<h1>${t('Werbung', 'Ads')}</h1>
<p class="gross">${t(`Für die letzten drei Monate melden Google Ads und Meta ${zahl(summe('claimed_orders'))} Bestellungen. In den Büchern stehen ${zahl(summe('booked_orders'))}, ${summe('known_orders') === summe('booked_orders') ? 'alle' : `davon ${zahl(summe('known_orders'))}`} von Kunden, die ihr schon hattet.`, `For the last three months, Google Ads and Meta claim ${zahl(summe('claimed_orders'))} orders. The books show ${zahl(summe('booked_orders'))}, ${summe('known_orders') === summe('booked_orders') ? 'all' : `${zahl(summe('known_orders'))} of them`} from customers you already had.`)}</p>
<table class="umbruch werbung">
<thead><tr><th>${t('Kampagne', 'Campaign')}</th><th>${t('Bestellungen in den Büchern', 'Orders in the books')}</th><th class="zahl">${t('Kosten', 'Cost')}</th><th class="zahl">${t('Umsatz gebucht', 'Revenue booked')}</th><th class="zahl">${t('Kosten je Bestellung', 'Cost per order')}</th></tr></thead>
<tbody>${zeilen.map((z) => html`<tr>
  <td class="haupt"><strong class="name">${z.name}</strong><span class="neben">${wort(z.platform)}</span></td>
  <td class="vergleich">${kaestchen(z.booked_orders, z.claimed_orders, hoechste, z.platform)}<strong>${t(`${zahl(z.booked_orders)} von ${zahl(z.claimed_orders)}`, `${zahl(z.booked_orders)} of ${zahl(z.claimed_orders)}`)}</strong></td>
  <td class="zahl" data-kopf="${t('Kosten', 'Cost')}">${geld(z.cost)}</td>
  <td class="zahl" data-kopf="${t('Umsatz gebucht', 'Revenue booked')}">${geld(z.booked_net)}</td>
  <td class="zahl${z.booked_net < z.cost ? ' achtung' : ''}" data-kopf="${t('Kosten je Bestellung', 'Cost per order')}">${z.booked_orders ? geld(Math.round(z.cost / z.booked_orders)) : t('keine Bestellung', 'no order')}</td>
</tr>`)}</tbody>
<tfoot><tr><td>${t('Zusammen', 'Together')}</td><td>${t(`${zahl(summe('booked_orders'))} von ${zahl(summe('claimed_orders'))} gemeldeten`, `${zahl(summe('booked_orders'))} of ${zahl(summe('claimed_orders'))} claimed`)}</td><td class="zahl" data-kopf="${t('Kosten', 'Cost')}">${geld(summe('cost'))}</td><td class="zahl" data-kopf="${t('Umsatz gebucht', 'Revenue booked')}">${geld(summe('booked_net'))}</td><td class="zahl"></td></tr></tfoot>
</table>
<p class="fussnote">${t('Jedes Kästchen ist eine gemeldete Bestellung. Gefüllt heißt: Sie steht in den Büchern, und der Kunde hat in den 30 Tagen davor auf die Anzeige geklickt. Google Ads und Meta zählen nach eigenen Regeln, deshalb können beide dieselbe Bestellung melden.', 'Every box is a claimed order. Filled means that it is in the books and the customer clicked the ad in the 30 days before. Google Ads and Meta count by their own rules, so both can claim the same order.')}${zeilen.some((z) => z.booked_net < z.cost) && t(' Rot heißt, dass die Kampagne mehr gekostet hat, als sie gebracht hat.', ' Red means that the campaign cost more than it brought in.')}</p>
<details class="abfrage"><summary>${t('Die gebuchten Bestellungen', 'The booked orders')}</summary><table class="ohne-kopf"><tbody>${gebucht.map((b) => html`<tr><td>${kurz(b.date)}</td><td><a href="/kunden/${encodeURIComponent(b.customer_id)}">${b.name}</a></td><td>${kampagne.get(b.campaign_id)}</td><td class="zahl">${geld(b.net)}</td></tr>`)}</tbody></table></details>`;
}
