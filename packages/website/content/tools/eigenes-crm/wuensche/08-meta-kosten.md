# Kosten von Meta einlesen
> Lies jeden Montag die Kosten und gemeldeten Verkäufe unserer Anzeigen auf Facebook und Instagram ein.

## Worauf es ankommt
- Die Abfrage heißt Insights, auf der Ebene `campaign` und mit `time_increment=monthly`. Die Werte kommen in `campaigns` und `ad_months`.
- Die App bekommt nur das Recht `ads_read`. Damit kann sie nichts anlegen und kein Budget ändern.
- Halte fest, welche Verkäufe ihr zählt, zum Beispiel Käufe nach einem Klick innerhalb von sieben Tagen. Meta kann dieselbe Kampagne auf mehrere Arten zählen.
- Der Schlüssel kommt in `.env`. Schreib dazu, wann er abläuft und wer ihn erneuert.

## So siehst du, dass es geht
- Die Kosten des letzten Monats stimmen mit dem Werbeanzeigenmanager überein, und „Werbung“ zeigt Meta neben Google Ads.

## Nachlesen
- [Ads Insights](https://developers.facebook.com/documentation/ads-commerce/marketing-api/insights), geprüft am 26. Dezember 2026
---
# Import Meta costs
> Every Monday, import the costs and claimed sales of our ads on Facebook and Instagram.

## What matters
- The request is called Insights, at the level `campaign` and with `time_increment=monthly`. The values go into `campaigns` and `ad_months`.
- The app only gets the permission `ads_read`. With it, it cannot create anything or change a budget.
- Write down which sales you count, for example purchases within seven days of a click. Meta can count the same campaign in several ways.
- The key goes into `.env`. Note when it expires and who renews it.

## How to see that it works
- Last month’s costs match Meta Ads Manager, and “Ads” shows Meta beside Google Ads.

## Read more
- [Ads Insights](https://developers.facebook.com/documentation/ads-commerce/marketing-api/insights), checked on 26 December 2026
