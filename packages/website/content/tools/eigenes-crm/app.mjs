/**
 * Startet das CRM:  node app.mjs
 *   --beispiel   eigene Datenbank mit der erfundenen Firma, Port 4322, zum Ausprobieren von Änderungen
 *   --oeffnen    öffnet danach den Browser
 */
const [haupt, neben] = process.versions.node.split('.').map(Number);
if (haupt < 22 || (haupt === 22 && neben < 13)) {
  console.error(`Diese App braucht Node.js 22.13 oder neuer. Hier läuft ${process.version}. Die aktuelle LTS-Version gibt es auf https://nodejs.org`);
  process.exit(1);
}

const { join } = await import('node:path');
const { rmSync } = await import('node:fs');
const { spawn } = await import('node:child_process');
const { DATEI, ORDNER, oeffne, sichere } = await import('./programm/daten.mjs');
const { starte } = await import('./programm/server.mjs');

try {
  process.loadEnvFile(join(ORDNER, '.env'));
} catch {
  // Ohne .env gelten die Vorgaben.
}

const beispiel = process.argv.includes('--beispiel');
const datei = beispiel ? join(ORDNER, 'daten', 'beispiel.sqlite') : DATEI;
const port = beispiel ? 4322 : Number(process.env.PORT) || 4321;
if (beispiel) rmSync(datei, { force: true });

const db = oeffne(datei, Intl.DateTimeFormat().resolvedOptions().locale.startsWith('de') ? 'de' : 'en');
if (!beispiel) sichere(db, datei);

const server = await starte({ db, datei, port }).catch((fehler) => {
  if (fehler.code !== 'EADDRINUSE') throw fehler;
  console.error(`Auf http://localhost:${port} läuft schon etwas, vielleicht diese App. Einen anderen Port trägst du in .env ein: PORT=4400`);
  process.exit(1);
});
const adresse = `http://localhost:${port}`;
console.log(`Das CRM läuft auf ${adresse}\nZum Beenden: Strg+C in diesem Fenster (Mac: Control+C).`);

if (process.argv.includes('--oeffnen')) {
  const [befehl, ...rest] = { win32: ['cmd', '/c', 'start', '', adresse], darwin: ['open', adresse] }[process.platform] ?? ['xdg-open', adresse];
  spawn(befehl, rest, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
    server.closeAllConnections();
  });
}
