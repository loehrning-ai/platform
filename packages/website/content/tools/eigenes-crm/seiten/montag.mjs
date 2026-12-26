/** Eine Seite für Montag: was sich in der letzten Woche geändert hat. */
import { abfrage } from '../programm/daten.mjs';
import { html, saeulen } from '../programm/html.mjs';

export const seite = { titel: ['Montag', 'Monday'], platz: 6 };

/** Die Sätze der Seite, auch für mcp.mjs und für den Wunsch "Montagsseite nach Notion". */
export function bericht(db, heute, k) {
  const { t, geld, zahl, wort, monat } = k;
  const wochen = abfrage(db, 'montag', heute);
  const letzte = new Date(Date.parse(heute));
  letzte.setUTCDate(letzte.getUTCDate() - ((letzte.getUTCDay() + 6) % 7) - 7);
  const montag = letzte.toISOString().slice(0, 10);
  const sonntag = new Date(letzte.getTime() + 6 * 86_400_000).toISOString().slice(0, 10);
  const woche = wochen.find((w) => w.monday === montag) ?? { orders: 0, net: 0 };
  const davor = wochen.filter((w) => w.monday < montag).slice(-8);
  const schnitt = davor.reduce((s, w) => s + w.net, 0) / 8;
  const abstand = schnitt ? Math.round((woche.net / schnitt - 1) * 100) : null;
  const richtung = abstand === null ? '' : abstand === 0 ? t(' Das ist so viel wie sonst.', ' That is the same as usual.') : t(` Das sind ${zahl(Math.abs(abstand))} % ${abstand > 0 ? 'mehr' : 'weniger'} als im Schnitt der acht Wochen davor.`, ` That is ${zahl(Math.abs(abstand))}% ${abstand > 0 ? 'more' : 'less'} than the average of the eight weeks before.`);
  const abschnitte = [];
  const neu = (titel, saetze) => saetze.length && abschnitte.push({ titel, saetze });

  const gruppen = abfrage(db, 'montag-warengruppen', heute).filter((g) => Math.abs(g.net - g.usual_net) >= 100);
  const auffaellig = [gruppen[0], gruppen.length > 1 && gruppen.at(-1)].filter(Boolean);
  neu(t('Waren', 'Products'), auffaellig.map((g) => t(`${wort(g.product_group)}: ${geld(g.net)}, sonst im Schnitt ${geld(Math.round(g.usual_net))}.`, `${wort(g.product_group)}: ${geld(g.net)}, usually ${geld(Math.round(g.usual_net))} on average.`)));
  neu(t('Größte Bestellungen', 'Largest orders'), abfrage(db, 'montag-bestellungen', heute).slice(0, 3).map((b) => t(`${b.name}: ${geld(b.net)}, ${wort(b.product_group)}.`, `${b.name}: ${geld(b.net)}, ${wort(b.product_group)}.`)));
  neu(t('Neu auf der Anrufliste', 'New on the call list'), abfrage(db, 'montag-stille-kunden', heute).filter((z) => z.is_new).map((z) => t(`${z.name} hat seit ${z.days} Tagen nicht bestellt, sonst alle ${zahl(z.usual_gap)}.`, `${z.name} has not ordered for ${z.days} days, usually every ${zahl(z.usual_gap)}.`)));
  const angebote = abfrage(db, 'montag-angebote', heute);
  neu(t('Entschiedene Angebote', 'Offers decided'), angebote.filter((a) => a.state !== 'waiting').map((a) => `${wort(a.state)}: ${a.title}, ${a.name}, ${geld(a.net)}.`));
  const wartend = angebote.filter((a) => a.state === 'waiting');
  neu(t('Angebote ohne Antwort', 'Offers without an answer'), wartend.length ? [t(`${wartend.length} warten seit zehn Tagen oder länger, zusammen ${geld(wartend.reduce((s, a) => s + a.net, 0))}. Am längsten: ${wartend[0].name}, seit ${wartend[0].days} Tagen.`, `${wartend.length} have been waiting for ten days or more, worth ${geld(wartend.reduce((s, a) => s + a.net, 0))}. The longest: ${wartend[0].name}, for ${wartend[0].days} days.`)] : []);
  neu(t('Werbung im letzten vollen Monat', 'Ads in the last full month'), abfrage(db, 'montag-werbung', heute).map((w) => t(`${wort(w.platform)}, ${monat(w.month)}: ${geld(w.cost)} Kosten, ${w.claimed_orders} Bestellungen gemeldet, ${w.booked_orders} gebucht.`, `${wort(w.platform)}, ${monat(w.month)}: ${geld(w.cost)} spent, ${w.claimed_orders} orders claimed, ${w.booked_orders} booked.`)));
  return {
    titel: t(`Woche vom ${k.tag(montag)} bis ${k.datum(sonntag)}`, `Week from ${k.tag(montag)} to ${k.datum(sonntag)}`),
    anfang: t(`${zahl(woche.orders)} Bestellungen, ${geld(woche.net)}.`, `${zahl(woche.orders)} orders, ${geld(woche.net)}.`) + richtung,
    abschnitte,
    wochen: Array.from({ length: 13 }, (_, i) => new Date(letzte.getTime() - (12 - i) * 7 * 86_400_000).toISOString().slice(0, 10)).map((tag) => wochen.find((w) => w.monday === tag) ?? { monday: tag, net: 0 }),
  };
}

export const alsText = ({ titel, anfang, abschnitte }) => [titel, '', anfang, ...abschnitte.flatMap((a) => ['', a.titel, ...a.saetze.map((s) => `- ${s}`)])].join('\n');

export function zeige(k) {
  const { t, db, heute, teil, datum } = k;
  if (teil) return null;
  const b = bericht(db, heute, k);
  return html`
<div class="titelzeile"><h1>${b.titel}</h1><button class="knopf ruhig nur-mit-skript" type="button" data-kopiere="wochentext">${t('Als Text kopieren', 'Copy as text')}</button></div>
<p class="gross">${b.anfang}</p>
${b.wochen.some((w) => w.net) && html`<figure class="wochen">${saeulen(b.wochen.map((w) => w.net), 'hoch')}
<figcaption>${t(`Umsatz je Woche seit dem ${datum(b.wochen[0].monday)}. Blau ist die Woche, um die es hier geht.`, `Revenue per week since ${datum(b.wochen[0].monday)}. Blue is the week this page is about.`)}</figcaption></figure>`}
<div class="bericht">${b.abschnitte.map((a) => html`<section><h2>${a.titel}</h2><ul>${a.saetze.map((s) => html`<li>${s}</li>`)}</ul></section>`)}</div>
<pre id="wochentext" hidden>${alsText(b)}</pre>`;
}
