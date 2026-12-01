# Änderungen am Kit

## 01.12.2026, sechs kurze Prompts und eine Seite für deine eigenen Daten

- Die Daten und die Zahlen sind unverändert; jede Zeile in `answers/expected.json` bleibt, wo sie war. Die Live-Prompts sind kurz (etwa 50 bis 75 Wörter) und enden je auf einem Ergebnis. Das Laden der Daten ist jetzt der erste Satz von `prompts/step1.md`; der alte Vorbereitungs-Prompt ist weg. Die fünf Warum sind von Schritt 5 nach `prompts/meetings.md` gewandert, der auch nach der geplanten gegen die gemessene Ersparnis fragt.
- Die Regeln der langen Prompts stehen jetzt an zwei Stellen, die jeder Chat hat: in `project-instructions.md` (fünf Regeln: Vorhersage zuerst, Urteile, ein Transkript zeigt eine Entscheidung, Österreich bleibt bis Schritt 5 verdeckt, vor Schritt 4 keine Ursache) und im neuen Abschnitt „Zählregeln“ in `data/data-dictionary.md` (erster Tag des Einbruchs, vorher und nachher, Gewicht einer Bestellung, Pareto, das Urteil klein, die Ersparnis). `prompts/withheld-data-dictionary.md` hat denselben Abschnitt ohne die Kurier-Zeilen.
- `START-HERE.md` ist eine Seite: drei Schritte, was du siehst, und „Mehr“ mit einer Zeile je Datei. Der Weg über Claude Code steht jetzt in `CONNECT.md`. Neu: `YOUR-DATA.md`, sechs Schritte für den Anfang mit deinen eigenen Daten. `answers/ANSWERS.md` folgt der Reihenfolge der Prompts und nennt jede Prompt-Datei.

## 01.12.2026, robustere Werkzeuge und klarere Schritte

- Die Daten und die Zahlen sind unverändert. `tools/build_db.py` prüft jede Datei beim Laden (Kodierung, Trennzeichen, Spalten, Daten, Zahlen, doppelte Kennungen), nennt Datei und Zeile in einem Satz und lässt das alte `sivec.db`, wie es war; eine leere Zelle ist NULL; ein laufendes DBHub sieht einen Neubau. `tools/daily_digest.py` beurteilt an einem Morgen ohne aktuelle Daten keine Bewegung, schreibt seine Konsole in der Sprache des Kits, gibt {{health.exit.failed}}, wenn `--send` nicht senden konnte, und nennt die Tabelle, die den Stichtag setzt. Die Mock-API startet sofort und hält bei Strg+C und bei kill an. `tools/check_kit.py` probiert die Werkzeuge auch mit kaputten Eingaben. `SCHEDULING.md`: Pfade in Anführungszeichen, ein Protokoll für launchd und ein `alarm.sh`, das seinen eigenen PATH setzt, `ANTHROPIC_API_KEY` braucht, eine Antwort nur behält, wenn Claude Erfolg hatte, und einen Tag zum Ausprobieren nimmt. START-HERE nennt den Weg für jede Claude-App, einen neuen Chat für den Lauf ohne Kurierdaten und für den Alarm, und `answers/ANSWERS.md`.

## 30.11.2026, bekannte Ursachen und eine Datenbank, die nur lesen darf

- Daten und Zahlen sind unverändert. Neu: `known-causes.md`, die Claude bei jedem Alarm zuerst liest (`prompts/on-alert.md` bekommt Regel 7, einen Vorschlag für einen Eintrag, den ein Mensch bestätigt), `prompts/own-morning-check.md` für deinen eigenen Betrieb und `tools/dbhub.toml`, die `sivec.db` über DBHub {{claude.dbhub_version}} nur lesend anschließt (geprüft am 30.11.2026; nie `--dsn` allein); die Vorlagen zum Ausfüllen von Hand sind entfallen, Claude schreibt jede Vorhersage auf, bevor es abfragt; START-HERE hat sieben Schritte; die letzte Zeile des Morgenberichts heißt "Erst die Vorhersage, dann die Abfrage.", und sein Date-Header nennt 07:15, die Zeit des Zeitplans; die datierten Fakten stehen jetzt in `sources-2026-11-30.md`.

## 30.11.2026, klarere Wörter

- Daten und Zahlen sind unverändert. Überall gelten dieselben Wörter: Morgen-Check und Morgenbericht, Datenstand, Alarm, Signal an den Zeitplan, und die Dateinamen bleiben.

## 30.11.2026, Datenstand und Besprechungstranskripte

- Die Daten und jede frühere Zahl sind unverändert; alles Folgende kommt dazu.
- Der Morgen-Check `tools/daily_digest.py` beginnt mit dem Datenstand: jede der {{health.sources}} Tabellen da oder fehlend, ihr letzter Tag, gestern gegen das Übliche. Ein Alarm, dessen Segment eine fehlende oder zu späte Tabelle braucht, heißt unsicher, und die Betreffzeile trägt den schlimmsten Zustand. `--alert-exit` macht daraus ein Signal an den Zeitplan.
- `tools/build_db.py` kennt `--skip` und `--stop`, damit das Kit einen fehlenden oder gestoppten Export ohne andere Daten zeigen kann. Zwei neue Beispiele entstehen daraus.
- `notes/` enthält {{notes.meetings}} erfundene Besprechungstranskripte, mit Rollen statt Namen; `prompts/meetings.md` liest sie nach Schritt 5, `prompts/on-alert.md` übergibt einen Alarm an Claude.
- Neu: `CONNECT.md`. `SCHEDULING.md` beschreibt den Weg eines Alarms; der Befehl für Claude Code ist aus der Dokumentation der Hersteller zusammengesetzt und wurde nicht ausgeführt.
- `tools/check_kit.py` prüft auch die zwei neuen Beispiele, jedes Signal an den Zeitplan und die Daten der Besprechungstranskripte gegen `courier_services` und `change_log`; die zweite Zählung prüft die neuen Zahlen in `answers/expected.json`.

## 29.11.2026, erste Ausgabe

- Kit von Workshop 07 (Ursachen mit KI finden) für die Sitzung am 10.12.2026. Alle Daten sind erfunden; Code und Texte wurden für diesen Kurs geschrieben.
- Ein Generator mit festem Seed schrieb die {{kit.table_count}} CSV-Dateien. Seed {{data.seed}}; beide Ausgaben enthalten dieselben Bytes.
- Reihenfolge der Arbeit: Zuerst wurden die Zielbänder festgelegt (wie weit Deutschland fällt, wie weit sich die Niederlande bewegen dürfen, wie groß die Spitze des Pareto ist, wann der erste Alarm des Morgen-Checks kommt). Danach wurden die Seeds {{data.seed_range|word}} gegen die Bänder probiert: {{data.seed_fits}} passen, und Seed {{data.seed}} liegt der Mitte jedes Bandes am nächsten. Der Seed wurde nach den Bändern gesucht, nie die Bänder nach dem Seed.
- Zwei weitere Zählungen stimmen mit `answers/expected.json` überein: eine zweite Zählung mit schlichten Schleifen, die mit dem Generator nur den CSV-Leser teilt, und das SQL in `answers/solution.sql`, das `tools/check_kit.py` auf deinem Rechner ausführt.
- Skripte: `build_db.py`, `daily_digest.py`, `check_kit.py` und eine Mock-Werbe-API. Python 3.9 oder neuer, ohne Zusatzpakete. `check_kit.py` lief durch auf Python 3.9.6 (die Version, die macOS mit den Kommandozeilenwerkzeugen mitbringt) und auf Python 3.13. Python 3.9 erreichte am 31.10.2025 das Ende seiner Unterstützung; eine neuere Version ist besser.
- Noch nicht geprüft: wie der Morgenbericht als HTML in Apple Mail und in Gmail im Web aussieht; ob die Code-Sandbox von Claude Desktop `sqlite3` hat (jeder Prompt trägt den csv-Ausweg); ob Setup und die fünf Schritte in die Nutzungsgrenzen des kostenlosen Claude-Plans passen; ein Lauf unter Windows.
