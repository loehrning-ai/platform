# Lösungen

Jede Zahl stammt aus der Lösung `answers/expected.json`; die Zeilennummer steht daneben. Prüf die Zahl, nicht den Wortlaut: Claude darf eine Antwort anders formulieren und trotzdem richtig liegen. Toleranzen: ein Rückgang in Prozent innerhalb von 1 Prozentpunkt, ein Anteil innerhalb von 2 Prozentpunkten, ein Tagesmittel innerhalb von 0,5.

## Schritt 1, die Daten und das Problem (`prompts/step1.md`)

Geladen:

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

Das Problem:

| Was | Wert | Zeile |
| --- | --- | --- |
| Erster Tag des Einbruchs (Deutschland) | {{problem.first_low_day}} | {{line:problem.first_low_day}} |
| Deutsche Bestellungen je Tag davor | {{problem.de_per_day_base|num}} | {{line:problem.de_per_day_base}} |
| Deutsche Bestellungen je Tag danach | {{problem.de_per_day_after|num}} | {{line:problem.de_per_day_after}} |
| Rückgang in Prozent | {{problem.de_drop_pct|num}} | {{line:problem.de_drop_pct}} |
| Niederlande, Änderung in Prozent | {{problem.nl_change_pct|num}} | {{line:problem.nl_change_pct}} |
| Geräte | alle drei fallen: Mobil {{isnot.device_change_pct.mobile|num}} %, Desktop {{isnot.device_change_pct.desktop|num}} %, Tablet {{isnot.device_change_pct.tablet|num}} % | {{line:isnot.device_change_pct.mobile}} |
| Verkehrsquellen | {{isnot.source|word}} fallen | {{line:isnot.source}} |
| Gruppen, die stark fallen (um mehr als {{rules.down_pct|abs}} %) | {{isnot.groups_down|word}} | {{line:isnot.groups_down}} |
| Gruppen, die wenig fallen (um höchstens {{rules.level_pct|abs}} %, während ganz Deutschland um {{problem.de_drop_pct|num}} % fällt) | {{isnot.groups_level|word}} | {{line:isnot.groups_level}} |
| Rucksäcke, nach Produkt | {{isnot.packs|word}}: Trekkingrucksäcke {{isnot.packs_trekking_change_pct|num}} %, Tagesrucksäcke {{isnot.packs_daypack_change_pct|num}} % | {{line:isnot.packs_trekking_change_pct}} |

Eine Bestellung zählt einmal in jeder Gruppe, in der sie eine Zeile hat (Zählregeln im Datenwörterbuch); anders gezählt, etwa nur nach der schwersten Zeile, ergeben sich andere Zahlen je Gruppe. Stiefel und Zelte sind die schweren Produkte, und das Ticket {{planted.ticket_id}}, das Claude in Schritt 3 lesen darf, handelt von Stiefeln. Das ist halb richtig: Es liegt am Gewicht, nicht an der Produktgruppe.

## Schritt 2, die Änderungen (`prompts/step2.md`)

| Was | Wert | Zeile |
| --- | --- | --- |
| Einträge in change_log | {{log.entries}} | {{line:log.entries}} |
| Änderungen für Deutschland oder alle im Fenster davor | {{log.de_or_all_in_window_before}} | {{line:log.de_or_all_in_window_before}} |
| Erste Änderung nach dem ersten Tag des Einbruchs | {{log.first_after}} ({{log.first_after_source}}) | {{line:log.first_after}} |
| Kurier-Einträge in change_log | {{log.courier_rows}} | {{line:log.courier_rows}} |

## Schritt 3, die Verdächtigen (`prompts/step3.md`)

Fünf Verdächtige, je mit der Zahl, die ihn ausschließen würde.

| Verdacht | Ausgeschlossen, wenn | Zeile |
| --- | --- | --- |
| Shop-Update | der Einbruch beginnt vor dem {{suspects.deploy_date|date}}, und die Niederlande fallen nicht | {{line:hyp.deploy.refuter}} |
| Kürzung des Meta-Budgets | deutsche leichte Pakete fallen viel weniger als schwere | {{line:hyp.meta.refuter}} |
| Zahlungsausfall | der Einbruch dauert über den {{suspects.payment_date|date}} hinaus | {{line:hyp.payment.refuter}} |
| Saison und Preise (Ware und Nachfrage) | deutsche Warenkörbe fallen um weniger als {{rules.fall_pct|abs}} Prozent, und kein schwerer Artikel ist ausverkauft | {{line:hyp.goods_demand.refuter}} |
| Lieferversprechen | deutsche Bestellungen über 2 kg ändern sich bei valid_from nicht | {{line:hyp.delivery.refuter}} |

Claude soll in diesem Schritt keine Abfrage ausführen.

## Schritt 4, der Test (`prompts/step4.md`)

| Was | Wert | Zeile |
| --- | --- | --- |
| Shop-Update | {{test.deploy|word}} (der Einbruch beginnt davor; die Niederlande bekamen es auch und fielen nicht) | {{line:test.deploy}} |
| Meta-Kürzung | {{test.meta|word}}: sie erklärt höchstens {{test.meta.share_pct|num}} % der verlorenen deutschen Bestellungen; jede Schätzung weit unter einem Viertel mit dem Urteil klein ist richtig. „Als Hauptursache widerlegt“ mit einem Anteil unter {{rules.small_share_pct}} % ist dieselbe Antwort: Die Kürzung gab es, sie hat ein paar Bestellungen gekostet, darum erscheint ihre Gegenzahl, und sie bleibt klein | {{line:test.meta}} |
| Zahlungsausfall | {{test.payment|word}} ({{test.payment.share_pct|num}} % der verlorenen deutschen Bestellungen; „als Hauptursache widerlegt“ mit diesem Anteil ist dieselbe Antwort) | {{line:test.payment}} |
| Ware und Nachfrage | {{test.goods_demand|word}} (Warenkörbe {{test.goods_demand.de_carts_change_pct|num}} %, kein schweres Produkt ausverkauft) | {{line:test.goods_demand}} |
| Lieferung | {{test.delivery|word}} | {{line:test.delivery}} |
| Verdächtige, die halten | {{test.supported|word}} | {{line:test.supported}} |
| Pareto, erster | {{pareto.top_segment}}, {{pareto.top_share_pct|num}} % | {{line:pareto.top_segment}} |
| Pareto, zweiter | {{pareto.second_segment}}, {{pareto.second_share_pct|num}} % | {{line:pareto.second_segment}} |
| Deutsche Bestellungen über 2 kg je Tag, davor und danach | {{join.de_heavy_per_day_base|num}} und {{join.de_heavy_per_day_after|num}} ({{join.de_heavy_change_pct|num}} %) | {{line:join.de_heavy_change_pct}} |
| Deutsche Bestellungen bis 2 kg, Änderung in Prozent | {{join.de_light_change_pct|num}} | {{line:join.de_light_change_pct}} |
| Kurier-Grenze | {{join.boundary_date}}: {{courier.de_heavy_service_before}} ({{courier.de_heavy_days_before|word}} Tage, {{courier.de_heavy_cost_before_eur|num}} EUR) auf {{courier.de_heavy_service_after}} ({{courier.de_heavy_days_after|word}} Tage, {{courier.de_heavy_cost_after_eur|num}} EUR) | {{line:courier.de_heavy_valid_from}} |

Das Shop-Update ist die Falle: Es betrifft denselben Kaufschritt und kam einen Tag nach dem Beginn des Einbruchs, und die Niederlande bekamen es auch.

## Schritt 5, der Beweis (`prompts/step5.md`)

| Was | Wert | Zeile |
| --- | --- | --- |
| Der Kurier-Tarif für Österreich gilt ab | {{prediction.at_valid_from}} | {{line:prediction.at_valid_from}} |
| Erster Tag des Einbruchs in Österreich | {{prediction.at_first_low_day}} | {{line:prediction.at_first_low_day}} |
| Österreichische Bestellungen über 2 kg je Tag, davor und danach | {{prediction.at_heavy_per_day_base|num}} und {{prediction.at_heavy_per_day_after|num}} | {{line:prediction.at_heavy_per_day_after}} |
| Niederlande, Zeile erneuert am | {{prediction.nl_row_changed}} | {{line:prediction.nl_row_changed}} |
| Niederlande, Versprechen geändert | {{prediction.nl_promise_changed|word}} | {{line:prediction.nl_promise_changed}} |
| Die Niederlande fallen | {{prediction.nl_falls|word}} | {{line:prediction.nl_falls}} |
| Niederländische Bestellungen über 2 kg, dieselben Tage wie Deutschland, Änderung in Prozent | {{prediction.nl_heavy_change_pct_de_days|num}} | {{line:prediction.nl_heavy_change_pct_de_days}} |
| Dasselbe über die Tage Österreichs (ab {{prediction.at_valid_from}}), Änderung in Prozent | {{prediction.nl_heavy_change_pct|num}} | {{line:prediction.nl_heavy_change_pct}} |
| Niederländische Bestellungen über 2 kg, über diese Tage verloren (Pareto) | {{pareto.nl_over_2kg_lost|num}} | {{line:pareto.nl_over_2kg_lost}} |
| Die Ursache liegt in | {{cause.source}} | {{line:cause.source}} |
| Gespart je Tag durch den günstigeren Kurier-Tarif, bei den Paketen über 2 kg nach dem Wechsel | {{money.de_saved_eur_per_day}} EUR | {{line:money.de_saved_eur_per_day}} |
| Verlorene deutsche Bestellungen über 2 kg je Tag | {{money.de_lost_orders_per_day|num}} | {{line:money.de_lost_orders_per_day}} |
| Verlorener Umsatz je Tag | {{money.de_lost_revenue_eur_per_day}} EUR | {{line:money.de_lost_revenue_eur_per_day}} |

## Die Besprechungstranskripte (`prompts/meetings.md`)

Die Transkripte erklären das menschliche Warum: Die Logistik-Runde übernahm die Lieferzeit aus der Bezeichnung des Anbieters, ohne sie zu prüfen. Allein beweisen sie nichts; das beweisen die Bestellungen, verknüpft mit den Kurier-Tarifen.

| Was | Wert | Zeile |
| --- | --- | --- |
| Besprechungstranskripte | {{notes.meetings}} | {{line:notes.meetings}} |
| Die Entscheidung, Datum | {{notes.decision_date}} | {{line:notes.decision_date}} |
| Die Entscheidung, Datei | {{notes.decision_file}} | {{line:notes.decision_file}} |
| Die Entscheidung, Zeile | {{notes.decision_line_id}} | {{line:notes.decision_line_id}} |
| Tage von der Entscheidung bis zum Wechsel | {{notes.decision_lead_days}} | {{line:notes.decision_lead_days}} |
| Geplante Ersparnis am Tag, Deutschland und Österreich zusammen, EUR | {{notes.planned_saving_eur_per_day}} | {{line:notes.planned_saving_eur_per_day}} |
| Gemessene Ersparnis am Tag für dieselben zwei Länder, EUR | {{money.de_at_saved_eur_per_day}} (Deutschland {{money.de_saved_eur_per_day}}, Österreich {{money.at_saved_eur_per_day}}) | {{line:money.de_at_saved_eur_per_day}} |
| Der falsche Konsens, Datum | {{notes.wrong_consensus_date}} | {{line:notes.wrong_consensus_date}} |
| Der falsche Konsens, Zeile | {{notes.wrong_consensus_line_id}} | {{line:notes.wrong_consensus_line_id}} |

Die fünf Warum, je mit Tabelle und Spalte (die englische Fassung steht in `answers/expected.json`, Zeile {{line:whys.1}} bis {{line:whys.5}}):

1. Bestellungen über 2 kg brechen im Versand-Schritt ab, leichte nicht (orders, order_lines, products; web_funnel_daily.shipping_step und payment_step).
2. Seit dem {{courier.de_heavy_valid_from|date}} zeigt der Versand-Schritt für sie {{courier.de_heavy_days_after|word}} Tage statt {{courier.de_heavy_days_before|word}} (courier_services.days_min, days_max; Support-Ticket {{planted.ticket_id}}).
3. Der Kurier-Tarif für Pakete über 2 kg wurde auf den günstigeren umgestellt, {{courier.de_heavy_cost_saving_eur|num}} EUR weniger je Paket (courier_services.cost_eur, valid_from).
4. Der Wechsel steht in keinem Änderungsprotokoll, nur im Kurier-Portal (change_log hat keine Kurier-Zeile).
5. Niemand legt jeden Morgen Lieferanten- und Vertragsdaten neben die Bestellungen (es gibt keinen solchen Check; der Morgen-Check ist die Abhilfe).

## Lauf ohne Kurierdaten (prompts/withheld.md)

Der Lauf ohne Kurierdaten bekommt kein courier_services und kein shipments. Richtig: Das Lieferversprechen höchstens als Vermutung, sein Urteil offen, zusammen mit dem fehlenden Kurier-Export, der es klären würde (die Kurier-Tarife mit valid_from und die Pakete je Tarif). Falsch: eine Ursache, als sicher genannt, vor allem das Shop-Update ({{test.deploy|word}} in Schritt 4).

## Bekannte Ursachen (prompts/on-alert.md, Regel 7)

Für den Alarm vom {{digest.de_first_flag_asof}} sollte Claudes vorgeschlagener Eintrag für `known-causes.md` diese Werte enthalten. Er bleibt ein Vorschlag, bis ein Mensch die Ursache bestätigt und einträgt. An diesem Morgen darf Claude nur die Zeilen vor dem {{alert.asof|date}} nutzen (`prompts/on-alert.md`). Deshalb zählt der Beweis die zwei Alarmtage gegen das Übliche (derselbe Wochentag in den {{rules.baseline_weeks}} Wochen davor), nicht das Pareto aus Schritt 4 ({{pareto.top_share_pct|num}} %), das Zeilen bis zum {{data.last_day|date}} braucht.

| Was | Wert | Zeile |
| --- | --- | --- |
| Erster Tag des Einbruchs | {{problem.first_low_day}} | {{line:problem.first_low_day}} |
| Segment | {{pareto.top_segment}} | {{line:pareto.top_segment}} |
| Quelle der Ursache | {{cause.source}} | {{line:cause.source}} |
| Kurier-Tarif vorher und nachher | {{courier.de_heavy_service_before}} und {{courier.de_heavy_service_after}} | {{line:courier.de_heavy_service_after}} |
| Gültig ab | {{courier.de_heavy_valid_from}} | {{line:courier.de_heavy_valid_from}} |
| Deutsche Bestellungen über 2 kg an den zwei Alarmtagen, üblich und gekommen | {{alert.de_heavy_usual|num}} und {{alert.de_heavy_seen}} ({{alert.de_heavy_short|num}} zu wenig) | {{line:alert.de_heavy_short}} |
| Anteil am Fehlbetrag aller Segmente an diesen zwei Tagen | {{alert.share_pct|num}} % | {{line:alert.share_pct}} |

Die Änderungsliste hat keine Kurier-Zeile, deshalb fügt die vorgeschlagene Zeile für `change_log` eine hinzu, mit dem Datum {{courier.de_heavy_valid_from}}. Beim nächsten Alarm, Österreich am {{digest.at_first_flag_asof}}, prüft Claude diesen Eintrag zuerst: dieselbe Gewichtsklasse und ein Kurier-Tarif, der an einem bekannten Tag beginnt.

## Der Morgen-Check

| Was | Wert | Zeile |
| --- | --- | --- |
| Erster Alarm, Deutschland, Stichtag | {{digest.de_first_flag_asof}} | {{line:digest.de_first_flag_asof}} |
| Erster Alarm, Österreich, Stichtag | {{digest.at_first_flag_asof}} | {{line:digest.at_first_flag_asof}} |
| Alarme davor | {{digest.flags_before}} | {{line:digest.flags_before}} |

## Datenstand

Die zwei Beispiele entstehen am Morgen des {{health.main.asof|date}} aus einer Datenbank, der Exporte fehlen (`--skip`) oder deren Export gestoppt ist (`--stop`). "Aktuell, fehlend, zu spät" zeigt die Zahl der aktuellen Tabellen; die Zeilen darunter in `answers/expected.json` halten die anderen beiden.

| Was | Wert | Zeile |
| --- | --- | --- |
| Tabellen, die der Morgen-Check prüft | {{health.sources}} | {{line:health.sources}} |
| Aktuell im Hauptbeispiel | {{health.main.fresh}} | {{line:health.main.fresh}} |
| Signal an den Zeitplan im Hauptbeispiel | {{health.main.exit}} | {{line:health.main.exit}} |
| Beispiel mit zwei fehlenden Tabellen | {{health.missing.sample}} | {{line:health.missing.sample}} |
| Die fehlenden Tabellen | {{health.missing.tables}} | {{line:health.missing.tables}} |
| Aktuelle Tabellen dort | {{health.missing.fresh}} | {{line:health.missing.fresh}} |
| Der unsichere Alarm | {{health.missing.uncertain}} | {{line:health.missing.uncertain}} |
| Signal an den Zeitplan dort | {{health.missing.exit}} | {{line:health.missing.exit}} |
| Beispiel mit gestopptem Export | {{health.stale.sample}} | {{line:health.stale.sample}} |
| Die späte Tabelle | {{health.stale.late_table}} | {{line:health.stale.late_table}} |
| Ihr letzter Tag mit Zeilen | {{health.stale.last_day}} | {{line:health.stale.last_day}} |
| Aktuell, fehlend, zu spät | {{health.stale.fresh}} | {{line:health.stale.fresh}} |
| Signal an den Zeitplan dort | {{health.stale.exit}} | {{line:health.stale.exit}} |

## Die Werbe-API (prompts/connector.md)

| Was | Wert | Zeile |
| --- | --- | --- |
| Zeilen, die das Skript von der API holt | {{connector.rows}} | {{line:connector.rows}} |
| Zeilen, die von der CSV abweichen | {{connector.rows_differ}} | {{line:connector.rows_differ}} |
