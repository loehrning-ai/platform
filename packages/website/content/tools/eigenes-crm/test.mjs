/**
 * Schneller Selbsttest: node test.mjs
 * Benutzt eine eigene Datenbank in einem Ordner auf Zeit. daten/ bleibt unberührt.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { liesCsv, liesDatum, liesZahl, schreibeCsv } from './programm/csv.mjs';
import { ORDNER, abfrage, heuteIn, naechsteNummer, oeffne, oeffneLesend, sicherungen } from './programm/daten.mjs';
import { pruefeListe, rateSpalten, uebernimm } from './programm/einlesen.mjs';
import { beantworte, fragen } from './programm/fragen.mjs';
import { html } from './programm/html.mjs';
import { starte } from './programm/server.mjs';
import { anrufliste } from './seiten/anrufen.mjs';

const ordner = mkdtempSync(join(tmpdir(), 'eigenes-crm-'));
const datei = join(ordner, 'crm.sqlite');
const db = oeffne(datei, 'de');
const heute = heuteIn(db);
const server = await starte({ db, datei, port: 0 });
const { port } = server.address();

/** Eine Anfrage mit frei wählbarem Host und Origin, das erlaubt fetch nicht. */
function hole(pfad, { methode = 'GET', kopf = {}, inhalt = '' } = {}) {
  return new Promise((fertig, abbruch) => {
    const anfrage = request({ host: '127.0.0.1', port, path: pfad, method: methode, headers: { Host: `localhost:${port}`, ...kopf } }, (antwort) => {
      let text = '';
      antwort.setEncoding('utf8').on('data', (teil) => (text += teil)).on('end', () => fertig({ status: antwort.statusCode, text, kopf: antwort.headers }));
    });
    anfrage.on('error', abbruch).end(inhalt);
  });
}
const sende = (pfad, form, kopf) => hole(pfad, { methode: 'POST', kopf: { Origin: `http://localhost:${port}`, 'Content-Type': 'application/x-www-form-urlencoded', ...kopf }, inhalt: new URLSearchParams(form).toString() });

const tests = {
  async 'Jede Seite öffnet sich auf Deutsch und Englisch'() {
    const seiten = readdirSync(join(ORDNER, 'seiten')).filter((n) => n.endsWith('.mjs')).map((n) => `/${n.slice(0, -4)}`);
    for (const pfad of [...seiten, '/kunden/K-1004', '/kunden/neu', '/angebote/neu', ...fragen().map((f) => `/fragen/${f.id}`)]) {
      for (const sprache of ['de', 'en']) {
        const { status, text } = await hole(pfad, { kopf: { Cookie: `sprache=${sprache}` } });
        assert.equal(status, 200, pfad);
        assert.match(text, new RegExp(`<html lang="${sprache}"`), pfad);
        assert.doesNotMatch(text, /undefined|\[object Object\]|NaN|class="defekt"/, pfad);
      }
    }
  },
  'Die Anrufliste nennt die richtigen Kunden'() {
    assert.deepEqual(anrufliste(db, heute).slice(0, 4).map((z) => z.name), ['Zweirad Quandel', 'Radsport Eberswinkel', 'Zahnkranz Dortenau', 'Zweirad Aumann']);
    assert.equal(anrufliste(db, heute)[0].gruende.length, 2); // bestellt nicht mehr, und ein Angebot wartet
  },
  async 'Nach einer Notiz ruht der Kunde auf der Anrufliste'() {
    await sende('/kunden/notieren', { id: 'K-1028', text: 'Ruft selbst an', weiter: 'anrufen' });
    assert.ok(!anrufliste(db, heute).some((z) => z.customer_id === 'K-1028'));
  },
  async 'Ein Angebot lässt sich verschieben und anlegen'() {
    await sende('/angebote/verschieben', { id: '27-0424', stage: 'sent' });
    assert.equal(db.prepare('SELECT stage FROM offers WHERE id = ?').get('27-0424').stage, 'sent');
    await sende('/angebote/anlegen', { customer_id: 'K-1001', net: '1.250,50', title: 'Test' });
    assert.equal(db.prepare("SELECT net FROM offers WHERE title = 'Test'").get().net, 1250.5);
  },
  async 'Ein <script> im Namen bleibt Text'() {
    await sende('/kunden/speichern', { name: '<script>alert(1)</script>' });
    const { text } = await hole('/kunden');
    assert.ok(text.includes('&lt;script&gt;alert(1)') && !text.includes('<script>alert'));
    assert.equal(String(html`<b title="${'"><i>'}">`), '<b title="&quot;&gt;&lt;i&gt;">');
  },
  async 'Fremde Hosts und fremde Herkunft werden abgewiesen'() {
    assert.equal((await hole('/kunden', { kopf: { Host: 'fremd.example' } })).status, 403);
    for (const Origin of ['http://fremd.example', 'null', '']) assert.equal((await sende('/kunden/speichern', { name: 'x' }, { Origin })).status, 403);
    assert.equal((await sende('/kunden/speichern', { name: 'x' }, { 'Sec-Fetch-Site': 'cross-site' })).status, 403);
    assert.equal((await hole('/oberflaeche/..%2f..%2fapp.mjs')).status, 404);
    assert.match((await hole('/kunden')).kopf['content-security-policy'], /default-src 'none'/);
  },
  async 'Fragen können nur lesen'() {
    const nurLesen = oeffneLesend(datei);
    assert.throws(() => nurLesen.exec('DELETE FROM contacts'), /readonly/);
    nurLesen.close();
    for (const { id } of fragen()) await beantworte(id, { datei, heute });
  },
  'Ohne Freigabe sieht Claude keine Namen'() {
    const ohneNamen = oeffneLesend(datei, true);
    const kunde = abfrage(ohneNamen, 'kunden', heute).find((k) => k.id === 'K-1004');
    assert.deepEqual([kunde.name, kunde.contact, kunde.email], ['K-1004', null, null]);
    ohneNamen.close();
  },
  'Zahlen und Daten aus Tabellen werden richtig gelesen'() {
    assert.deepEqual(['1.234,50 €', '1,234.50', '1234.5', '2.760', '12,5-', 'k. A.'].map(liesZahl), [1234.5, 1234.5, 1234.5, 2760, -12.5, null]);
    assert.deepEqual(['7.6.2027', '07/06/27', '2027-06-07', '31.2.2027'].map(liesDatum), ['2027-06-07', '2027-06-07', '2027-06-07', null]);
  },
  'Eine Kundenliste aus Excel wird erkannt, geprüft und eingelesen'() {
    const excel = Buffer.from('Kundenliste;;\r\nKd.Nr.;Firma;Ort;Telefon\r\n;Zweirad Quandel GmbH;Lindental;030 23125 104\r\n;"Räder; Müller";Köln;\r\n', 'latin1');
    const { kopf, zeilen, nummern } = liesCsv(excel);
    const plan = pruefeListe(db, { liste: 'kunden', zeilen, nummern, zuordnung: rateSpalten('kunden', kopf) });
    assert.deepEqual([plan.neu.map((z) => z.name), plan.fragen.map((f) => f.da.id), plan.fehler], [['Räder; Müller'], ['K-1004'], []]);
    uebernimm(db, plan, ['zusammen']);
    assert.equal(db.prepare("SELECT city FROM customers WHERE name = 'Räder; Müller'").get().city, 'Köln');
  },
  'CSV geht hinaus und wieder hinein'() {
    const zurueck = liesCsv(Buffer.from(schreibeCsv(['a', 'b'], [['=1+1', 'x;"y"'], ['+49 30', '']])));
    assert.deepEqual(zurueck.zeilen, [['=1+1', 'x;"y"'], ['+49 30', '']]);
    assert.ok(schreibeCsv(['a'], [['=1+1']]).includes("'=1+1"));
  },
  'Nummern zählen weiter, Sicherungen entstehen'() {
    assert.match(naechsteNummer(db, 'orders', 'A-1'), /^A-2\d{4}$/);
    assert.ok(sicherungen(datei).length > 0);
  },
  async 'Der Zugang für Claude antwortet'() {
    const mcp = spawn(process.execPath, [join(ORDNER, 'mcp.mjs')], { stdio: ['pipe', 'pipe', 'ignore'] });
    let aus = '';
    mcp.stdout.on('data', (teil) => (aus += teil));
    mcp.stdin.end('{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25"}}\n{"jsonrpc":"2.0","id":2,"method":"tools/list"}\nkaputt\n');
    await new Promise((fertig) => mcp.on('close', fertig));
    const antwort = (id) => aus.trim().split('\n').map((zeile) => JSON.parse(zeile)).find((a) => a.id === id);
    assert.equal(antwort(1).result.protocolVersion, '2025-11-25');
    assert.ok(antwort(2).result.tools.length >= 8);
    assert.equal(antwort(null).error.code, -32700);
  },
};

let fehler = 0;
for (const [name, test] of Object.entries(tests)) {
  try {
    await test();
    console.log(`ok      ${name}`);
  } catch (grund) {
    fehler += 1;
    console.log(`FEHLER  ${name}\n        ${String(grund.message).split('\n').slice(0, 12).join('\n        ')}`);
  }
}
server.close();
server.closeAllConnections();
db.close();
rmSync(ordner, { recursive: true, force: true });
console.log(fehler ? `\n${fehler} von ${Object.keys(tests).length} Prüfungen fehlgeschlagen.` : `\nAlles in Ordnung, ${Object.keys(tests).length} Prüfungen.`);
process.exitCode = fehler ? 1 : 0;
