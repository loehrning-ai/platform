/** Wen heute anrufen und warum. Die Regel steht in anrufen.sql. */
import { abfrage } from '../programm/daten.mjs';
import { html } from '../programm/html.mjs';
import { tageZwischen } from '../programm/sprache.mjs';

export const seite = { titel: ['Heute anrufen', 'Call today'], platz: 4 };
const RUHE = 7; // Tage, die ein Kunde nach einem Eintrag unter "Anrufe und Notizen" nicht auf der Liste steht

/** Je Kunde ein Eintrag mit allen Gründen. Auch für morgen.mjs und mcp.mjs: eine Regel, ein Ergebnis. */
export function anrufliste(db, heute) {
  const erledigt = db.prepare('SELECT customer_id, MAX(date) AS date FROM contacts GROUP BY customer_id').all();
  const zuletzt = new Map(erledigt.map((z) => [z.customer_id, z.date]));
  const kunden = new Map();
  for (const { customer_id, name, contact, owner, ...grund } of abfrage(db, 'anrufen', heute)) {
    if (zuletzt.has(customer_id) && tageZwischen(zuletzt.get(customer_id), heute) < RUHE) continue;
    if (!kunden.has(customer_id)) kunden.set(customer_id, { customer_id, name, contact, owner, gruende: [] });
    kunden.get(customer_id).gruende.push(grund);
  }
  return [...kunden.values()];
}

export function grund(g, { t, geld, zahl }) {
  if (g.reason === 'quiet') return t(`Letzte Bestellung vor ${g.days} Tagen, sonst kommt alle ${zahl(g.usual_gap)} Tage eine.`, `Last order ${g.days} days ago, usually there is one every ${zahl(g.usual_gap)} days.`);
  return t(`Seit ${g.days} Tagen kein Kontakt zum Angebot „${g.title}“ über ${geld(g.net)}.`, `No contact for ${g.days} days about the offer “${g.title}” for ${geld(g.net)}.`);
}

/** Ein Entwurf aus festen Sätzen. Namen, Summen und Tage kommen nur aus der Abfrage. */
function entwurf(kunde, { t, geld, datum, firma }) {
  const z = { ...kunde, ...(kunde.gruende.find((g) => g.reason === 'offer') ?? kunde.gruende[0]) };
  const gruss = t(`Mit freundlichen Grüßen\n${z.owner ?? ''}\n${firma ?? ''}`, `Kind regards\n${z.owner ?? ''}\n${firma ?? ''}`);
  const anrede = t(`Guten Tag${z.contact ? ` ${z.contact}` : ''},`, `Dear ${z.contact || 'customer'},`);
  if (z.reason === 'offer') {
    return {
      betreff: t(`Unser Angebot ${z.offer_id}: ${z.title}`, `Our offer ${z.offer_id}: ${z.title}`),
      text: `${anrede}\n\n${t(`am ${datum(z.last)} ging es zwischen uns zuletzt um unser Angebot „${z.title}“ über ${geld(z.net)} netto. Haben Sie noch Fragen dazu, oder soll ich etwas anpassen?\n\nEine kurze Antwort genügt, dann kümmere ich mich darum.`, `we were last in touch on ${datum(z.last)} about our offer “${z.title}” for ${geld(z.net)} net. Do you have any questions, or should I change anything?\n\nA short reply is enough and I will take care of it.`)}\n\n${gruss}`,
    };
  }
  return {
    betreff: t('Brauchen Sie Nachschub?', 'Do you need new stock?'),
    text: `${anrede}\n\n${t(`Ihre letzte Bestellung bei uns war am ${datum(z.last)}. Fehlt Ihnen gerade etwas, oder lief beim letzten Mal etwas nicht rund?\n\nSchreiben Sie mir gern, was Sie brauchen. Ich stelle es Ihnen zusammen.`, `your last order with us was on ${datum(z.last)}. Is there anything you are short of, or did something go wrong last time?\n\nJust write to me what you need and I will put it together for you.`)}\n\n${gruss}`,
  };
}

export function zeige(k) {
  const { t, db, heute, teil } = k;
  if (teil) return null;
  const liste = anrufliste(db, heute);
  const adressen = new Map(db.prepare('SELECT id, email, phone FROM customers').all().map((c) => [c.id, c]));
  const zeile = (z) => {
    const { email, phone } = adressen.get(z.customer_id);
    const mail = entwurf(z, k);
    const nr = z.customer_id;
    return html`<li data-name="anruf-${nr}">
  <div class="wer"><a class="name" href="/kunden/${encodeURIComponent(z.customer_id)}">${z.name}</a>
    <span>${z.contact}${phone && html`${z.contact && ', '}<a href="tel:${phone.replace(/[^\d+]/g, '')}">${phone}</a>`}</span></div>
  <div class="warum">${z.gruende.map((g) => html`<p>${grund(g, k)}</p>`)}</div>
  <details class="entwurf"><summary>${t('Mail-Entwurf', 'Draft email')}</summary>
    <form data-mail="${email}">
      <p class="hinweis">${t('Vorbereitet, noch nicht abgeschickt. Lies den Text und ändere ihn. Verschickt wird er erst in deinem Mailprogramm.', 'Prepared, not sent. Read it and change it. It is only sent from your own mail program.')}</p>
      <label for="betreff-${nr}">${t('Betreff', 'Subject')}</label><input id="betreff-${nr}" name="betreff" value="${mail.betreff}">
      <label for="text-${nr}">${t(`An ${email ?? 'eine Adresse, die noch fehlt'}`, `To ${email ?? 'an address that is still missing'}`)}</label><textarea id="text-${nr}" name="text" rows="11">${mail.text}</textarea>
      <a class="knopf ruhig" data-mailto href="mailto:${encodeURIComponent(email ?? '').replace('%40', '@')}?subject=${encodeURIComponent(mail.betreff)}&body=${encodeURIComponent(mail.text.replace(/\n/g, '\r\n'))}">${t('Im Mailprogramm öffnen', 'Open in mail program')}</a>
    </form>
  </details>
  <details class="erledigt"><summary>${t('Erledigt', 'Done')}</summary>
    <form method="post" action="/kunden/notieren">
      <input type="hidden" name="id" value="${z.customer_id}"><input type="hidden" name="weiter" value="anrufen">
      <label for="notiz-${nr}">${t('Was kam dabei heraus?', 'What was the result?')}</label><textarea id="notiz-${nr}" name="text" rows="2" required></textarea>
      <button class="knopf ruhig">${t(`Notieren und ${RUHE} Tage ausblenden`, `Save note and hide for ${RUHE} days`)}</button>
    </form>
  </details>
</li>`;
  };
  return html`
<h1>${t('Heute anrufen', 'Call today')}</h1>
<p class="gross">${liste.length === 0 ? t('Heute muss niemand angerufen werden.', 'Nobody needs a call today.') : liste.length === 1 ? t('Heute ist es ein Anruf.', 'There is one call today.') : t(`Heute sind es ${liste.length} Anrufe, die wichtigsten zuerst.`, `There are ${liste.length} calls today, the most important first.`)}</p>
${liste.length > 0 && html`<ul class="liste anrufe">${liste.map(zeile)}</ul>`}
<p class="fussnote">${t('Auf die Liste kommt, wer anderthalbmal so lange nicht bestellt hat wie sonst, und jedes Angebot, bei dem seit zehn Tagen nichts passiert ist.', 'The list has everyone whose last order is one and a half times as long ago as usual, and every offer nobody has touched for ten days.')}</p>`;
}
