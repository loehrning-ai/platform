# Änderungsprotokoll

## 29.11.2026, erste Ausgabe

- Kit von Workshop 07 (Ursachen mit KI finden) für die Sitzung am 10.12.2026. Alle Daten sind erfunden; Code und Texte wurden für diesen Kurs geschrieben.
- Ein Generator mit festem Seed schrieb die {{kit.table_count}} CSV-Dateien. Seed {{data.seed}}; beide Ausgaben enthalten dieselben Bytes.
- Reihenfolge der Arbeit: Zuerst wurden die Zielbänder festgelegt (wie weit Deutschland fällt, wie weit sich die Niederlande bewegen dürfen, wie groß die Spitze des Pareto ist, wann die erste Digest-Markierung kommt). Danach wurden die Seeds {{data.seed_range}} gegen die Bänder probiert: {{data.seed_fits}} passen, und Seed {{data.seed}} liegt der Mitte jedes Bandes am nächsten. Der Seed wurde nach den Bändern gesucht, nie die Bänder nach dem Seed.
- Zwei weitere Zählungen stimmen mit `answers/expected.json` überein: eine zweite Zählung mit einfachen Schleifen, die mit dem Generator nur den CSV-Leser teilt, und das SQL in `answers/solution.sql`, das `tools/check_kit.py` auf deinem Rechner ausführt.
- Werkzeuge: `build_db.py`, `daily_digest.py`, `check_kit.py` und eine Mock-Werbe-API. Python 3.9 oder neuer, nur Standardbibliothek. `check_kit.py` lief durch auf Python 3.9.6 (die Version, die macOS mit den Kommandozeilenwerkzeugen mitbringt) und auf Python 3.13. Python 3.9 erreichte am 31.10.2025 das Ende seiner Unterstützung; eine neuere Version ist besser.
- Noch nicht geprüft: wie das Digest-HTML in Apple Mail und in Gmail im Web aussieht; ob die Code-Sandbox von Claude Desktop `sqlite3` hat (jeder Prompt trägt den csv-Ausweg); ob Setup und die fünf Schritte in die Nutzungsgrenzen des Free-Tarifs passen; ein Lauf unter Windows.
