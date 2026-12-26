/**
 * Der Webserver. Er hört nur auf diesem Computer zu und prüft jede Anfrage.
 * Jede Datei in seiten/ ist eine Seite: seiten/kunden.mjs steht unter /kunden.
 * Eine geänderte oder neue Seite gilt beim nächsten Laden, ohne Neustart.
 */
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Hinweis } from './csv.mjs';
import { ORDNER, einstellung, heuteIn, sichere, uebersetzeBeispiel } from './daten.mjs';
import { html } from './html.mjs';
import { rahmen } from './rahmen.mjs';
import { sprachhilfen } from './sprache.mjs';

const SEITEN = join(ORDNER, 'seiten');
const OBERFLAECHE = join(ORDNER, 'oberflaeche');
const ARTEN = { css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', svg: 'image/svg+xml', woff2: 'font/woff2' };
const HOECHSTENS = 10 * 1024 * 1024; // Bytes je Anfrage, auch für den Import

const KOPFZEILEN = {
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cache-Control': 'no-store',
};

/** Lädt alle Seiten. Der Änderungszeitpunkt in der Adresse sorgt dafür, dass Node.js eine geänderte Datei neu liest. */
async function ladeSeiten() {
  const seiten = new Map();
  for (const datei of readdirSync(SEITEN).filter((name) => /^[a-z-]+\.mjs$/.test(name))) {
    const pfad = join(SEITEN, datei);
    const name = datei.slice(0, -4);
    try {
      seiten.set(name, await import(`${pathToFileURL(pfad)}?stand=${statSync(pfad).mtimeMs}`));
    } catch (fehler) {
      console.error(`seiten/${datei}:`, fehler);
      seiten.set(name, { seite: { titel: [name, name], platz: 99 }, zeige: ({ t }) => html`<h1 class="defekt">${t('Diese Seite ist gerade kaputt', 'This page is broken right now')}</h1><p class="gross">seiten/${datei}: ${fehler.message}</p><p>${t('Zeig Claude diese Meldung und bitte darum, die Datei zu reparieren.', 'Show Claude this message and ask for the file to be repaired.')}</p>` });
    }
  }
  return new Map([...seiten].sort((a, b) => a[1].seite.platz - b[1].seite.platz));
}

/** Ändert sich, sobald Claude oder jemand anders eine Datei der App speichert. */
function dateienStand() {
  const ordner = [SEITEN, OBERFLAECHE, join(ORDNER, 'fragen'), join(ORDNER, 'wuensche')].filter(existsSync);
  return ordner.flatMap((o) => readdirSync(o).map((name) => statSync(join(o, name)).mtimeMs)).reduce((summe, zeit) => (summe * 31 + zeit) % 1e15, 7).toString(36);
}

function lies(anfrage) {
  return new Promise((fertig, abbruch) => {
    const teile = [];
    let laenge = 0;
    anfrage.on('data', (teil) => {
      laenge += teil.length;
      if (laenge <= HOECHSTENS) teile.push(teil);
      else abbruch(new Hinweis('Die Datei ist zu groß. Höchstens 10 MB gehen auf einmal.', 'The file is too large. The limit is 10 MB at a time.'));
    });
    anfrage.on('end', () => fertig(Buffer.concat(teile)));
    anfrage.on('error', abbruch);
  });
}

export function starte({ db, datei, port }) {
  let titelSprache; // die Sprache, in der die erfundenen Angebote gerade stehen
  async function beantworte(anfrage, antwort) {
    const sende = (status, inhalt, art = 'text/html; charset=utf-8', mehr = {}) => {
      antwort.writeHead(status, { ...KOPFZEILEN, 'Content-Type': art, ...mehr });
      antwort.end(anfrage.method === 'HEAD' ? undefined : inhalt);
    };
    const nein = (status, text) => sende(status, `${text}\n`, 'text/plain; charset=utf-8', { Connection: 'close' });

    // Nur unter dem eigenen Namen antworten, sonst könnte eine fremde Website die App über DNS erreichen.
    const { host, origin } = anfrage.headers;
    const eigenerPort = server.address().port;
    if (![`localhost:${eigenerPort}`, `127.0.0.1:${eigenerPort}`].includes(host)) return nein(403, 'Unbekannter Host.');
    if (!['GET', 'HEAD', 'POST'].includes(anfrage.method)) return nein(405, 'Nicht erlaubt.');
    // Schreiben darf nur ein Formular dieser App. Der Browser nennt die Herkunft bei jedem POST.
    const vonHier = anfrage.headers['sec-fetch-site'] ?? 'same-origin';
    if (anfrage.method === 'POST' && (origin !== `http://${host}` || vonHier !== 'same-origin')) return nein(403, 'Fremde Herkunft.');

    if (!URL.canParse(anfrage.url, `http://${host}`)) return nein(400, 'Unlesbare Adresse.');
    const url = new URL(anfrage.url, `http://${host}`);
    const [, name = '', ...rest] = url.pathname.split('/');
    let teil;
    try {
      teil = decodeURIComponent(rest.join('/'));
    } catch {
      return nein(400, 'Unlesbare Adresse.');
    }
    if (url.pathname === '/') return sende(303, '', undefined, { Location: '/kunden' });
    if (url.pathname === '/stand') return sende(200, dateienStand(), 'text/plain');
    if (name === 'oberflaeche') {
      const gesucht = readdirSync(OBERFLAECHE).find((n) => n === teil);
      const art = ARTEN[gesucht?.split('.').at(-1)];
      return art ? sende(200, readFileSync(join(OBERFLAECHE, gesucht)), art) : nein(404, 'Nicht gefunden.');
    }

    const wunsch = url.searchParams.get('sprache');
    if (wunsch === 'de' || wunsch === 'en') {
      url.searchParams.delete('sprache');
      return sende(303, '', undefined, { Location: url.pathname.replace(/^\/+/, '/') + url.search, 'Set-Cookie': `sprache=${wunsch}; Path=/; Max-Age=31536000; SameSite=Strict; HttpOnly` });
    }
    const gewaehlt = /(?:^|; )sprache=(de|en)/.exec(anfrage.headers.cookie ?? '')?.[1];
    const hilfen = sprachhilfen(gewaehlt ?? (/^de\b/i.test(anfrage.headers['accept-language'] ?? 'de') ? 'de' : 'en'));
    if (titelSprache !== hilfen.sprache) uebersetzeBeispiel(db, (titelSprache = hilfen.sprache));

    const seiten = await ladeSeiten();
    const umgebung = { ...hilfen, db, datei, heute: heuteIn(db), beispiel: einstellung(db, 'example') === '1', firma: einstellung(db, 'firm'), stand: dateienStand(), seiten, name, url };
    const zeige = (status, inhalt) => sende(status, String(rahmen(umgebung, inhalt)));
    try {
      const seite = seiten.get(name);
      if (anfrage.method === 'POST') {
        const tu = seite?.aktionen && Object.hasOwn(seite.aktionen, teil) ? seite.aktionen[teil] : null;
        if (!tu) return nein(404, 'Nicht gefunden.');
        if (!datei.endsWith('beispiel.sqlite')) sichere(db, datei); // die tägliche Kopie, falls die App seit gestern läuft
        const roh = await lies(anfrage);
        const istFormular = anfrage.headers['content-type']?.startsWith('application/x-www-form-urlencoded');
        const ziel = await tu({ ...umgebung, roh, form: Object.fromEntries(new URLSearchParams(istFormular ? roh.toString() : '')) });
        return sende(303, '', undefined, { Location: ziel });
      }
      const ergebnis = await seite?.zeige({ ...umgebung, teil });
      if (ergebnis == null) return zeige(404, html`<h1>${hilfen.t('Diese Seite gibt es nicht.', 'There is no such page.')}</h1>`);
      if (ergebnis.csv) return sende(200, ergebnis.csv, 'text/csv; charset=utf-8', { 'Content-Disposition': `attachment; filename="${ergebnis.name}"` });
      return zeige(200, ergebnis);
    } catch (fehler) {
      if (!(fehler instanceof Hinweis)) console.error(fehler);
      const text = fehler instanceof Hinweis ? hilfen.t(...fehler.texte) : hilfen.t('Das hat nicht geklappt. Mehr dazu steht im Fenster, in dem die App läuft.', 'That did not work. The window in which the app runs says more.');
      return zeige(fehler instanceof Hinweis ? 400 : 500, html`<h1>${hilfen.t('Hier geht es nicht weiter', 'This did not work')}</h1><p class="gross">${text}</p><p><a class="knopf" href="/${name}">${hilfen.t('Zurück', 'Back')}</a></p>`);
    }
  }

  const server = createServer((anfrage, antwort) => {
    beantworte(anfrage, antwort).catch((fehler) => {
      console.error(fehler);
      if (!antwort.headersSent) antwort.writeHead(500, KOPFZEILEN);
      antwort.end();
    });
  });
  return new Promise((fertig, abbruch) => {
    server.once('error', abbruch);
    server.listen(port, '127.0.0.1', () => fertig(server));
  });
}
