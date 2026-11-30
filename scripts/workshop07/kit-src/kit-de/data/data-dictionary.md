# Datenwörterbuch

Erfundene Übungsdaten von Sivec Outdoor d.o.o., einem ausgedachten Onlineshop für Trail- und Wanderausrüstung in Skopje, der nach Deutschland (DE), Österreich (AT) und in die Niederlande (NL) verkauft. Keine Zeile steht für eine echte Person, Bestellung oder Firma. Daten stehen als JJJJ-MM-TT, Uhrzeiten sind Ortszeit, Geld ist in EUR.

{{kit.table_count}} Tabellen, je eine CSV-Datei in `data/`. Jeder Block nennt die Plattform, für die die Tabelle steht, was eine Zeile ist und die Spalten.

Neben den Tabellen enthält `notes/` {{notes.meetings}} erfundene Besprechungstranskripte als reinen Text: eine Zeile je Wortbeitrag mit Uhrzeit und Rolle, nie mit Namen. Sie sind keine Tabellen. Lies sie als Hinweis darauf, was entschieden wurde, nie als Beweis dafür, was passiert ist.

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

## courier_services

Plattform: Kurierportal (erfunden). Eine Zeile: ein Kurier-Tarif für ein Land und eine Gewichtsklasse, gültig ab einem Datum.

| Spalte | Bedeutung |
| --- | --- |
| service_id | CS-01 und weiter |
| country | DE, AT oder NL |
| weight_band | up_to_2kg oder over_2kg (Grenze bei {{rules.weight_split_g}} g) |
| service_name | erfundener Name des Tarifs |
| days_min | versprochene Tage, schnellster Fall |
| days_max | versprochene Tage, langsamster Fall |
| cost_eur | Kosten je Paket für den Shop |
| valid_from | erster Tag, an dem der Tarif gilt |
| valid_to | letzter Tag, an dem er galt; leer, solange er gilt |

## shipments

Plattform: Kurierportal (Pakete) (erfunden). Eine Zeile: eine versandte Bestellung.

| Spalte | Bedeutung |
| --- | --- |
| order_id | die Bestellung |
| service_id | der genutzte Tarif |
| shipped_on | Tag, an dem das Paket losging |
| delivered_on | Tag der Ankunft; leer, solange es unterwegs ist |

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
| source | deploy, price_list, meta_ads, google_ads oder payment |
| scope | DE, AT, NL oder all |
| text | was sich änderte |
