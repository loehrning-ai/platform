# Hier starten

Sivec Outdoor ist ein erfundener Onlineshop, der plötzlich weniger Bestellungen aus Deutschland bekommt. Mit diesem Kit findest du mit Claude heraus, warum, in fünf Schritten und den Besprechungen, sechs kurzen Prompts, wie im Workshop. Alle Daten sind erfunden; häng hier nie deine eigenen Kundendaten an.

1. Projekt: Leg in claude.ai ein Projekt an (in jedem Plan, im kostenlosen bis {{claude.free_projects}}), füg den Text von `project-instructions.md` als Anweisungen ein und leg `known-causes.md` ins Projektwissen. Wenn du willst, schalte den Skill `ursachen-pruefen` ein (Schritte in `METHODS.md`); die Prompts funktionieren auch ohne ihn.
2. Dateien: Öffne einen Chat im Projekt und häng die {{kit.data_files}} Dateien aus `data/` an: die {{kit.table_count}} CSV-Tabellen und `data/data-dictionary.md`, das Datenwörterbuch mit den Zählregeln.
3. Prompts: Füg `prompts/step1.md` ein und lies die Antwort, dann genauso `prompts/step2.md` bis `prompts/step5.md`. Zuletzt häng die {{notes.meetings}} Transkripte aus `notes/` an und füg `prompts/meetings.md` ein.

Was du siehst: Vor jeder Abfrage schreibt Claude, was es erwartet und welche Zahl einen Verdacht ausschließen würde. Am Ende weißt du, welche Pakete fielen, seit wann, welche Änderung es war, was sie je Tag kostet und in welcher Besprechungszeile sie entschieden wurde. Prüf jede Zahl in `answers/ANSWERS.md`.

Nach dem Workshop, deine eigenen Daten: `YOUR-DATA.md` zeigt, wie du am Montag in etwa einer Viertelstunde anfängst, bis zu deinem eigenen Morgen-Check mit `prompts/own-morning-check.md`.

## Mehr

- `CONNECT.md`: andere Wege, etwa Claude Code mit `sivec.db` nur lesend über MCP, und die Wege zu deinen eigenen Daten.
- `SCHEDULING.md`: der Morgen-Check im Terminal (`tools/daily_digest.py`), der Zeitplan und der Alarm.
- `prompts/ask.md`: dieselbe Frage in einem Satz, wie auf der Folie; die Schritte 1 bis 5 zeigen, wie Claude dahin kommt.
- `prompts/on-alert.md`: was Claude bei einem Alarm tut. Häng in einem neuen Chat im Projekt `samples/digest-{{digest.de_first_flag_asof}}.eml.txt`, die {{kit.data_files}} Dateien aus `data/` und die {{notes.meetings}} Transkripte an und füg ihn ein.
- `prompts/withheld.md`: derselbe Fall ohne Kurierdaten. Häng in einem zweiten Projekt mit denselben Anweisungen, in dem „Use account memory“ aus ist (Memory, auf der Projektseite), `prompts/withheld-data-dictionary.md` und nur die CSV-Dateien an, die es nennt, und füg ihn ein.
- `prompts/connector.md`: die Werbedaten aus einer erfundenen API auf deinem Rechner holen, in Claude Code.
- `METHODS.md`: die acht Methoden, die Regeln des Morgen-Checks und wie du den Skill einschaltest.
- `answers/`: die Lösung zum Vergleichen (`ANSWERS.md`), dieselben Zahlen für `tools/check_kit.py` (`expected.json`) und das SQL (`solution.sql`).
- `samples/`: fertige Morgenberichte, zwei davon mit fehlenden oder späten Exporten. `outbox/`: dorthin schreibt der Morgen-Check seinen Morgenbericht.
- `tools/`: der Datenbank-Bauer, der Morgen-Check, die Kit-Prüfung, die Einstellungen für eine Datenbank, die nur lesen darf, und die erfundene Werbe-API.
- `CHANGELOG.md`: was sich wann geändert hat. `sources-2026-11-30.md`: die Produktfakten, mit dem Tag, an dem sie gelesen wurden.
