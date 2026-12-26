# Bestellungen von selbst einlesen
> Unsere Warenwirtschaft legt jede Nacht eine Datei mit Bestellungen ab. Lies sie morgens von selbst ein.

## Worauf es ankommt
- Die Prüfung gibt es schon: `programm/einlesen.mjs`. Das neue Programm benutzt sie und rät nicht neu.
- Neue Bestellungen mit bekanntem Kunden kommen hinein. Alles andere bleibt liegen, bis jemand entscheidet, und steht morgens als Zahl auf der Seite „Eigene Daten“.
- Die Bestellnummer muss in der Datei stehen. Dann schadet es nicht, wenn eine Datei zweimal kommt.
- Kommt keine neue Datei, muss das auffallen. Sonst rechnet die Anrufliste mit alten Zahlen.

## So siehst du, dass es geht
- Du startest es zweimal hintereinander mit derselben Datei, und beim zweiten Mal kommt keine Bestellung dazu.
---
# Import orders automatically
> Our inventory system saves a file with orders every night. Import it by itself in the morning.

## What matters
- The checks already exist: `programm/einlesen.mjs`. The new program uses them and does not guess again.
- New orders with a known customer go in. Everything else waits for a person to decide and appears as a number on the page “Your data” in the morning.
- The file has to contain the order number. Then it does no harm if a file arrives twice.
- If no new file arrives, somebody has to notice. Otherwise the call list works with old numbers.

## How to see that it works
- You start it twice in a row with the same file, and the second time no order is added.
