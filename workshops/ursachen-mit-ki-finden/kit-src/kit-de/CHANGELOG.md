# Änderungen am Kit

## 02.12.2026, Datenbank verbunden, kurze Fragen, ein Briefing am Morgen

- Die Daten sind unverändert. Claude liest jetzt eine Datenbank statt angehängter Dateien: `python3 tools/build_db.py` baut `sivec.db` einmal, DBHub {{claude.dbhub_version}} liest sie nur lesend (`START-HERE.md`).
- `project-instructions.md` erklärt in fünf Abschnitten das Geschäft, die Daten, die Zählweise, das Vorgehen und das Morgenbriefing. Die Prompts sind kurz, höchstens zwanzig Wörter; neu sind `prompts/look.md`, `prompts/morning.md`, `prompts/morning-11-04.md`, `prompts/morning-11-11.md`, `prompts/dig-in.md`, `prompts/confirm-cause.md` und `prompts/my-setup.md`.
- Das Morgenbriefing fragst du direkt bei Claude im Projekt ab. Eine optionale lokale Aufgabe nutzt dieselben Regeln und dieselbe Datenbank (`SCHEDULING.md`). Das Berichtsprogramm und die nachgebaute Werbe-API sind entfallen. `examples/` zeigt drei Beispiele, keine Claude-Mitschnitte.
- `answers/ANSWERS.md`, `YOUR-DATA.md`, `CONNECT.md`, `METHODS.md` und die datierten Fakten (`sources-2026-12-02.md`) sind angepasst. In `answers/expected.json` sind die Schlüssel der entfallenen Teile weg.

## 30.11. und 01.12.2026, bekannte Ursachen, Transkripte, klarere Texte

- Neu kamen `known-causes.md`, {{notes.meetings}} erfundene Besprechungstranskripte in `notes/`, die Prüfung des Datenstands, `CONNECT.md`, `YOUR-DATA.md` und die Nur-Lese-Einstellung `tools/dbhub.toml` dazu; die Vorlagen zum Ausfüllen von Hand sind entfallen. Die Daten blieben unverändert.

## 29.11.2026, erste Ausgabe

- Kit von Workshop 07 (Ursachen mit KI finden) für die Sitzung am 10.12.2026. Alle Daten sind erfunden; Code und Texte wurden für diesen Kurs geschrieben.
- Ein Generator mit festem Seed schrieb die {{kit.table_count}} CSV-Dateien. Seed {{data.seed}}; beide Ausgaben enthalten dieselben Bytes.
- Reihenfolge der Arbeit: Zuerst wurden die Zielbänder festgelegt (wie weit Deutschland fällt, wie weit sich die Niederlande bewegen dürfen, wie groß die Spitze des Pareto ist, wann der erste Alarm des Morgenbriefings kommt). Danach wurden die Seeds {{data.seed_range|word}} gegen die Bänder probiert: {{data.seed_fits}} passen, und Seed {{data.seed}} liegt der Mitte jedes Bandes am nächsten. Der Seed wurde nach den Bändern gesucht, nie die Bänder nach dem Seed.
- Zwei weitere Zählungen stimmen mit `answers/expected.json` überein: eine zweite Zählung mit schlichten Schleifen, die mit dem Generator nur den CSV-Leser teilt, und das SQL in `answers/solution.sql`.
- Noch nicht geprüft: ein Lauf unter Windows.
