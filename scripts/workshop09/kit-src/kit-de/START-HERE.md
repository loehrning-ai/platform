# Start hier

Birkenhof Software ist erfunden: fünf Leute, acht kleine Apps, eine Rechnung im Monat. Eine App soll vom Netz.

1. Lege in Claude ein Projekt "Birkenhof Stilllegung" an und füge `project-instructions.md` als Anweisungen ein.
2. Lade die {{kit.chat_files}} Dateien aus `workspace/` ins Projektwissen. `answers/` lädst du nie hoch.
3. Schreib vor jedem Schritt eine Zeile auf Papier, schick dann den Prompt aus `prompts/` und prüf gegen `answers/ANSWERS.md`.

## Die fünf Schritte

Mach sie in einem Chat des Projekts, je etwa 15 Minuten.

| Schritt | Frage | Dateien | Prompt |
|---|---|---|---|
| 1 | Kosten pro aktiver Person | `bill.csv`, `usage.csv` | `prompts/step1.md` |
| 2 | Behalten, pausieren oder stilllegen | `inventory.json` und die Tabelle aus Schritt 1 | `prompts/step2.md` |
| 3 | Schadensradius | `actions.csv` | `prompts/step3.md` |
| 4 | Reihenfolge und Rückweg | `steps-shuffled.txt`, `inventory.json` | `prompts/step4.md` |
| 5 | Läuft, was im Repo steht | `live-config.json`, `repo-config.json`, `heartbeat.csv` | `prompts/step5.md` |

## Selbst prüfen

`answers/expected.json` hält einen Schlüssel pro Zeile. Beispiel: Die Kosten pro aktiver Person der teuersten App stehen in Zeile {{line:cost.messeplaner_per_map}}.
Für Schritt 4 gibt es eine Prüfung im Terminal, im Kit-Ordner: `sh answers/check-order.sh answers/order.txt` meldet OK für eine gültige Reihenfolge. Leg deine Reihenfolge in eine Textdatei, eine Kennung pro Zeile, und prüf sie genauso. Passt sie nicht, nennt das Skript das erste Paar, das falsch herum steht. Unter Windows läuft es in Git Bash oder WSL.

## Deine eigenen Apps

`YOUR-APPS.md` ist ein Blatt für Papier, `prompts/own-apps.md` der Prompt dazu. Beide nehmen nur Zahlen, nie Zeilen mit Personendaten.

## Mehr

- Anbieter- und Rechtsfakten mit Quelle und Lesedatum: `workspace/{{facts.file}}`. Ein Fakt ist so alt wie sein Datum. Für jede Rechtszeile gilt: Prüfe mit deiner Rechtsberatung.
- `CHANGELOG.md` sagt, wie die Daten entstanden sind.
- Ausliefern und Überwachen war Workshop 08.
- Auf Free hast du höchstens {{claude.free_projects|word}} Projekte. In einen Chat passen bis zu {{claude.chat_max_files}} Dateien.
- Claude Code speichert Sitzungsprotokolle im Klartext auf deinem Rechner, als Standard {{claude.transcript_days}} Tage; Sitzungen, die zuletzt in Claude Desktop liefen, sind davon als Standard ausgenommen. Lokal heißt also: auf der Platte, vielleicht länger.

## Den Skill installieren (freiwillig)

Die fünf Schritte klappen auch ohne ihn. Der Skill `stilllegung-pruefen` ist eine Zip-Datei zum Download unter loehrning.ai/skills/stilllegung-pruefen.zip. Installiere ihn einmal dort, wo du Claude nutzt:

<!-- claude-ui:de -->
