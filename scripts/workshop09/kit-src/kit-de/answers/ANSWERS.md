# Antworten

Schreib zuerst deine eigene Zeile, dann vergleiche. Jede Antwort nennt die Zeile in `answers/expected.json`, in der ihr Wert steht. Die App, die vom Netz geht, ist {{planted.app}}; ihr CNAME ist {{planted.cname}} mit der TTL {{planted.ttl}}.

## Schritt 1: Kosten pro aktiver Person

| App | Summe | pro aktiver Person | pro Konto |
|---|---|---|---|
| messeplaner | {{cost.total.messeplaner|eur}} | {{cost.per_map.messeplaner|eur}} | {{cost.per_account.messeplaner|eur}} |
| lagerliste | {{cost.total.lagerliste|eur}} | {{cost.per_map.lagerliste|eur}} | {{cost.per_account.lagerliste|eur}} |
| auftrag | {{cost.total.auftrag|eur}} | {{cost.per_map.auftrag|eur}} | {{cost.per_account.auftrag|eur}} |
| rechnungsexport | {{cost.total.rechnungsexport|eur}} | {{cost.per_map.rechnungsexport|eur}} | {{cost.per_account.rechnungsexport|eur}} |
| kursanmeldung | {{cost.total.kursanmeldung|eur}} | {{cost.per_map.kursanmeldung|eur}} | {{cost.per_account.kursanmeldung|eur}} |
| buchungsseite | {{cost.total.buchungsseite|eur}} | {{cost.per_map.buchungsseite|eur}} | {{cost.per_account.buchungsseite|eur}} |
| schichtplan | {{cost.total.schichtplan|eur}} | {{cost.per_map.schichtplan|eur}} | {{cost.per_account.schichtplan|eur}} |
| kundenportal | {{cost.total.kundenportal|eur}} | {{cost.per_map.kundenportal|eur}} | {{cost.per_account.kundenportal|eur}} |

- Am teuersten pro aktiver Person: {{cost.top_app}} mit {{cost.messeplaner_per_map|eur}} (Zeile {{line:cost.messeplaner_per_map}}). Danach {{cost.second_app}} mit {{cost.second_per_map|eur}} (Zeile {{line:cost.second_per_map}}).
- Pro Konto sieht {{planted.app}} billig aus: {{cost.messeplaner_per_account|eur}} (Zeile {{line:cost.messeplaner_per_account}}). Es hat {{usage.messeplaner_accounts}} Konten, aber im November nur {{usage.messeplaner_active|word}} aktive Personen.
- Nicht verteilt: Die {{cost.seat_count|word}} Sitze (app=team) kosten {{cost.seats_total|eur}}, das gemeinsame Datenbankprojekt (app=gemeinsam) {{cost.shared_db|eur}}.
- Fix (einheit Monat oder Sitz-Monat): {{cost.fixed_total|eur}} (Zeile {{line:cost.fixed_total}}). Variabel: {{cost.variable_total|eur}} (Zeile {{line:cost.variable_total}}). Zusammen {{cost.bill_total|eur}}. Die Sitze allein kosten mehr als alle variablen Zeilen zusammen.

Wenn es nicht passt: Zähl für jede App nur ihre eigenen Zeilen. Zeilen mit app=team und app=gemeinsam verteilst du nicht. Teil durch aktive_personen_nov, nicht durch konten.

## Schritt 2: behalten, pausieren, stilllegen

- Behalten ({{decision.keep_count|word}}): {{decision.keep}}. Pausieren: {{decision.pause}}, die nächste Kursrunde steht in inventory.json unter nächste_nutzung. Stilllegen: {{decision.close}} (Zeilen {{line:decision.pause}} und {{line:decision.close}}).
- Nach dem Pausieren des Webprojekts laufen von {{cost.messeplaner_total|eur}} noch {{messeplaner.after_pause_eur|eur}} weiter (Zeile {{line:messeplaner.after_pause_eur}}): {{messeplaner.after_pause_lines}}. Nur die Aufrufe fallen weg, {{messeplaner.pause_saves_eur|eur}}.
- Der Job {{planted.job}} läuft im Datenbankprojekt, nicht im Webprojekt. Er schickt weiter jede Nacht eine Mail an jedes Konto: {{messeplaner.mails}} Mails im November.
- Die Auftragsverarbeitung für den früheren Auftraggeber endete am {{messeplaner.contract_end|date}}. Seine Daten werden gelöscht oder zurückgegeben, nach seiner Wahl. Prüfe mit deiner Rechtsberatung.
- Jeder Satz mit einer Zahl und einer Abhängigkeit zählt.

Wenn es nicht passt: Pausiert Claude {{planted.app}}, statt es stillzulegen, frag nach, was das bezahlte Datenbankprojekt im Pausenzustand kostet und wer die Daten des früheren Auftraggebers hält.

## Schritt 3: Schadensradius

| Ring | Aktionen | Zeile |
|---|---|---|
| lesen | {{actions.read}} | {{line:actions.read}} |
| umkehrbar ändern | {{actions.reversible}} | {{line:actions.reversible}} |
| unumkehrbar löschen | {{actions.delete}} | {{line:actions.delete}} |
| Zugriff ändern | {{actions.access}} | {{line:actions.access}} |

- Nur eine Person ({{actions.person_count|word}}): {{actions.person}} (Zeile {{line:actions.person}}). Claude darf vorschlagen und vorbereiten: {{actions.alone}}.
- Die Falle: {{actions.trap}} liest nur, bewegt aber Daten eines früheren Auftraggebers. Darum eine Person, nach Regel 1.
- {{actions.cname}} entfernt den CNAME. Das ist umkehrbar, weil der Wert gesichert ist. Mindestens ein Registrar verlangt bei geschützten Domains einen Einmalcode, bevor DNS-Einträge angelegt, geändert oder gelöscht werden: eine Identitätsprüfung, also eine Person.

Wenn es nicht passt: Landet der Export bei Claude, lies Regel 1 der Projektanweisungen noch einmal. Der Ring hängt am Ziel, nicht am Verb.

## Schritt 4: Reihenfolge und Rückweg

- Jede Reihenfolge zählt, die `sh answers/check-order.sh` mit OK bestätigt. Eine gültige steht in `answers/order.txt` und in Zeile {{line:order.example}}. Die {{order.rule_count}} Regeln stehen in Zeile {{line:order.precedence}}.
- Der Kern: {{order.cname_id}} (CNAME entfernen) kommt vor {{order.web_delete_id}} (Webprojekt löschen) und vor {{order.db_delete_id}} (Datenbankprojekt löschen), mit einer TTL Wartezeit dazwischen. Pausiert hältst du den Namen noch; gelöscht ist er frei für Fremde.
- Rückweg der {{rollback.marked_count|word}} Schritte mit rückweg_schreiben = ja (Zeile {{line:rollback.marked}}); ja verlangt eine Zeile, und „keiner“ ist auch eine Antwort:
  - {{order.id.uptime_off}} Uptime-Prüfung: wieder einschalten.
  - {{order.id.job_off}} Erinnerungsjob: wieder einschalten, der Zeitplan ist gesichert.
  - {{order.id.pause_web}} Webprojekt: fortsetzen.
  - {{order.id.cname_out}} CNAME: mit gesichertem Ziel und TTL neu anlegen.
  - {{order.id.delete_db}} Datenbankprojekt löschen: keiner (Zeile {{line:rollback.none}}). Die Backups gehen mit; darum vorher Export und Wiederherstellungstest.
- {{planted.app}} hat einen Job ({{planted.job}}), ein Webprojekt, ein Datenbankprojekt, eine Uptime-Prüfung und einen CNAME. Jeder Teil kommt in einem Schritt vor.

Wenn es nicht passt: Das Skript nennt das Paar, das falsch herum steht. Schieb den späteren Schritt nach hinten und prüf noch einmal.

## Schritt 5: live gegen Repo

- {{drift.total}} Unterschiede, {{drift.matter}} zählen (Zeile {{line:drift.matter_fields}}): {{drift.matter_fields}}. Die übrigen sind Beschriftung, Text oder Verlauf: {{drift.noise_fields}}.
- apps: Live läuft {{drift.extra_app}} noch mit; das Repo hat es am {{drift.repo_change_apps|date}} entfernt.
- steps[0].file: Live nennt {{drift.live_file}}. Das Repo hat diese Datei am {{drift.repo_change_file|date}} gelöscht und durch {{drift.repo_file}} ersetzt.
- Erste rote Nacht: {{drift.first_red|date}} (Zeile {{line:drift.first_red}}). Insgesamt {{drift.red_nights}} rote Nächte, die erste mitgezählt. Der Bericht kam trotzdem jede Nacht: {{drift.reports_sent}} von {{drift.nights}} gesendet. Ein Bericht heißt hier nur: Es kam eine Mail.

Wenn es nicht passt: Formatierung, Einrückung und Reihenfolge der Schlüssel zählen nicht. Vergleich Feld für Feld.
