/** Prüft eine Liste aus einer CSV-Datei und schreibt sie erst nach einem Ja in die Datenbank. */
import { liesDatum, liesZahl } from './csv.mjs';
import { inEinemSchritt, naechsteNummer } from './daten.mjs';
import { alsSchluessel } from './sprache.mjs';

const text = (wert) => wert || null;
const wort = (...erlaubt) => (wert) => (wert ? alsSchluessel(wert, erlaubt) ?? wert : null);

/** Je Feld: Name in der Datenbank, Beschriftung, Überschriften, an denen die App es erkennt, Umwandlung. Ein * heißt Pflicht. */
export const LISTEN = {
  kunden: {
    titel: ['Kunden', 'Customers'],
    felder: [
      ['name*', 'Name', 'Name', 'name firma kunde firmenname kundenname company customer', text],
      ['id', 'Kundennummer', 'Customer number', 'kundennummer kundennr kdnr nummer nr id customernumber customerno customerid', text],
      ['city', 'Ort', 'Town', 'ort plzort stadt city town', text],
      ['kind', 'Art', 'Type', 'art typ kundenart branche kind type', wort('shop', 'workshop', 'online', 'club')],
      ['contact', 'Ansprechperson', 'Contact', 'ansprechpartner ansprechperson kontaktperson kontakt contact', text],
      ['phone', 'Telefon', 'Phone', 'telefonnummer telefon tel mobil phone', text],
      ['email', 'E-Mail', 'Email', 'email emailadresse mail', text],
      ['owner', 'Betreut von', 'Looked after by', 'betreutvon betreuer vertreter zustandig owner', text],
      ['since', 'Kunde seit', 'Customer since', 'kundeseit seit since customersince angelegt', liesDatum],
      ['note', 'Notiz', 'Note', 'notiz bemerkung kommentar hinweis note comment', text],
    ],
  },
  bestellungen: {
    titel: ['Bestellungen', 'Orders'],
    felder: [
      ['customer_id*', 'Kunde (Nummer, E-Mail oder Name)', 'Customer (number, email or name)', 'kundennummer kundennr kdnr customerid customer kunde kundenname firma name', text],
      ['date*', 'Datum', 'Date', 'datum bestelldatum auftragsdatum rechnungsdatum belegdatum date orderdate', liesDatum],
      ['net*', 'Betrag netto', 'Net amount', 'netto nettobetrag betrag summe umsatz wert net amount total', liesZahl],
      ['id', 'Bestellnummer', 'Order number', 'bestellnummer auftragsnummer auftragsnr rechnungsnummer belegnummer belegnr beleg id ordernumber orderno', text],
      ['product_group', 'Warengruppe', 'Product group', 'warengruppe produktgruppe artikelgruppe kategorie productgroup category', wort('chains', 'brakes', 'tyres', 'lights', 'saddles', 'tools')],
      ['channel', 'Kam über', 'Came by', 'kanal bestellweg weg channel', wort('phone', 'mail', 'shop')],
    ],
  },
  angebote: {
    titel: ['Angebote', 'Offers'],
    felder: [
      ['customer_id*', 'Kunde (Nummer, E-Mail oder Name)', 'Customer (number, email or name)', 'kundennummer kundennr kdnr customerid customer kunde kundenname firma name', text],
      ['title*', 'Worum es geht', 'What it is about', 'titel betreff bezeichnung beschreibung angebot title subject description', text],
      ['net*', 'Betrag netto', 'Net amount', 'netto nettobetrag betrag summe wert net amount total', liesZahl],
      ['created*', 'Datum', 'Date', 'datum erstellt angebotsdatum created date', liesDatum],
      ['id', 'Angebotsnummer', 'Offer number', 'angebotsnummer angebotsnr nummer nr id offernumber quotenumber', text],
      ['stage', 'Stand', 'Stage', 'stand status stage', (wert) => (wert ? alsSchluessel(wert, ['draft', 'sent', 'followed', 'won', 'lost']) : 'draft')],
      ['touched', 'Letzter Kontakt', 'Last contact', 'letzterkontakt touched lastcontact', liesDatum],
    ],
  },
};

const TABELLE = { kunden: 'customers', bestellungen: 'orders', angebote: 'offers' };
const ERSTE_NUMMER = { kunden: 'K-1000', bestellungen: 'A-10000', angebote: 'AN-1000' };
export const feldname = ([name]) => name.replace('*', '');

/** Kleinbuchstaben ohne Umlaute, Satzzeichen und Rechtsform: "Müller & Co. GmbH" wird "mullerco". */
const einfach = (wert) => String(wert ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const kern = (wert) => einfach(wert).replace(/ß/g, 'ss').replace(/ue/g, 'u').replace(/oe/g, 'o').replace(/ae/g, 'a').replace(/\b(gmbh|mbh|ohg|kg|ug|ag|gbr|ek|e\.\s?k\.?|inh\.?|ltd)\b/g, '').replace(/[^a-z0-9]/g, '');

/** Welche Spalte der Datei passt zu welchem Feld? Ergebnis: { name: 0, city: 3, ... } */
export function rateSpalten(liste, kopf) {
  const spalten = kopf.map((k) => einfach(k).replace(/[^a-z0-9]/g, ''));
  const zuordnung = {};
  for (const genau of [true, false]) {
    for (const feld of LISTEN[liste].felder) {
      if (feldname(feld) in zuordnung) continue;
      const passt = (woerter) => spalten.findIndex((s, i) => !Object.values(zuordnung).includes(i) && woerter.some((w) => (genau ? s === w : w.length > 3 && s.startsWith(w))));
      const treffer = feld[3].split(' ').map((w) => passt([w])).find((i) => i >= 0);
      if (treffer !== undefined) zuordnung[feldname(feld)] = treffer;
    }
  }
  return zuordnung;
}

/** Wie ähnlich zwei Namen sind, von 0 bis 1: der Anteil gemeinsamer Buchstabenpaare. */
function aehnlich(a, b) {
  const paare = (s) => Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2));
  const [links, rechts] = [paare(a), paare(b)];
  const gemeinsam = links.filter((p) => {
    const i = rechts.indexOf(p);
    if (i >= 0) rechts.splice(i, 1);
    return i >= 0;
  }).length;
  return (2 * gemeinsam) / Math.max(1, a.length + b.length - 2);
}

/**
 * Liest jede Zeile und sortiert sie: neu, schon da, oder eine Person muss entscheiden.
 * Hier wird noch nichts gespeichert.
 */
export function pruefeListe(db, { liste, zeilen, nummern, zuordnung }) {
  const plan = { liste, neu: [], ergaenzen: [], fragen: [], fehler: [], ohneDatum: [], bekannt: 0 };
  const { felder } = LISTEN[liste];
  const kunden = db.prepare('SELECT * FROM customers').all().map((k) => ({ ...k, kern: kern(k.name) }));
  const vorhanden = new Set(db.prepare(`SELECT id FROM ${TABELLE[liste]}`).all().map((z) => z.id));
  const doppelt = new Set(liste === 'kunden' ? [] : db.prepare(liste === 'bestellungen' ? 'SELECT customer_id, date AS was, net FROM orders' : 'SELECT customer_id, title AS was, net FROM offers').all().map((z) => `${z.customer_id}|${z.was}|${z.net}`));

  zeilen.forEach((zeile, i) => {
    const z = {};
    for (const feld of felder) {
      const name = feldname(feld);
      const roh = zeile[zuordnung[name]] ?? '';
      z[name] = feld[4](roh);
      if (z[name] === null && (feld[0].endsWith('*') || (roh && name !== 'since'))) {
        plan.fehler.push({ nr: nummern[i], feld: feld.slice(1, 3), roh });
        return;
      }
      if (z[name] === null && roh) plan.ohneDatum.push(nummern[i]); // ein unlesbares "Kunde seit" hält den Kunden nicht auf
    }
    if (liste === 'kunden') pruefeKunde(z);
    else pruefeBeleg(z, nummern[i]);
  });
  return plan;

  function pruefeKunde(z) {
    const k = kern(z.name);
    const frage = (da, warum) => plan.fragen.push({ zeile: z, da, warum });
    const gleicheNummer = z.id && kunden.find((c) => c.id === z.id);
    if (gleicheNummer) {
      if (gleicheNummer.kern !== k) return frage(gleicheNummer, ['Dieselbe Kundennummer, ein anderer Name.', 'The same customer number, a different name.']);
      if (felder.some((feld) => z[feldname(feld)] && !gleicheNummer[feldname(feld)])) return plan.ergaenzen.push({ zeile: z, da: gleicheNummer });
      return (plan.bekannt += 1);
    }
    const gleich = (c) => felder.map(feldname).every((f) => !z[f] || einfach(c[f]) === einfach(z[f]));
    if (!z.id && kunden.some(gleich)) return (plan.bekannt += 1);
    const mail = z.email && kunden.find((c) => einfach(c.email) === einfach(z.email));
    if (mail) return frage(mail, ['Dieselbe E-Mail-Adresse.', 'The same email address.']);
    const name = kunden.find((c) => c.kern === k) ?? kunden.find((c) => Math.abs(c.kern.length - k.length) < 8 && aehnlich(c.kern, k) >= 0.75);
    if (name) return frage(name, name.kern === k ? ['Derselbe Name.', 'The same name.'] : ['Ein ähnlicher Name.', 'A similar name.']);
    kunden.push({ ...z, kern: k, neu: z }); // auch Zeilen derselben Datei können doppelt sein
    return plan.neu.push(z);
  }

  function pruefeBeleg(z, nr) {
    const gesucht = z.customer_id;
    const kunde = kunden.find((c) => c.id === gesucht) ?? kunden.find((c) => c.email && einfach(c.email) === einfach(gesucht)) ?? kunden.find((c) => c.kern === kern(gesucht));
    if (!kunde) return plan.fehler.push({ nr, feld: ['Kunde nicht gefunden', 'Customer not found'], roh: gesucht });
    if (z.id && vorhanden.has(z.id)) return (plan.bekannt += 1);
    z.customer_id = kunde.id;
    if ('stage' in z) z.touched ??= z.created;
    const spur = `${z.customer_id}|${z.date ?? z.title}|${z.net}`;
    if (z.id) vorhanden.add(z.id);
    if (!z.id && doppelt.has(spur)) return plan.fragen.push({ zeile: z, da: null, name: kunde.name });
    doppelt.add(spur);
    return plan.neu.push(z);
  }
}

/** Speichert den geprüften Plan. `antworten[i]` gehört zu plan.fragen[i]: "zusammen", "neu" oder "weg". */
export function uebernimm(db, plan, antworten) {
  const tabelle = TABELLE[plan.liste];
  const namen = LISTEN[plan.liste].felder.map(feldname);
  const einfuegen = db.prepare(`INSERT INTO ${tabelle} (${namen.join(', ')}) VALUES (${namen.map(() => '?').join(', ')})`);
  return inEinemSchritt(db, () => {
    const lege = (z) => {
      const belegt = z.id && db.prepare(`SELECT 1 FROM ${tabelle} WHERE id = ?`).get(z.id);
      if (!z.id || belegt) z.id = naechsteNummer(db, tabelle, ERSTE_NUMMER[plan.liste]);
      einfuegen.run(...namen.map((n) => z[n]));
    };
    // Ergänzt nur, was fehlt. Was schon im CRM steht, bleibt.
    const ergaenze = ({ zeile, da }) => {
      for (const name of namen.filter((n) => n !== 'id' && zeile[n])) db.prepare(`UPDATE ${tabelle} SET ${name} = ? WHERE id = ? AND ${name} IS NULL`).run(zeile[name], (da.neu ?? da).id);
    };
    // Erst alle mit eigener Nummer, damit eine vergebene Nummer keiner anderen Zeile gehört.
    [...plan.neu].sort((a, b) => Number(!a.id) - Number(!b.id)).forEach(lege);
    plan.fragen.forEach((frage, i) => {
      if (antworten[i] === 'neu') lege(frage.zeile);
      if (antworten[i] === 'zusammen' && frage.da) ergaenze(frage);
    });
    plan.ergaenzen.forEach(ergaenze);
  });
}
