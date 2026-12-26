/** Eigene Listen einlesen, alles als CSV herausgeben, Sicherungen. Die Prüfung steht in programm/einlesen.mjs. */
import { dirname, join } from 'node:path';
import { Hinweis, liesCsv, schreibeCsv } from '../programm/csv.mjs';
import { TABELLEN, fangeNeuAn, sichere, sicherungen } from '../programm/daten.mjs';
import { LISTEN, feldname, pruefeListe, rateSpalten, uebernimm } from '../programm/einlesen.mjs';
import { html } from '../programm/html.mjs';

export const seite = { titel: ['Eigene Daten', 'Your data'], platz: 90 };

// Angefangene Einlesungen bleiben nur im Speicher. Die Seite wird bei einer Änderung neu geladen, der Speicher nicht.
const offen = (globalThis.crmEinlesen ??= new Map());

export function zeige(k) {
  const { t, db, datei, beispiel, teil, zahl } = k;
  const liste = teil.replace(/\.csv$/, '');
  if (teil.endsWith('.csv') && Object.hasOwn(TABELLEN, liste)) {
    const tabelle = TABELLEN[liste];
    const felder = db.prepare(`PRAGMA table_info(${tabelle})`).all().map((f) => f.name);
    return { name: teil, csv: schreibeCsv(felder, db.prepare(`SELECT * FROM ${tabelle}`).all().map((z) => felder.map((f) => z[f]))) };
  }
  if (teil === 'einlesen') return einlesen(k);
  if (teil) return null;
  const anzahl = (name) => zahl(db.prepare(`SELECT COUNT(*) AS n FROM ${TABELLEN[name]}`).get().n);
  const kopien = sicherungen(datei);
  return html`
<h1>${t('Eigene Daten', 'Your data')}</h1>
<div class="spalten">
<section>
  <h2>${t('Liste einlesen', 'Import a list')}</h2>
  ${beispiel && html`<p>${t('Gerade steht hier die erfundene Speichenhof GmbH. Zum Üben kannst du eine Liste dazu einlesen.', 'At the moment you see the invented Speichenhof GmbH. You can import a list on top of it to practise.')}</p>`}
  <form class="felder" data-hochladen>
    <div class="breit"><label for="liste">${t('Was steht in der Datei?', 'What is in the file?')}</label>
      <select id="liste" name="liste">${Object.entries(LISTEN).map(([id, l]) => html`<option value="${id}">${t(...l.titel)}</option>`)}</select></div>
    <div class="breit"><label for="datei">${t('CSV-Datei aus Excel oder einem anderen Programm', 'CSV file from Excel or another program')}</label><input id="datei" name="datei" type="file" accept=".csv,.txt,text/csv" required></div>
    <p class="breit"><button class="knopf">${t('Ansehen', 'Preview')}</button></p>
  </form>
  <p class="neben">${t('Fang mit den Kunden an. Bestellungen und Angebote finden ihren Kunden dann über Nummer, E-Mail oder Name. Gespeichert wird erst, wenn du die Vorschau bestätigst.', 'Start with the customers. Orders and offers then find their customer by number, email or name. Nothing is saved until you confirm the preview.')}</p>
</section>
<section>
  ${beispiel && html`<h2>${t('Das Beispiel weglegen', 'Put the example away')}</h2>
  <form method="post" action="/eigene-daten/leeren" class="felder">
    <div class="breit"><label for="firma">${t('Name eurer Firma', 'Name of your company')}</label><input id="firma" name="firma" required></div>
    <p class="breit"><button class="knopf ruhig">${t('Leer anfangen', 'Start empty')}</button></p>
  </form>
  <p class="neben">${t('Vorher legt die App eine Sicherung an.', 'The app makes a backup first.')}</p>`}
  <h2>${t('Als CSV mitnehmen', 'Take it with you as CSV')}</h2>
  <table class="ohne-kopf"><tbody>${['kunden', 'bestellungen', 'angebote', 'kontakte', 'kampagnen', 'werbung'].map((name) => html`<tr><td><a href="/eigene-daten/${name}.csv" download>${name}.csv</a></td><td class="zahl">${anzahl(name)}</td></tr>`)}</tbody></table>
  <h2>${t('Sicherungen', 'Backups')}</h2>
  <p>${kopien.length ? t(`Jeden Tag eine Kopie, die letzte heißt ${kopien[0]}. Alle liegen auf demselben Computer. Kopier den Ordner regelmäßig an einen zweiten Ort.`, `One copy a day, the latest is called ${kopien[0]}. They are all on this computer. Copy the folder to a second place regularly.`) : t('Noch keine.', 'None yet.')}</p>
  <p class="neben umbrechen">${join(dirname(datei), 'sicherungen')}</p>
</section>
</div>`;
}

function einlesen(k) {
  const { t, url, zahl } = k;
  const vorgang = offen.get(url.searchParams.get('nr'));
  if (!vorgang) throw new Hinweis('Diese Vorschau gibt es nicht mehr. Bitte wähle die Datei noch einmal.', 'This preview no longer exists. Please choose the file again.');
  const { nr, liste, name, kopf, zeilen } = vorgang;
  const { felder } = LISTEN[liste];
  const schonZugeordnet = vorgang.plan && !url.searchParams.has('spalten');
  if (schonZugeordnet) return pruefung(k, vorgang);
  const zuordnung = vorgang.zuordnung ?? rateSpalten(liste, kopf);
  return html`
<h1>${t('Welche Spalte ist was?', 'Which column is what?')}</h1>
<p class="gross">${name}: ${t(`${zahl(zeilen.length)} Zeilen, ${kopf.length} Spalten.`, `${zahl(zeilen.length)} rows, ${kopf.length} columns.`)}</p>
<form method="post" action="/eigene-daten/zuordnen">
<input type="hidden" name="nr" value="${nr}">
<table class="zuordnung">
<thead><tr><th>${t('Im CRM', 'In the CRM')}</th><th>${t('Spalte in deiner Datei', 'Column in your file')}</th></tr></thead>
<tbody>${felder.map((feld) => {
    const id = feldname(feld);
    const pflicht = feld[0].endsWith('*');
    return html`<tr><td><label for="s-${id}">${t(feld[1], feld[2])}</label>${pflicht && html`<span class="neben">${t('wird gebraucht', 'needed')}</span>`}</td>
    <td><select id="s-${id}" name="${id}"${pflicht && html` required`}><option value="">${t('Nicht dabei', 'Not included')}</option>${kopf.map((spalte, i) => html`<option value="${i}"${zuordnung[id] === i && html` selected`}>${spalte || t(`Spalte ${i + 1}`, `Column ${i + 1}`)}${beispielwert(zeilen, i)}</option>`)}</select></td></tr>`;
  })}</tbody></table>
<p><button class="knopf">${t('Prüfen', 'Check')}</button> <a href="/eigene-daten">${t('Abbrechen', 'Cancel')}</a></p>
</form>
<h2>${t('Die ersten Zeilen der Datei', 'The first rows of the file')}</h2>
<div class="rollen" tabindex="0" role="region" aria-label="${t('Vorschau', 'Preview')}"><table><thead><tr>${kopf.map((s) => html`<th>${s}</th>`)}</tr></thead><tbody>${zeilen.slice(0, 5).map((z) => html`<tr>${kopf.map((_, i) => html`<td>${z[i]}</td>`)}</tr>`)}</tbody></table></div>`;
}

const beispielwert = (zeilen, i) => {
  const wert = zeilen.find((z) => z[i])?.[i];
  return wert ? ` (${wert.slice(0, 30)})` : '';
};

function pruefung({ t, zahl, wort, geld, kurz }, { nr, plan, liste }) {
  const { neu, ergaenzen, fragen, fehler, ohneDatum, bekannt } = plan;
  const kunde = (c) => html`<strong>${c.name}</strong><span>${[c.city, wort(c.kind)].filter(Boolean).join(', ')}</span><span>${[c.contact, c.phone].filter(Boolean).join(', ')}</span><span class="umbrechen">${c.email}</span>`;
  const wahl = (i, wert, text) => html`<label><input type="radio" name="f${i}" value="${wert}" required> ${text}</label>`;
  return html`
<h1>${t('Stimmt das so?', 'Is this right?')}</h1>
<p class="gross">${[[neu.length, 'neu', 'new'], [ergaenzen.length, 'mit neuen Angaben', 'with new details'], [bekannt, 'schon da', 'already here'], [fragen.length, 'zu entscheiden', 'to decide'], [fehler.length, 'nicht lesbar', 'not readable']].filter(([n]) => n).map(([n, de, en]) => `${zahl(n)} ${t(de, en)}`).join(', ')}.</p>
<form method="post" action="/eigene-daten/uebernehmen">
<input type="hidden" name="nr" value="${nr}">
${fragen.length > 0 && html`<h2>${liste === 'kunden' ? t('Ist das derselbe Kunde?', 'Is this the same customer?') : t('Diese Zeilen gibt es so schon', 'These rows already exist')}</h2>
<ul class="liste paare">${fragen.map((f, i) => (f.da
    ? html`<li><fieldset><legend>${t(...f.warum)}</legend>
  <div class="paar"><p><span class="neben">${t('Im CRM', 'In the CRM')}</span>${kunde(f.da)}</p><p><span class="neben">${t('In deiner Datei', 'In your file')}</span>${kunde(f.zeile)}</p></div>
  <div class="wahl">${wahl(i, 'zusammen', t('Ja, fehlende Angaben ergänzen', 'Yes, add what is missing'))}${wahl(i, 'neu', t('Nein, als neuen Kunden anlegen', 'No, add as a new customer'))}${wahl(i, 'weg', t('Zeile auslassen', 'Skip the row'))}</div></fieldset></li>`
    : html`<li><fieldset><legend>${f.name}: ${kurz(f.zeile.date ?? f.zeile.created)}, ${geld(f.zeile.net)}${f.zeile.title && `, ${f.zeile.title}`}</legend>
  <div class="wahl">${wahl(i, 'weg', t('Auslassen', 'Skip'))}${wahl(i, 'neu', t('Trotzdem einlesen', 'Import anyway'))}</div></fieldset></li>`))}</ul>`}
${fehler.length > 0 && html`<h2>${t('Diese Zeilen bleiben draußen', 'These rows stay out')}</h2>
<table class="ohne-kopf"><tbody>${fehler.slice(0, 30).map((f) => html`<tr><td>${t(`Zeile ${f.nr}`, `Row ${f.nr}`)}</td><td>${t(...f.feld)}</td><td>${f.roh ? t(`„${f.roh}“`, `“${f.roh}”`) : t('leer', 'empty')}</td></tr>`)}</tbody></table>
${fehler.length > 30 && html`<p>${t(`Und ${zahl(fehler.length - 30)} weitere.`, `And ${zahl(fehler.length - 30)} more.`)}</p>`}`}
${ohneDatum.length > 0 && html`<p class="mehr">${t(`„Kunde seit“ ist nicht lesbar und bleibt leer, in Zeile ${ohneDatum.slice(0, 10).join(', ')}${ohneDatum.length > 10 ? ' und weiteren' : ''}.`, `“Customer since” is not readable and stays empty, in row ${ohneDatum.slice(0, 10).join(', ')}${ohneDatum.length > 10 ? ' and more' : ''}.`)}</p>`}
<p class="los"><button class="knopf"${neu.length + ergaenzen.length + fragen.length === 0 && html` disabled`}>${t('Einlesen', 'Import')}</button> <a href="?nr=${nr}&amp;spalten">${t('Spalten ändern', 'Change columns')}</a></p>
<p class="neben">${t('Vorher legt die App eine Sicherung an.', 'The app makes a backup first.')}</p>
</form>`;
}

export const aktionen = {
  leeren({ db, datei, form }) {
    if (!form.firma?.trim()) throw new Hinweis('Bitte gib den Namen eurer Firma an.', 'Please enter the name of your company.');
    fangeNeuAn(db, datei, form.firma.trim());
    return '/eigene-daten';
  },
  hochladen({ url, roh }) {
    const liste = url.searchParams.get('liste');
    if (!Object.hasOwn(LISTEN, liste ?? '')) throw new Hinweis('Bitte wähle, was in der Datei steht.', 'Please choose what the file contains.');
    const tabelle = liesCsv(roh);
    const nr = crypto.randomUUID();
    if (offen.size >= 5) offen.delete(offen.keys().next().value);
    offen.set(nr, { nr, liste, name: (url.searchParams.get('name') ?? '').slice(0, 80), ...tabelle });
    return `/eigene-daten/einlesen?nr=${nr}`;
  },
  zuordnen({ db, form }) {
    const vorgang = offen.get(form.nr);
    if (!vorgang) throw new Hinweis('Diese Vorschau gibt es nicht mehr. Bitte wähle die Datei noch einmal.', 'This preview no longer exists. Please choose the file again.');
    vorgang.zuordnung = Object.fromEntries(LISTEN[vorgang.liste].felder.map(feldname).filter((f) => /^\d+$/.test(form[f] ?? '')).map((f) => [f, Number(form[f])]));
    vorgang.plan = pruefeListe(db, vorgang);
    return `/eigene-daten/einlesen?nr=${form.nr}`;
  },
  uebernehmen({ db, datei, form }) {
    const vorgang = offen.get(form.nr);
    if (!vorgang?.plan) throw new Hinweis('Diese Vorschau gibt es nicht mehr. Bitte wähle die Datei noch einmal.', 'This preview no longer exists. Please choose the file again.');
    sichere(db, datei, 'vor-dem-einlesen');
    uebernimm(db, vorgang.plan, vorgang.plan.fragen.map((_, i) => form[`f${i}`]));
    offen.delete(form.nr);
    return `/${vorgang.liste}`;
  },
};
