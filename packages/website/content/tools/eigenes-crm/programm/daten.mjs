/** Die Datenbank ist eine einzige Datei: daten/crm.sqlite. Tabellen und Felder: programm/schema/. */
import * as sqlite from 'node:sqlite';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { liesCsv } from './csv.mjs';

export const ORDNER = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DATEI = join(ORDNER, 'daten', 'crm.sqlite');
const SCHEMA = join(ORDNER, 'programm', 'schema');
const Datenbank = sqlite.Database ?? sqlite.DatabaseSync; // ab Node.js 26 heißt die Klasse Database

/** Reihenfolge wegen der Verweise: erst Kunden und Kampagnen, dann was auf sie zeigt. */
export const TABELLEN = { kunden: 'customers', kampagnen: 'campaigns', bestellungen: 'orders', angebote: 'offers', werbung: 'ad_months', kontakte: 'contacts' };

/** Öffnet die Datenbank zum Schreiben. Eine neue Datei bekommt die Beispieldaten. */
export function oeffne(datei = DATEI, sprache = 'de') {
  mkdirSync(dirname(datei), { recursive: true });
  const db = new Datenbank(datei);
  db.exec('PRAGMA busy_timeout = 3000; PRAGMA foreign_keys = ON');
  const stand = db.prepare('PRAGMA user_version').get().user_version;
  for (const name of readdirSync(SCHEMA).filter((n) => /^\d{3}-.*\.sql$/.test(n)).sort()) {
    const nummer = Number(name.slice(0, 3));
    if (nummer <= stand) continue;
    if (stand > 0) sichere(db, datei, `vor-${name.slice(0, -4)}`);
    inEinemSchritt(db, () => db.exec(`${readFileSync(join(SCHEMA, name), 'utf8')}; PRAGMA user_version = ${nummer}`));
  }
  if (stand === 0) ladeBeispiel(db, sprache);
  return db;
}

/**
 * Öffnet die Datenbank nur zum Lesen, für fragen/ und für Claude. `ohneNamen`
 * legt eine Sicht vor die Tabellen: statt des Namens steht dort die Kundennummer.
 */
export function oeffneLesend(datei = DATEI, ohneNamen = false) {
  if (!existsSync(datei)) throw new Error('Noch keine Datenbank. Starte zuerst die App: node app.mjs');
  const db = new Datenbank(datei, { readOnly: true });
  db.exec('PRAGMA busy_timeout = 3000');
  if (ohneNamen) {
    const sicht = (tabelle, ersatz) => {
      const felder = db.prepare(`PRAGMA main.table_info(${tabelle})`).all().map((f) => (f.name in ersatz ? `${ersatz[f.name]} AS ${f.name}` : f.name));
      db.exec(`CREATE TEMP VIEW ${tabelle} AS SELECT ${felder.join(', ')} FROM main.${tabelle}`);
    };
    sicht('customers', { name: 'id', contact: 'NULL', email: 'NULL', phone: 'NULL', owner: 'NULL', note: 'NULL' });
    sicht('contacts', { text: 'NULL' });
  }
  return db;
}

/** Alles oder nichts: bei einem Fehler bleibt die Datenbank, wie sie war. */
export function inEinemSchritt(db, tu) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const ergebnis = tu();
    db.exec('COMMIT');
    return ergebnis;
  } catch (fehler) {
    db.exec('ROLLBACK');
    throw fehler;
  }
}

export function einstellung(db, name, wert) {
  if (wert === undefined) return db.prepare('SELECT value FROM settings WHERE key = ?').get(name)?.value;
  db.prepare('INSERT INTO settings VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value').run(name, wert);
}

/** In den Beispieldaten ist immer Montag, der 7. Juni 2027. Mit eigenen Daten gilt der Kalender. */
export const heuteIn = (db) => einstellung(db, 'today') ?? new Date().toLocaleDateString('sv-SE');

/** Führt SQL aus und setzt :today ein, wenn es darin vorkommt. */
export function fuehreAus(db, sql, heute) {
  const abfrage = db.prepare(sql);
  return sql.replace(/--.*$/gm, '').includes(':today') ? abfrage.all({ today: heute }) : abfrage.all();
}

/** Die Abfrage einer Seite: seiten/<name>.sql. Eine Änderung dort gilt sofort. */
export const abfrage = (db, name, heute) => fuehreAus(db, readFileSync(join(ORDNER, 'seiten', `${name}.sql`), 'utf8'), heute);

/** Die nächste freie Nummer in der Form der vorhandenen: nach K-1034 kommt K-1035. */
export function naechsteNummer(db, tabelle, vorgabe) {
  const nummern = db.prepare(`SELECT id FROM ${tabelle}`).all().map(({ id }) => /^(.*?)(\d+)$/.exec(id)).filter(Boolean);
  const letzte = nummern.sort((a, b) => Number(a[2]) - Number(b[2])).at(-1) ?? /^(.*?)(\d+)$/.exec(vorgabe);
  return letzte[1] + String(Number(letzte[2]) + 1).padStart(letzte[2].length, '0');
}

export function ladeBeispiel(db, sprache) {
  inEinemSchritt(db, () => {
    for (const [name, tabelle] of Object.entries(TABELLEN)) {
      const datei = join(ORDNER, 'beispieldaten', `${name}.csv`);
      if (!existsSync(datei)) continue;
      const { kopf, zeilen } = liesCsv(readFileSync(datei));
      // Angebote und Kampagnen haben ihren Namen in zwei Sprachen: title und title_en.
      const felder = kopf.filter((feld) => !feld.endsWith('_en'));
      const spalte = felder.map((feld) => (sprache === 'en' && kopf.includes(`${feld}_en`) ? kopf.indexOf(`${feld}_en`) : kopf.indexOf(feld)));
      const neu = db.prepare(`INSERT INTO ${tabelle} (${felder.join(', ')}) VALUES (${felder.map(() => '?').join(', ')})`);
      for (const zeile of zeilen) neu.run(...spalte.map((i) => zeile[i] || null));
    }
    einstellung(db, 'firm', 'Speichenhof GmbH');
    einstellung(db, 'example', '1');
    einstellung(db, 'today', '2027-06-07');
  });
}

/** Übersetzt die erfundenen Angebote und Kampagnen beim Wechsel der Sprache. Was jemand geändert hat, bleibt. */
export function uebersetzeBeispiel(db, sprache) {
  if (einstellung(db, 'example') !== '1') return;
  for (const [name, feld] of [['angebote', 'title'], ['kampagnen', 'name']]) {
    const { kopf, zeilen } = liesCsv(readFileSync(join(ORDNER, 'beispieldaten', `${name}.csv`)));
    const [von, nach] = sprache === 'en' ? [feld, `${feld}_en`] : [`${feld}_en`, feld];
    const setze = db.prepare(`UPDATE ${TABELLEN[name]} SET ${feld} = ? WHERE id = ? AND ${feld} = ?`);
    for (const z of zeilen) setze.run(z[kopf.indexOf(nach)], z[kopf.indexOf('id')], z[kopf.indexOf(von)]);
  }
}

/** Leert alle Tabellen für die eigenen Daten. Die Sicherung davor bleibt liegen. */
export function fangeNeuAn(db, datei, firma) {
  sichere(db, datei, 'vor-dem-leeren');
  inEinemSchritt(db, () => {
    for (const tabelle of [...Object.values(TABELLEN).reverse(), 'settings']) db.exec(`DELETE FROM ${tabelle}`);
    einstellung(db, 'firm', firma);
  });
}

/** Legt eine Kopie in daten/sicherungen/ ab. Ohne Anlass ist es die tägliche, davon bleiben 30. */
export function sichere(db, datei, anlass = '') {
  const ordner = join(dirname(datei), 'sicherungen');
  mkdirSync(ordner, { recursive: true });
  const jetzt = new Date().toLocaleString('sv-SE').replace(/:/g, '-').replace(' ', '_');
  const name = `${basename(datei, '.sqlite')}-${anlass ? `${jetzt}-${anlass}` : jetzt.slice(0, 10)}.sqlite`;
  if (existsSync(join(ordner, name))) return null;
  db.prepare('VACUUM INTO ?').run(join(ordner, name));
  const taegliche = sicherungen(datei).filter((n) => /-\d{4}-\d\d-\d\d\.sqlite$/.test(n));
  for (const alt of taegliche.slice(30)) rmSync(join(ordner, alt));
  return name;
}

/** Namen der Sicherungen, die neueste zuerst. */
export function sicherungen(datei) {
  const ordner = join(dirname(datei), 'sicherungen');
  const anfang = `${basename(datei, '.sqlite')}-`;
  return existsSync(ordner) ? readdirSync(ordner).filter((n) => n.startsWith(anfang)).sort().reverse() : [];
}
