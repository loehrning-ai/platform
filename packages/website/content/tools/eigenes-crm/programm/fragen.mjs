/**
 * Fragen aus fragen/: jede .sql-Datei ist eine Frage. Sie läuft in einem eigenen
 * Prozess, nur lesend und höchstens fünf Sekunden, damit eine falsche Abfrage
 * weder die Daten noch die App trifft.
 */
import { execFile } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Hinweis } from './csv.mjs';
import { ORDNER, fuehreAus, oeffneLesend } from './daten.mjs';

const HOECHSTENS = 500; // Zeilen je Antwort

/** Alle Fragen. Der Wortlaut steht in den ersten Zeilen: "-- Frage: ..." und "-- Question: ..." */
export function fragen() {
  const ordner = join(ORDNER, 'fragen');
  return readdirSync(ordner)
    .filter((name) => /^[\p{L}\p{N}_-]+\.sql$/u.test(name))
    .sort()
    .map((name) => {
      const sql = readFileSync(join(ordner, name), 'utf8');
      const id = name.slice(0, -4);
      const zeile = (wort) => new RegExp(`^--\\s*${wort}:\\s*(.+)$`, 'im').exec(sql)?.[1].trim();
      const de = zeile('Frage') ?? zeile('Question') ?? id;
      return { id, titel: [de, zeile('Question') ?? de], sql: sql.replace(/^--\s*(Frage|Question):.*\r?\n/gim, '').trim() };
    });
}

function pruefe(sql) {
  const nackt = sql.replace(/'(?:[^']|'')*'|"[^"]*"|--[^\n]*|\/\*[\s\S]*?\*\//g, ' ').trim();
  if (!/^(select|with)\b/i.test(nackt)) throw new Hinweis('Eine Frage beginnt mit SELECT oder WITH. Alles andere führt die App nicht aus.', 'A question starts with SELECT or WITH. The app does not run anything else.');
  if (/;\s*\S/.test(nackt)) throw new Hinweis('In einer Datei steht nur eine Abfrage.', 'A file holds one query only.');
}

export function beantworte(id, { datei, heute, ohneNamen = false }) {
  const frage = fragen().find((f) => f.id === id);
  if (!frage) throw new Hinweis('Diese Frage gibt es nicht.', 'There is no such question.');
  pruefe(frage.sql);
  return new Promise((fertig, abbruch) => {
    const auftrag = JSON.stringify({ sql: frage.sql, datei, heute, ohneNamen });
    const kind = execFile(process.execPath, [fileURLToPath(import.meta.url), '--ausfuehren'], { timeout: 5000, killSignal: 'SIGKILL', maxBuffer: 20 * 1024 * 1024, windowsHide: true }, (fehler, aus) => {
      if (fehler?.killed) return abbruch(new Hinweis('Die Abfrage dauert länger als fünf Sekunden und wurde beendet.', 'The query took longer than five seconds and was stopped.'));
      const antwort = fehler ? { fehler: fehler.message } : JSON.parse(aus);
      if (antwort.fehler) return abbruch(new Hinweis(`Die Abfrage läuft nicht: ${antwort.fehler}`, `The query does not run: ${antwort.fehler}`));
      return fertig({ frage, ...antwort });
    });
    kind.stdin.end(auftrag);
  });
}

// Der eigene Prozess: liest den Auftrag, schreibt die Antwort.
if (process.argv[2] === '--ausfuehren') {
  const { sql, datei, heute, ohneNamen } = JSON.parse(readFileSync(0, 'utf8'));
  try {
    const alle = fuehreAus(oeffneLesend(datei, ohneNamen), sql, heute);
    console.log(JSON.stringify({ zeilen: alle.slice(0, HOECHSTENS), anzahl: alle.length }));
  } catch (fehler) {
    console.log(JSON.stringify({ fehler: fehler.message }));
  }
}
