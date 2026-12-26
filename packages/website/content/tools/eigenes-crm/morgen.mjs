/**
 * Die Nachricht am Morgen: wen heute anrufen und warum.
 *   node morgen.mjs              zeigt sie nur
 *   node morgen.mjs --senden     schickt sie an den Slack-Kanal, dessen Webhook-Adresse in .env steht
 */
import { join } from 'node:path';
import { DATEI, ORDNER, einstellung, heuteIn, oeffneLesend } from './programm/daten.mjs';
import { sprachhilfen } from './programm/sprache.mjs';
import { anrufliste, grund } from './seiten/anrufen.mjs';

try {
  process.loadEnvFile(join(ORDNER, '.env'));
} catch {
  // Ohne .env gibt es keine Adresse, dann wird die Nachricht nur gezeigt.
}

const sprache = process.env.SPRACHE === 'en' ? 'en' : 'de';
const hilfen = sprachhilfen(sprache);
const { t } = hilfen;
const db = oeffneLesend(DATEI);
const heute = heuteIn(db);
const liste = anrufliste(db, heute);
// In Slack haben &, < und > eine eigene Bedeutung: https://docs.slack.dev/messaging/formatting-message-text
const slack = (text) => String(text ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const nachricht = [
  `*${t('Heute anrufen', 'Call today')}, ${hilfen.wochentag(heute)}*`,
  ...liste.slice(0, 10).map((z) => `• *${slack(z.name)}*${z.contact ? `, ${slack(z.contact)}` : ''}: ${z.gruende.map((g) => slack(grund(g, hilfen))).join(' ')}`),
  liste.length === 0 && t('Heute muss niemand angerufen werden.', 'Nobody needs a call today.'),
  liste.length > 10 && t(`Und ${liste.length - 10} weitere im CRM.`, `And ${liste.length - 10} more in the CRM.`),
  einstellung(db, 'example') === '1' && t('_Firma und Daten sind erfunden._', '_The company and its data are invented._'),
].filter(Boolean).join('\n');

console.log(nachricht);

if (!process.argv.includes('--senden')) {
  console.log(t('\nNicht gesendet. Mit --senden geht die Nachricht an Slack.', '\nNot sent. Use --senden to send the message to Slack.'));
} else {
  const adresse = process.env.SLACK_WEBHOOK_URL ?? '';
  if (!adresse.startsWith('https://hooks.slack.com/')) {
    console.error(t('\nIn .env fehlt SLACK_WEBHOOK_URL. So bekommst du die Adresse: wuensche/04-slack-am-morgen.md', '\nSLACK_WEBHOOK_URL is missing in .env. How to get it: wuensche/04-slack-am-morgen.md'));
    process.exit(1);
  }
  const antwort = await fetch(adresse, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: nachricht }), signal: AbortSignal.timeout(15_000) });
  if (!antwort.ok) {
    console.error(t(`\nSlack hat abgelehnt: ${antwort.status} ${await antwort.text()}`, `\nSlack refused: ${antwort.status}`));
    process.exit(1);
  }
  console.log(t('\nGesendet.', '\nSent.'));
}
