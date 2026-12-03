# Hier anfangen

Sivec Outdoor ist ein erfundener Shop, der plötzlich weniger Bestellungen aus Deutschland bekommt. Du richtest Claude einmal mit den Regeln des Shops und seiner Datenbank ein, dann stellst du kurze Fragen. Alle Daten sind erfunden. Häng nie eigene Kundendaten an dieses Übungsprojekt.

Du brauchst Claude Desktop, Node.js {{claude.node_min}} oder neuer, Python 3.9 oder neuer für einen Einrichtungsschritt und ein Claude-Konto. Das geplante Briefing braucht Claude Pro oder höher (Stand {{claude.read|date}}). Entpack das Kit in einen Ordner, der bleibt, zum Beispiel in Dokumente.

## 1. Datenbank verbinden (nur lesen)
Bau die Datenbank einmal: öffne ein Terminal im Kit-Ordner (Mac: `cd ` tippen, den Ordner ins Fenster ziehen, Enter) und führe `python3 tools/build_db.py` aus (Windows: `py tools\build_db.py`, nicht getestet). Es schreibt `sivec.db` aus den Dateien in `data/` und nennt den vollen Pfad für den nächsten Schritt.

Dann öffne in Claude Desktop Settings, Developer, Edit Config. Trag das in die Datei ein, mit dem vollen Pfad deines Ordners:

```json
{
  "mcpServers": {
    "sivec": {
      "command": "npx",
      "args": ["-y", "@bytebase/dbhub@{{claude.dbhub_version}}", "--transport", "stdio", "--config", "/voller/pfad/zu/sivec-rca-kit-de/tools/dbhub.toml"]
    }
  }
}
```

Stehen schon andere Server in der Datei, füge nur den Block "sivec" innerhalb von "mcpServers" ein. Beende Claude vollständig und öffne es neu. DBHub nimmt dann nur lesende Befehle an.

## 2. Projekt anlegen
Leg in der Chat-Ansicht von Claude Desktop ein klassisches Projekt "Sivec Outdoor" an. Füge `project-instructions.md` als Projektanweisungen ein. Leg `data/data-dictionary.md` und `known-causes.md` ins Projektwissen. Schalte Skill ursachen-pruefen ein, falls verfügbar (`METHODS.md`).

## 3. Prüfen, dann fragen
Öffne einen Chat im Projekt und schick `prompts/look.md`. Öffne die Werkzeugaktivität. Die Abfrage über `sivec` sollte {{kit.table_count}} Basistabellen und {{rows.orders}} Bestellungen vom {{data.first_day|dayname}} bis {{data.last_day|date}} finden. Fehlt die Abfrage, stell zuerst die Verbindung her.

Schick im selben Chat nacheinander `prompts/step1.md` bis `prompts/step5.md`. Halte die Vorhersage für Österreich fest und prüf die Werkzeugaktivität, bevor du `prompts/check-austria.md` schickst. Für `prompts/meetings.md` häng die {{notes.meetings}} Dateien aus `notes/` an. Prüf die Zahlen in `answers/ANSWERS.md`.

## Jeden Morgen
Frag im selben Projekt mit `prompts/morning.md`. Mit `prompts/morning-11-04.md` spielst du einen Morgen aus dem Fall durch. Die getrennte Aufgabe für denselben Ablauf steht in `SCHEDULING.md`. Sie nutzt dieselben Regeln und dieselbe Datenbank.

## Wenn die Verbindung nicht klappt
- Sieh in `~/Library/Logs/Claude/mcp-server-sivec.log` nach.
- "npx not found": ersetz "npx" durch den vollen Pfad, den `which npx` ausgibt.
- "Unable to open SQLite database file": der Pfad stimmt nicht, oder `sivec.db` ist noch nicht gebaut (Schritt 1).
- Windows ist nicht getestet; schreib Backslashes im Pfad doppelt.

## Nur eine schnelle Frage ohne Datenbank
Häng die CSV-Dateien aus `data/` an einen Chat im Projekt und frag. So siehst du einen festen Stand. Das tägliche Briefing braucht eine Datenbankverbindung und frisch geladene Daten.

## Deine eigenen Daten
`YOUR-DATA.md`.

## Mehr
- Nach dem Alarm: `prompts/morning-11-04.md`, `prompts/dig-in.md`, `prompts/confirm-cause.md`, dann `prompts/morning-11-11.md`.
- Ohne Kurierdaten: Öffne einen eigenen Chat außerhalb des Projekts mit ausgeschaltetem `sivec`. Füge `project-instructions.md` ein. Häng `prompts/withheld-data-dictionary.md` und die CSV-Dateien an, bis auf `data/courier_services.csv` und `data/shipments.csv`. Schick `prompts/step3.md`, dann `prompts/withheld.md`.
- Ohne Einrichtung: Öffne das [Morgenbriefing im Browser](https://loehrning.ai/demos/ursachen-mit-ki-finden#morgen-check), such den Alarm und nimm die Kurierdaten heraus. Was kann der Shop noch melden? Welche Daten würdest du jetzt holen? Vergleich mit dem Lauf ohne Kurierdaten in `answers/ANSWERS.md`.
- Außerdem: `prompts/ask.md` (die Frage von der Folie), `prompts/my-setup.md` (deine eigenen Daten), `CONNECT.md`, `examples/`, `tools/`, `CHANGELOG.md`, `sources-2026-12-02.md`.
