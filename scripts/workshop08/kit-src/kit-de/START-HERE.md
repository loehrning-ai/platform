# Start hier

Birkenhof Software ist eine erfundene Firma mit fünf Personen. Ihre App Auftrag hat vier kleine Dienste. In fünf Schritten entscheidest du, wie jeder Dienst ausgeliefert wird, was Claude allein tun darf, wer sich ohne Passwort anmelden darf, welche Prüfung eine Freigabe blockieren darf und woran du siehst, dass die App lebt. Alle Daten sind erfunden. Hänge keine eigenen Geheimnisse und keine Kundendaten an dieses Übungsprojekt.

Du brauchst ein Claude-Konto und einen Texteditor. Ein Cloud-Konto brauchst du nicht. Ein Terminal brauchst du nur für Schritt 2 (`sh apply.sh`) und um die zwei Antwortskripte zu Schritt 4 und 5 auszuführen. Mac und Linux haben eines, unter Windows nimm Git Bash oder WSL (nicht getestet).

## 1. Projekt einrichten
Lege in Claude ein Projekt "Auftrag" an. Füge `project-instructions.md` als Anweisungen ein. Lade die {{kit.chat_files}} Dateien aus `workspace/` ins Projektwissen. Das Projekt behält sie, du hängst also nichts an einen Chat an (ein einzelner Chat nimmt höchstens {{claude.chat_max_files}} angehängte Dateien, Stand {{claude.read|date}}). `services.json` und `workspace/{{facts.file}}` sind zum Nachschlagen: Kein Prompt braucht sie. Lehnt Claude eine Datei wie `apply.sh` ab, füge ihren Text in den Chat ein und nenne die Datei.

## 2. Fünf Schritte durcharbeiten
Schreibe pro Schritt zuerst deine eigene Antwort auf Papier, schicke dann den Prompt und vergleiche mit `answers/ANSWERS.md`. Claude schreibt, eine Person wendet an. Claude führt `apply.sh` nie echt aus. In Schritt 2 führst du es selbst aus, in einem Terminal in `workspace/`: `sh apply.sh --dry-run`, dann `sh apply.sh`, dann `sh verify.sh`, dann noch einmal `sh apply.sh`. Um neu zu beginnen, lösche den Ordner `state` in `workspace/`.

| Schritt | Frage | Dateien | Prompt |
|---|---|---|---|
| 1 | Auf welchem Weg geht jeder der vier Dienste raus | `services.csv` | `prompts/step1.md` |
| 2 | Was darf Claude allein, wer wendet den Rest an | `actions.csv`, `apply.sh`, `verify.sh` | `prompts/step2.md` |
| 3 | Wer darf sich ohne Passwort anmelden | `claims-a.json`, `claims-b.json`, `bindings.txt` | `prompts/step3.md` |
| 4 | Welche Prüfung blockiert, und wo ist der Rückweg | `checks.csv`, `deployments.jsonl.txt` | `prompts/step4.md` |
| 5 | Ist es grün oder nur still | `checks-24h.jsonl.txt` | `prompts/step5.md` |

## 3. Selbst prüfen
`answers/expected.json` enthält die Zahlen der Schritte, eine pro Zeile; die Alarmzeiten aus Schritt 5 kommen von `sh alert.sh`. `answers/ANSWERS.md` nennt zu jeder Antwort die Zeile, zum Beispiel Zeile {{line:planted.commit}} für den Commit der Freigabe des Auftragsboards. Nach Schritt 2 und seiner Korrektur muss `sh verify.sh` in `workspace/` `OK 3 OPEN 0 FAIL 0` ausgeben.

## Deine eigenen Dienste
`YOUR-SERVICES.md` zeigt, wie du dieselben fünf Schritte für deine eigene App nutzt.

## Mehr
- Anbieter- und Rechtsfakten mit Datum: `workspace/{{facts.file}}`. Prüfe jeden Fakt, bevor du dich darauf verlässt; er ist so alt wie sein Datum.
- Für Rechtsfragen zu einer Live-Seite frag deine Rechtsberatung. Das Kit gibt keine Rechtsberatung.
- Wie du Claudes Zugriff auf Daten begrenzt, steht in Workshop 05 (https://loehrning.ai/workshops/audit-vorbereitung-mit-ki).
- Kosten pro aktiver Person, Agenten mit weiten Rechten und das Stilllegen einer App: Das ist der nächste Workshop.
- `prompts/own-app.md` ist der Prompt für deine eigene App. `CHANGELOG.md` sagt, wie die Daten entstanden sind.

## Den Skill installieren (freiwillig)
Die fünf Schritte klappen auch ohne ihn. Der Skill `ausliefern-pruefen` ist eine Zip-Datei zum Download unter loehrning.ai/skills/ausliefern-pruefen.zip. Installiere ihn einmal dort, wo du Claude nutzt:

<!-- claude-ui:de -->

