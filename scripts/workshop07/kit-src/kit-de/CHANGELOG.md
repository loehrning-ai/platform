# Änderungsprotokoll

## 30.11.2026, Datenlage und Besprechungsnotizen

- Die Daten und jede frühere Zahl sind unverändert; alles Folgende kommt dazu.
- `tools/daily_digest.py` beginnt mit der Datenlage: jede der {{health.sources}} Tabellen da oder fehlend, ihr letzter Tag, gestern gegen das Übliche. Eine Markierung, deren Segment eine fehlende oder späte Tabelle braucht, heißt unsicher, und die Betreffzeile trägt den schlimmsten Zustand. `--alert-exit` macht daraus einen Exit-Code für einen Zeitplaner.
- `tools/build_db.py` kennt `--skip` und `--stop`, damit das Kit einen fehlenden oder gestoppten Export ohne andere Daten zeigen kann. Zwei neue Beispiele entstehen daraus.
- `notes/` enthält {{notes.meetings}} erfundene Besprechungstranskripte, mit Rollen statt Namen; `prompts/meetings.md` liest sie nach Schritt 5, `prompts/on-alert.md` übergibt einen Alarm an Claude.
- Neu: `CONNECT.md` und `paper/strata-plan.md`. `SCHEDULING.md` beschreibt den Weg eines Alarms; der Befehl für Claude Code ist aus der Dokumentation der Hersteller zusammengesetzt und wurde nicht ausgeführt.
- `tools/check_kit.py` prüft auch die zwei neuen Beispiele, jeden Exit-Code und die Daten der Besprechungsnotizen gegen `courier_services` und `change_log`; die zweite Zählung prüft die neuen Zahlen in `answers/expected.json`.

## 29.11.2026, erste Ausgabe

- Kit von Workshop 07 (Ursachen mit KI finden) für die Sitzung am 10.12.2026. Alle Daten sind erfunden; Code und Texte wurden für diesen Kurs geschrieben.
- Ein Generator mit festem Seed schrieb die {{kit.table_count}} CSV-Dateien. Seed {{data.seed}}; beide Ausgaben enthalten dieselben Bytes.
- Reihenfolge der Arbeit: Zuerst wurden die Zielbänder festgelegt (wie weit Deutschland fällt, wie weit sich die Niederlande bewegen dürfen, wie groß die Spitze des Pareto ist, wann die erste Digest-Markierung kommt). Danach wurden die Seeds {{data.seed_range}} gegen die Bänder probiert: {{data.seed_fits}} passen, und Seed {{data.seed}} liegt der Mitte jedes Bandes am nächsten. Der Seed wurde nach den Bändern gesucht, nie die Bänder nach dem Seed.
- Zwei weitere Zählungen stimmen mit `answers/expected.json` überein: eine zweite Zählung mit einfachen Schleifen, die mit dem Generator nur den CSV-Leser teilt, und das SQL in `answers/solution.sql`, das `tools/check_kit.py` auf deinem Rechner ausführt.
- Werkzeuge: `build_db.py`, `daily_digest.py`, `check_kit.py` und eine Mock-Werbe-API. Python 3.9 oder neuer, nur Standardbibliothek. `check_kit.py` lief durch auf Python 3.9.6 (die Version, die macOS mit den Kommandozeilenwerkzeugen mitbringt) und auf Python 3.13. Python 3.9 erreichte am 31.10.2025 das Ende seiner Unterstützung; eine neuere Version ist besser.
- Noch nicht geprüft: wie das Digest-HTML in Apple Mail und in Gmail im Web aussieht; ob die Code-Sandbox von Claude Desktop `sqlite3` hat (jeder Prompt trägt den csv-Ausweg); ob Setup und die fünf Schritte in die Nutzungsgrenzen des Free-Tarifs passen; ein Lauf unter Windows.
