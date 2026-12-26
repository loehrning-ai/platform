# Kosten aus Google Ads einlesen
> Lies jeden Montag die Kosten und Verkäufe unserer Kampagnen in Google Ads ein.

## Worauf es ankommt
- Die Werte kommen je Kampagne und Monat in `campaigns` und `ad_months`, danach zeigt die Seite „Werbung“ sie von selbst.
- Kosten liefert Google in Millionstel der Währung (`cost_micros`), also durch 1.000.000 teilen.
- Der Zugang hängt am Google-Cloud-Projekt: Schalte dort die Google Ads API ein und beantrage „Explorer access“. Ein Developer Token ist seit September 2026 nicht mehr nötig.
- Die App liest nur. Damit eine Bestellung zu einer Kampagne gehört, muss euer Shop die angeklickte Kampagne mitspeichern.

## So siehst du, dass es geht
- Die Kosten des letzten Monats stimmen auf den Euro mit der Anzeige in Google Ads überein.

## Nachlesen
- [Berichte abfragen](https://developers.google.com/google-ads/api/docs/reporting/overview) und [Zugang ohne Developer Token](https://developers.google.com/google-ads/api/docs/api-policy/developer-token), geprüft am 26. Dezember 2026
---
# Import Google Ads costs
> Every Monday, import the costs and sales of our Google Ads campaigns.

## What matters
- The values go into `campaigns` and `ad_months` by campaign and month. The page “Ads” then shows them by itself.
- Google reports costs in millionths of the currency (`cost_micros`), so divide by 1,000,000.
- Access belongs to the Google Cloud project: enable the Google Ads API there and apply for “Explorer access”. A developer token has not been needed since September 2026.
- The app only reads. For an order to belong to a campaign, your shop has to store the campaign that was clicked.

## How to see that it works
- Last month’s costs match what Google Ads shows, to the euro.

## Read more
- [Reporting](https://developers.google.com/google-ads/api/docs/reporting/overview) and [Access without a developer token](https://developers.google.com/google-ads/api/docs/api-policy/developer-token), checked on 26 December 2026
