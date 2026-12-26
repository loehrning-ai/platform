/** Deutsch und Englisch: Texte stehen als t('deutsch', 'english') dort, wo sie gebraucht werden. */

const WORTE = {
  draft: ['Entwurf', 'Draft'], sent: ['Verschickt', 'Sent'], followed: ['Nachgefasst', 'Followed up'],
  won: ['Gewonnen', 'Won'], lost: ['Verloren', 'Lost'], waiting: ['Wartet', 'Waiting'],
  shop: ['Laden', 'Shop'], workshop: ['Werkstatt', 'Workshop'], online: ['Onlineshop', 'Online shop'], club: ['Verein oder Verleih', 'Club or hire'],
  chains: ['Ketten', 'Chains'], brakes: ['Bremsen', 'Brakes'], tyres: ['Reifen', 'Tyres'],
  lights: ['Licht', 'Lights'], saddles: ['Sättel', 'Saddles'], tools: ['Werkzeug', 'Tools'],
  phone: ['Telefon', 'Phone'], mail: ['E-Mail', 'Email'],
  google: ['Google Ads', 'Google Ads'], meta: ['Meta', 'Meta'],
  quiet: ['Bestellt nicht mehr', 'Stopped ordering'], offer: ['Angebot wartet', 'Offer waiting'],
};

/** Andere Worte für dasselbe, wie sie in Listen aus anderen Programmen stehen. */
const AUCH = { offen: 'sent', gesendet: 'sent', open: 'sent', angenommen: 'won', beauftragt: 'won', accepted: 'won', abgelehnt: 'lost', rejected: 'lost', händler: 'shop', verein: 'club', verleih: 'club', webshop: 'shop', onlineshop: 'shop', email: 'mail', tires: 'tyres' };

/** "Gesendet" oder "Sent" wird "sent", sofern es in `erlaubt` steht. Sonst null. */
export function alsSchluessel(text, erlaubt) {
  const gesucht = text.trim().toLowerCase();
  return erlaubt.find((s) => s === gesucht || WORTE[s].some((w) => w.toLowerCase() === gesucht)) ?? erlaubt.find((s) => s === AUCH[gesucht]) ?? null;
}

/** Überschriften für die Spalten einer Abfrage. Unbekannte Spalten behalten ihren Namen. */
const SPALTEN = {
  id: ['Nummer', 'Number'], customer_id: ['Kundennummer', 'Customer no.'], name: ['Name', 'Name'], title: ['Angebot', 'Offer'],
  city: ['Ort', 'Town'], kind: ['Art', 'Type'], contact: ['Ansprechperson', 'Contact'], email: ['E-Mail', 'Email'], phone: ['Telefon', 'Phone'],
  net: ['Umsatz', 'Revenue'], net_before: ['Umsatz davor', 'Revenue before'], net_after: ['Umsatz danach', 'Revenue after'], total: ['Alle zusammen', 'All together'], all_before: ['Alle Kunden davor', 'All customers before'], all_after: ['Alle Kunden danach', 'All customers after'],
  orders: ['Bestellungen', 'Orders'], days: ['Tage', 'Days'], usual_gap: ['Sonst alle … Tage', 'Usually every … days'], is_new: ['Neu in dieser Woche', 'New this week'], month: ['Monat', 'Month'], date: ['Datum', 'Date'], stage: ['Stand', 'Stage'],
  created: ['Erstellt', 'Created'], won: ['Gewonnen am', 'Won on'], touched: ['Letzter Kontakt', 'Last contact'], since: ['Kunde seit', 'Customer since'],
  product_group: ['Warengruppe', 'Product group'], cost: ['Kosten', 'Cost'], owner: ['Betreut von', 'Looked after by'], last_order: ['Letzte Bestellung', 'Last order'],
};

export function sprachhilfen(sprache) {
  const i = sprache === 'en' ? 1 : 0;
  const ort = ['de-DE', 'en-GB'][i];
  const tag = (iso, form) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(ort, { timeZone: 'UTC', ...form }).replace(/(\d\.?) (?=\p{L})/u, '$1\u00a0');
  const hilfen = {
    sprache,
    t: (...texte) => texte[i],
    wort: (schluessel) => WORTE[schluessel]?.[i] ?? schluessel ?? '',
    spalte: (name) => SPALTEN[name]?.[i] ?? name.replace(/_/g, ' '),
    zahl: (wert, stellen = 0) => Number(wert).toLocaleString(ort, { maximumFractionDigits: stellen }),
    geld: (wert) => Number(wert).toLocaleString(ort, { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(wert) ? 0 : 2, maximumFractionDigits: 2 }),
    tag: (iso) => tag(iso, { day: 'numeric', month: 'long' }),
    datum: (iso) => (iso ? tag(iso, { day: 'numeric', month: 'long', year: 'numeric' }) : ''),
    kurz: (iso) => (iso ? tag(iso, { day: 'numeric', month: 'numeric', year: '2-digit' }) : ''),
    seitTagen: (iso, heute) => ((tage) => (tage === 0 ? hilfen.t('heute', 'today') : tage === 1 ? hilfen.t('gestern', 'yesterday') : hilfen.t(`vor ${tage} Tagen`, `${tage} days ago`)))(tageZwischen(iso, heute)),
    wochentag: (iso) => tag(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    monat: (jjjjMm) => tag(`${jjjjMm}-01`, { month: 'long', year: 'numeric' }),
    monatKurz: (jjjjMm) => tag(`${jjjjMm}-01`, { month: 'short' }),
  };
  /** Ein Wert aus einer Abfrage, lesbar nach dem Namen seiner Spalte. */
  hilfen.zelle = (name, wert) => {
    if (wert == null) return '';
    if (name.startsWith('is_')) return hilfen.t(...(wert ? ['ja', 'yes'] : ['nein', 'no']));
    if (typeof wert === 'number') return /^all_|net|cost|total/.test(name) ? hilfen.geld(Math.round(wert * 100) / 100) : hilfen.zahl(wert, 1);
    if (/^\d{4}-\d\d-\d\d$/.test(wert)) return hilfen.kurz(wert);
    if (/^\d{4}-\d\d$/.test(wert)) return hilfen.monat(wert);
    if (name === 'month' && /^\d\d$/.test(wert)) return tag(`2001-${wert}-01`, { month: 'long' });
    return hilfen.wort(wert);
  };
  return hilfen;
}

/** Tage zwischen zwei Daten, beide als JJJJ-MM-TT. */
export const tageZwischen = (von, bis) => Math.round((Date.parse(bis) - Date.parse(von)) / 86_400_000);
