# Umsatz nach BigQuery laden
> Lade unsere Bestellungen jede Nacht nach BigQuery, damit wir sie mit anderen Zahlen vergleichen können.

## Worauf es ankommt
- Nur was für die Auswertung nötig ist: Kundennummer, Datum, Betrag, Warengruppe. Namen und Adressen bleiben hier.
- Leg das Dataset in der EU an. Der Ort lässt sich danach nicht mehr ändern.
- Jede Nacht die ganze Tabelle ersetzen ist bei wenigen tausend Zeilen einfacher und sicherer als nur Neues anzuhängen.
- Das Konto, das lädt, darf nur in dieses eine Dataset schreiben.

## So siehst du, dass es geht
- Zahl der Zeilen und Summe sind in BigQuery und unter „Bestellungen“ gleich. Diesen Vergleich macht das Programm nach jedem Laden selbst.

## Nachlesen
- [Daten in BigQuery laden](https://docs.cloud.google.com/bigquery/docs/batch-loading-data) und [Orte in BigQuery](https://docs.cloud.google.com/bigquery/docs/locations), geprüft am 26. Dezember 2026
---
# Load revenue into BigQuery
> Load our orders into BigQuery every night so that we can compare them with other numbers.

## What matters
- Only what the report needs: customer number, date, amount, product group. Names and addresses stay here.
- Create the dataset in the EU. Its location cannot be changed afterwards.
- With a few thousand rows, replacing the whole table every night is simpler and safer than adding only what is new.
- The account that loads may only write to this one dataset.

## How to see that it works
- The number of rows and the total are the same in BigQuery and under “Orders”. The program makes this comparison itself after each load.

## Read more
- [Load data into BigQuery](https://docs.cloud.google.com/bigquery/docs/batch-loading-data) and [BigQuery locations](https://docs.cloud.google.com/bigquery/docs/locations), checked on 26 December 2026
