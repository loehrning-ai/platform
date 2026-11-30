# Lösungen

Jede Zahl stammt aus `answers/expected.json`; die Zeilennummer steht daneben. Prüf die Zahl, nicht den Wortlaut: Claude darf eine Antwort anders formulieren und trotzdem richtig liegen. Toleranzen: ein Rückgang in Prozent innerhalb von 1 Prozentpunkt, ein Anteil innerhalb von 2 Prozentpunkten, ein Tagesmittel innerhalb von 0.5.

## Vorbereitung

| Was | Wert | Zeile |
| --- | --- | --- |
| Tabellen | {{kit.table_count}} | {{line:kit.table_count}} |
| Erster Tag | {{data.first_day}} | {{line:data.first_day}} |
| Letzter Tag | {{data.last_day}} | {{line:data.last_day}} |
| Zeilen, products | {{rows.products}} | {{line:rows.products}} |
| Zeilen, orders | {{rows.orders}} | {{line:rows.orders}} |
| Zeilen, order_lines | {{rows.order_lines}} | {{line:rows.order_lines}} |
| Zeilen, web_funnel_daily | {{rows.web_funnel_daily}} | {{line:rows.web_funnel_daily}} |
| Zeilen, meta_ads_daily | {{rows.meta_ads_daily}} | {{line:rows.meta_ads_daily}} |
| Zeilen, google_ads_daily | {{rows.google_ads_daily}} | {{line:rows.google_ads_daily}} |
| Zeilen, payments_hourly | {{rows.payments_hourly}} | {{line:rows.payments_hourly}} |
| Zeilen, stock_daily | {{rows.stock_daily}} | {{line:rows.stock_daily}} |
| Zeilen, courier_services | {{rows.courier_services}} | {{line:rows.courier_services}} |
| Zeilen, shipments | {{rows.shipments}} | {{line:rows.shipments}} |
| Zeilen, tickets | {{rows.tickets}} | {{line:rows.tickets}} |
| Zeilen, change_log | {{rows.change_log}} | {{line:rows.change_log}} |

## Schritt 1, der Rahmen

| Was | Wert | Zeile |
| --- | --- | --- |
| Erster tiefer Tag (Deutschland) | {{problem.first_low_day}} | {{line:problem.first_low_day}} |
| Deutsche Bestellungen je Tag davor | {{problem.de_per_day_base}} | {{line:problem.de_per_day_base}} |
| Deutsche Bestellungen je Tag danach | {{problem.de_per_day_after}} | {{line:problem.de_per_day_after}} |
| Rückgang in Prozent | {{problem.de_drop_pct}} | {{line:problem.de_drop_pct}} |
| Niederlande, Änderung in Prozent | {{problem.nl_change_pct}} | {{line:problem.nl_change_pct}} |
| Geräte | {{isnot.device}} fallen | {{line:isnot.device}} |
| Verkehrsquellen | {{isnot.source}} fallen | {{line:isnot.source}} |
| Gruppen, die stark fallen | {{isnot.groups_down}} | {{line:isnot.groups_down}} |
| Gruppen, die gleich bleiben | {{isnot.groups_level}} | {{line:isnot.groups_level}} |
| Packs | {{isnot.packs}}: Trekkingrucksäcke fallen, Tagesrucksäcke nicht | {{line:isnot.packs}} |

Stiefel und Zelte sind die schweren Produkte, und das Ticket vom Anfang des Falls handelt von Stiefeln. Das ist halb richtig: Es liegt am Gewicht, nicht an der Produktgruppe.

## Schritt 2, die Änderungen

| Was | Wert | Zeile |
| --- | --- | --- |
| Einträge in change_log | {{log.entries}} | {{line:log.entries}} |
| Änderungen für Deutschland oder alle im Fenster davor | {{log.de_or_all_in_window_before}} | {{line:log.de_or_all_in_window_before}} |
| Erste Änderung nach dem ersten tiefen Tag | {{log.first_after}} ({{log.first_after_source}}) | {{line:log.first_after}} |
| Kurierzeilen in change_log | {{log.courier_rows}} | {{line:log.courier_rows}} |

## Schritt 3, die Verdächtigen

Fünf Verdächtige, je mit der Zahl, die ihn widerlegen würde.

| Verdacht | Widerlegt, wenn | Zeile |
| --- | --- | --- |
| Checkout-Deploy | {{hyp.deploy.refuter}} | {{line:hyp.deploy.refuter}} |
| Kürzung des Meta-Budgets | {{hyp.meta.refuter}} | {{line:hyp.meta.refuter}} |
| Zahlungsausfall | {{hyp.payment.refuter}} | {{line:hyp.payment.refuter}} |
| Saison und Preise (Ware und Nachfrage) | {{hyp.goods_demand.refuter}} | {{line:hyp.goods_demand.refuter}} |
| Lieferversprechen | {{hyp.delivery.refuter}} | {{line:hyp.delivery.refuter}} |

Claude soll in diesem Schritt keine Abfrage ausführen.

## Schritt 4, der Test

| Was | Wert | Zeile |
| --- | --- | --- |
| Deploy | {{test.deploy}} (der Einbruch beginnt davor; die Niederlande bekamen ihn auch und fielen nicht) | {{line:test.deploy}} |
| Meta-Kürzung | {{test.meta}} ({{test.meta.share_pct}} % der verlorenen deutschen Bestellungen) | {{line:test.meta}} |
| Zahlungsausfall | {{test.payment}} ({{test.payment.share_pct}} % der verlorenen deutschen Bestellungen) | {{line:test.payment}} |
| Ware und Nachfrage | {{test.goods_demand}} (Warenkörbe {{test.goods_demand.de_carts_change_pct}} %, kein schweres Produkt ausverkauft) | {{line:test.goods_demand}} |
| Lieferung | {{test.delivery}} | {{line:test.delivery}} |
| Verdächtige, die halten | {{test.supported}} | {{line:test.supported}} |
| Pareto, erster | {{pareto.top_segment}}, {{pareto.top_share_pct}} % | {{line:pareto.top_segment}} |
| Pareto, zweiter | {{pareto.second_segment}}, {{pareto.second_share_pct}} % | {{line:pareto.second_segment}} |
| Deutsche Bestellungen über 2 kg je Tag, davor und danach | {{join.de_heavy_per_day_base}} und {{join.de_heavy_per_day_after}} ({{join.de_heavy_change_pct}} %) | {{line:join.de_heavy_change_pct}} |
| Deutsche Bestellungen bis 2 kg, Änderung in Prozent | {{join.de_light_change_pct}} | {{line:join.de_light_change_pct}} |
| Kurier-Grenze | {{join.boundary_date}}: {{courier.de_heavy_service_before}} ({{courier.de_heavy_days_before}} Tage, {{courier.de_heavy_cost_before_eur}} EUR) auf {{courier.de_heavy_service_after}} ({{courier.de_heavy_days_after}} Tage, {{courier.de_heavy_cost_after_eur}} EUR) | {{line:courier.de_heavy_valid_from}} |

Der Deploy ist die Falle: Er sitzt auf demselben Schritt und einen Tag nach dem Einbruch, und die Niederlande hatten ihn auch.

## Schritt 5, der Beweis

| Was | Wert | Zeile |
| --- | --- | --- |
| Die Kurierzeile für Österreich beginnt | {{prediction.at_valid_from}} | {{line:prediction.at_valid_from}} |
| Erster tiefer Tag Österreichs | {{prediction.at_first_low_day}} | {{line:prediction.at_first_low_day}} |
| Österreichische Bestellungen über 2 kg je Tag, davor und danach | {{prediction.at_heavy_per_day_base}} und {{prediction.at_heavy_per_day_after}} | {{line:prediction.at_heavy_per_day_after}} |
| Niederlande, Zeile erneuert am | {{prediction.nl_row_changed}} | {{line:prediction.nl_row_changed}} |
| Niederlande, Versprechen geändert | {{prediction.nl_promise_changed}} | {{line:prediction.nl_promise_changed}} |
| Die Niederlande fallen | {{prediction.nl_falls}} | {{line:prediction.nl_falls}} |
| Die Ursache liegt in | {{cause.source}} | {{line:cause.source}} |
| Gespart je Tag durch den billigeren Dienst | {{money.de_saved_eur_per_day}} EUR | {{line:money.de_saved_eur_per_day}} |
| Verlorene Bestellungen je Tag | {{money.de_lost_orders_per_day}} | {{line:money.de_lost_orders_per_day}} |
| Verlorener Umsatz je Tag | {{money.de_lost_revenue_eur_per_day}} EUR | {{line:money.de_lost_revenue_eur_per_day}} |

Die fünf Warum, je mit Tabelle und Spalte (der Wortlaut in `answers/expected.json` ist englisch):

1. {{whys.1}}
2. {{whys.2}}
3. {{whys.3}}
4. {{whys.4}}
5. {{whys.5}}

## Der Digest

| Was | Wert | Zeile |
| --- | --- | --- |
| Erste Markierung, Deutschland, Stichtag | {{digest.de_first_flag_asof}} | {{line:digest.de_first_flag_asof}} |
| Erste Markierung, Österreich, Stichtag | {{digest.at_first_flag_asof}} | {{line:digest.at_first_flag_asof}} |
| Markierungen davor | {{digest.flags_before}} | {{line:digest.flags_before}} |

## Der Connector

| Was | Wert | Zeile |
| --- | --- | --- |
| Zeilen, die der Connector holt | {{connector.rows}} | {{line:connector.rows}} |
| Zeilen, die von der CSV abweichen | {{connector.rows_differ}} | {{line:connector.rows_differ}} |

## Datenlage

Die zwei Beispiele entstehen am Morgen des {{health.main.asof|date}} aus einer Datenbank, der Exporte fehlen (`--skip`) oder deren Export gestoppt ist (`--stop`). "Frisch, fehlend, spät" zeigt die Zahl der frischen Quellen; die Zeilen darunter in `answers/expected.json` halten die anderen beiden.

| Was | Wert | Zeile |
| --- | --- | --- |
| Quellen, die der Digest prüft | {{health.sources}} | {{line:health.sources}} |
| Frisch im Hauptbeispiel | {{health.main.fresh}} | {{line:health.main.fresh}} |
| Exit-Code im Hauptbeispiel | {{health.main.exit}} | {{line:health.main.exit}} |
| Beispiel mit zwei fehlenden Quellen | {{health.missing.sample}} | {{line:health.missing.sample}} |
| Die fehlenden Tabellen | {{health.missing.tables}} | {{line:health.missing.tables}} |
| Frische Quellen dort | {{health.missing.fresh}} | {{line:health.missing.fresh}} |
| Die unsichere Markierung | {{health.missing.uncertain}} | {{line:health.missing.uncertain}} |
| Exit-Code dort | {{health.missing.exit}} | {{line:health.missing.exit}} |
| Beispiel mit gestopptem Export | {{health.stale.sample}} | {{line:health.stale.sample}} |
| Die späte Tabelle | {{health.stale.late_table}} | {{line:health.stale.late_table}} |
| Ihr letzter Tag mit Zeilen | {{health.stale.last_day}} | {{line:health.stale.last_day}} |
| Frisch, fehlend, spät | {{health.stale.fresh}} | {{line:health.stale.fresh}} |
| Exit-Code dort | {{health.stale.exit}} | {{line:health.stale.exit}} |

## Die Besprechungsnotizen

Die Transkripte erklären das menschliche Warum: Die Logistik-Runde übernahm die Laufzeit aus der Bezeichnung des Anbieters, ohne sie zu prüfen. Allein beweisen sie nichts; das beweist der Join von Bestellungen und Kurierdiensten.

| Was | Wert | Zeile |
| --- | --- | --- |
| Besprechungstranskripte | {{notes.meetings}} | {{line:notes.meetings}} |
| Die Entscheidung, Datum | {{notes.decision_date}} | {{line:notes.decision_date}} |
| Die Entscheidung, Datei | {{notes.decision_file}} | {{line:notes.decision_file}} |
| Die Entscheidung, Zeile | {{notes.decision_line_id}} | {{line:notes.decision_line_id}} |
| Tage von der Entscheidung bis zum Wechsel | {{notes.decision_lead_days}} | {{line:notes.decision_lead_days}} |
| Geplante Ersparnis am Tag, EUR | {{notes.planned_saving_eur_per_day}} | {{line:notes.planned_saving_eur_per_day}} |
| Der falsche Konsens, Datum | {{notes.wrong_consensus_date}} | {{line:notes.wrong_consensus_date}} |
| Der falsche Konsens, Zeile | {{notes.wrong_consensus_line_id}} | {{line:notes.wrong_consensus_line_id}} |
