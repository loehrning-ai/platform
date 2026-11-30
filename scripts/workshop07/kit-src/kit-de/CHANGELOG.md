# Änderungen am Kit

## 30.11.2026, klarere Wörter und ein neuer Ursachenbogen

- Daten und Zahlen sind unverändert. Der Ursachenbogen (`paper/rca-sheet.md`) folgt jetzt den fünf Schritten und hat ein Feld für den Tag der Entscheidung, und jedes Feld nennt seine Zeile in der Lösung; überall gelten dieselben Wörter: Morgen-Check und Morgenbericht, Datenstand, Alarm, Signal an den Zeitplan, Quellenplan, Regelkarte und Bogen für deinen eigenen Fall, und die Dateinamen bleiben.

## 30.11.2026, Datenstand und Besprechungstranskripte

- Die Daten und jede frühere Zahl sind unverändert; alles Folgende kommt dazu.
- Der Morgen-Check `tools/daily_digest.py` beginnt mit dem Datenstand: jede der {{health.sources}} Tabellen da oder fehlend, ihr letzter Tag, gestern gegen das Übliche. Ein Alarm, dessen Segment eine fehlende oder zu späte Tabelle braucht, heißt unsicher, und die Betreffzeile trägt den schlimmsten Zustand. `--alert-exit` macht daraus ein Signal an den Zeitplan.
- `tools/build_db.py` kennt `--skip` und `--stop`, damit das Kit einen fehlenden oder gestoppten Export ohne andere Daten zeigen kann. Zwei neue Beispiele entstehen daraus.
- `notes/` enthält {{notes.meetings}} erfundene Besprechungstranskripte, mit Rollen statt Namen; `prompts/meetings.md` liest sie nach Schritt 5, `prompts/on-alert.md` übergibt einen Alarm an Claude.
- Neu: `CONNECT.md` und der Quellenplan `paper/strata-plan.md`. `SCHEDULING.md` beschreibt den Weg eines Alarms; der Befehl für Claude Code ist aus der Dokumentation der Hersteller zusammengesetzt und wurde nicht ausgeführt.
- `tools/check_kit.py` prüft auch die zwei neuen Beispiele, jedes Signal an den Zeitplan und die Daten der Besprechungstranskripte gegen `courier_services` und `change_log`; die zweite Zählung prüft die neuen Zahlen in `answers/expected.json`.

## 29.11.2026, erste Ausgabe

- Kit von Workshop 07 (Ursachen mit KI finden) für die Sitzung am 10.12.2026. Alle Daten sind erfunden; Code und Texte wurden für diesen Kurs geschrieben.
- Ein Generator mit festem Seed schrieb die {{kit.table_count}} CSV-Dateien. Seed {{data.seed}}; beide Ausgaben enthalten dieselben Bytes.
- Reihenfolge der Arbeit: Zuerst wurden die Zielbänder festgelegt (wie weit Deutschland fällt, wie weit sich die Niederlande bewegen dürfen, wie groß die Spitze des Pareto ist, wann der erste Alarm des Morgen-Checks kommt). Danach wurden die Seeds {{data.seed_range}} gegen die Bänder probiert: {{data.seed_fits}} passen, und Seed {{data.seed}} liegt der Mitte jedes Bandes am nächsten. Der Seed wurde nach den Bändern gesucht, nie die Bänder nach dem Seed.
- Zwei weitere Zählungen stimmen mit `answers/expected.json` überein: eine zweite Zählung mit schlichten Schleifen, die mit dem Generator nur den CSV-Leser teilt, und das SQL in `answers/solution.sql`, das `tools/check_kit.py` auf deinem Rechner ausführt.
- Skripte: `build_db.py`, `daily_digest.py`, `check_kit.py` und eine Mock-Werbe-API. Python 3.9 oder neuer, ohne Zusatzpakete. `check_kit.py` lief durch auf Python 3.9.6 (die Version, die macOS mit den Kommandozeilenwerkzeugen mitbringt) und auf Python 3.13. Python 3.9 erreichte am 31.10.2025 das Ende seiner Unterstützung; eine neuere Version ist besser.
- Noch nicht geprüft: wie der Morgenbericht als HTML in Apple Mail und in Gmail im Web aussieht; ob die Code-Sandbox von Claude Desktop `sqlite3` hat (jeder Prompt trägt den csv-Ausweg); ob Setup und die fünf Schritte in die Nutzungsgrenzen des kostenlosen Claude-Plans passen; ein Lauf unter Windows.
