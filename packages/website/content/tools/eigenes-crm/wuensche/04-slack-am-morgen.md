# Morgens eine Nachricht in Slack
> Schick mir jeden Werktag um 8 Uhr in Slack, wen ich anrufen soll und warum.

## Worauf es ankommt
- Die Nachricht gibt es schon: `node morgen.mjs` zeigt sie, `node morgen.mjs --senden` schickt sie ab.
- Leg in Slack eine App mit einem Incoming Webhook an und wähle den Kanal. Die Adresse ist ein Geheimnis und kommt als `SLACK_WEBHOOK_URL` in `.env`.
- In der Nachricht stehen Kundennamen. Nimm einen Kanal, in dem nur Leute sind, die sie sehen dürfen.
- Die Uhrzeit stellt dein Computer ein: unter Windows die Aufgabenplanung, auf dem Mac launchd. Er muss dann eingeschaltet sein.

## So siehst du, dass es geht
- Erst zeigen lassen, dann einmal von Hand senden. Am nächsten Werktag kommt sie um 8 Uhr von selbst.

## Nachlesen
- [Incoming Webhooks in Slack](https://docs.slack.dev/messaging/sending-messages-using-incoming-webhooks), geprüft am 26. Dezember 2026
---
# A message in Slack every morning
> Send me a Slack message at 8 every working day saying who I should call and why.

## What matters
- The message already exists: `node morgen.mjs` shows it, `node morgen.mjs --senden` sends it.
- Create an app with an incoming webhook in Slack and choose the channel. The address is a secret and goes into `.env` as `SLACK_WEBHOOK_URL`.
- The message contains customer names. Choose a channel with only people who may see them.
- Your computer keeps the time: Task Scheduler on Windows, launchd on a Mac. It has to be switched on.

## How to see that it works
- Look at it first, then send it once by hand. On the next working day it arrives at 8 by itself.

## Read more
- [Incoming webhooks in Slack](https://docs.slack.dev/messaging/sending-messages-using-incoming-webhooks), checked on 26 December 2026
