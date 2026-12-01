# Datenwörterbuch

Erfundene Übungsdaten von Sivec Outdoor d.o.o., einem ausgedachten Onlineshop für Trail- und Wanderausrüstung in Skopje, der nach Deutschland (DE), Österreich (AT) und in die Niederlande (NL) verkauft. Keine Zeile steht für eine echte Person, Bestellung oder Firma. Daten stehen als JJJJ-MM-TT, Uhrzeiten sind Ortszeit, Geld ist in EUR.

Zehn Tabellen, je eine CSV-Datei. Jeder Block nennt die Plattform, für die die Tabelle steht, was eine Zeile ist und die Spalten.

## Zählregeln

- Lade die CSV-Dateien mit Python in eine SQLite-Datenbank (sqlite3; fehlt es, das csv-Modul).
- Das Übliche eines Tages: das Mittel desselben Wochentags in den {{rules.baseline_weeks}} Wochen davor.
- Erster Tag des Einbruchs: der erste Tag unter {{rules.low_day_pct}} % seines Üblichen.
- Vorher und nachher: die Tage vom ersten Tag des Einbruchs bis {{data.last_day}} gegen dieselben Wochentage der {{rules.baseline_weeks}} Wochen vor dem ersten Tag des Einbruchs. Sind die Niederlande der Vergleich, nimm dieselben Tage wie für Deutschland.
- Gewicht einer Bestellung: die Summe über ihre Zeilen von qty mal weight_g des Produkts. Gewichtsklassen: up_to_2kg und over_2kg, getrennt bei {{rules.weight_split_g}} g.
- Pareto: der Anteil jedes Segments an den Bestellungen, die alle Segmente mit Verlust zusammen verloren haben.
- Produktgruppe: Eine Bestellung zählt einmal in jeder Gruppe, in der sie eine Zeile hat. Eine Gruppe fällt stark, wenn sie um mehr als {{rules.down_pct|abs}} % fällt, und wenig, wenn sie um höchstens {{rules.level_pct|abs}} % fällt.
- Urteile: widerlegt, wenn der Verdacht keine der verlorenen Bestellungen erklärt. Klein, wenn es ihn wirklich gab und er Bestellungen gekostet hat, er aber höchstens {{rules.small_share_pct}} % davon erklärt, auch wenn seine Gegenzahl auftaucht; nenn den größten Anteil, den er erklären kann.

## products

Plattform: Shop (Produktliste) (erfunden). Eine Zeile: ein Produkt; {{rows.products}} Produkte in sechs Gruppen.

| Spalte | Bedeutung |
| --- | --- |
| product_id | P01 bis P24 |
| name | erfundener Produktname |
| group | boots, tents, packs, jackets, poles oder socks |
| weight_g | Versandgewicht mit Karton, in Gramm |
| price_eur | Listenpreis |

## orders

Plattform: Shop (Bestellungen) (erfunden). Eine Zeile: eine Bestellung.

| Spalte | Bedeutung |
| --- | --- |
| order_id | O-100001 und weiter |
| created_at | Datum und Uhrzeit der Bestellung |
| country | DE, AT oder NL |
| device | mobile, desktop oder tablet |
| source | Verkehrsquelle: meta, google, organic, direct oder email |
| total_eur | Bestellwert |
| customer_ref | erfundene Kundennummer wie C-00001; nirgends ein Name |

## order_lines

Plattform: Shop (Bestellzeilen) (erfunden). Eine Zeile: ein Produkt in einer Bestellung.

| Spalte | Bedeutung |
| --- | --- |
| order_id | die Bestellung |
| product_id | das Produkt |
| qty | Stück |
| unit_price_eur | Preis je Stück |

## web_funnel_daily

Plattform: Webanalyse (erfunden). Eine Zeile: ein Tag, Land, Gerät und Quelle; ohne Gewicht und ohne Produkt.

| Spalte | Bedeutung |
| --- | --- |
| date | Tag |
| country | DE, AT oder NL |
| device | mobile, desktop oder tablet |
| source | Verkehrsquelle |
| sessions | Besuche |
| carts | Besuche mit etwas im Warenkorb |
| shipping_step | Warenkörbe, die den Versand-Schritt erreichten |
| payment_step | Warenkörbe, die den Versand-Schritt passierten und zur Zahlung kamen |
| purchases_tracked | Käufe, die das Analysewerkzeug sah (es verliert ein paar) |

## meta_ads_daily

Plattform: Werbeplattform Meta (erfunden). Eine Zeile: ein Tag, eine Kampagne und ein Land.

| Spalte | Bedeutung |
| --- | --- |
| date | Tag |
| campaign | erfundener Kampagnenname |
| country | DE, AT oder NL |
| spend_eur | Ausgaben |
| impressions | Anzeigenaufrufe |
| clicks | Klicks |
| purchases_reported | Käufe, die die Plattform für sich beansprucht |

## google_ads_daily

Plattform: Werbeplattform Google (erfunden). Eine Zeile: ein Tag, eine Kampagne und ein Land.

| Spalte | Bedeutung |
| --- | --- |
| date | Tag |
| campaign | erfundener Kampagnenname |
| country | DE, AT oder NL |
| spend_eur | Ausgaben |
| impressions | Anzeigenaufrufe |
| clicks | Klicks |
| conversions_reported | Käufe, die die Plattform für sich beansprucht |

## payments_hourly

Plattform: Zahlungsanbieter (erfunden). Eine Zeile: eine Stunde und ein Land.

| Spalte | Bedeutung |
| --- | --- |
| date | Tag |
| hour | Stunde des Tages, 0 bis 23 |
| country | DE, AT oder NL |
| attempts | Zahlungsversuche |
| failed | gescheiterte Versuche |

## stock_daily

Plattform: Lager (erfunden). Eine Zeile: ein Produkt an einem Tag.

| Spalte | Bedeutung |
| --- | --- |
| date | Tag |
| product_id | das Produkt |
| on_hand | Stück im Lager in Skopje |

## tickets

Plattform: Kundenservice (erfunden). Eine Zeile: ein Kundenticket.

| Spalte | Bedeutung |
| --- | --- |
| ticket_id | T-0001 und weiter |
| created_at | Datum und Uhrzeit |
| country | DE, AT oder NL |
| category | erfundene Kategorie, zum Beispiel delivery_time_question |
| subject | Betreffzeile |
| body | Text in der Sprache der Kundschaft |
| body_en | derselbe Text auf Englisch |
| customer_email | reservierte .example-Adresse, nie eine echte |

## change_log

Plattform: Änderungsliste (was das Team aufgeschrieben hat) (erfunden). Eine Zeile: eine Änderung, die jemand aufgeschrieben hat.

| Spalte | Bedeutung |
| --- | --- |
| change_id | CH-01 und weiter |
| changed_at | Datum und Uhrzeit |
| source | deploy, price_list, meta_ads, google_ads oder payment; eine Zeile, die du selbst ergänzt, darf eine andere Quelle nennen, etwa courier |
| scope | DE, AT, NL oder all |
| text | was sich änderte |
