# Das Morgenbriefing

Stand {{claude.read|date}}. Die Produktquellen stehen in `sources-2026-12-02.md`.

## Im Projekt fragen

Öffne in Claude Desktop das Projekt Sivec Outdoor und schick `prompts/morning.md`. Claude nimmt die Regeln aus dem Projekt und fragt die Datenbank ab. Mit `prompts/morning-11-04.md` spielst du einen Morgen aus dem Fall durch. Dafür läuft kein Berichtsskript.

## Nach Zeitplan laufen lassen

Jeder Lauf startet eine eigene lokale Sitzung im Code-Tab, ohne den Projekt-Chat oder seine Anhänge. Claude liest dieselben Regeln aus `project-instructions.md` im gewählten Ordner und nutzt dieselbe Verbindung `sivec`. Halte `known-causes.md` im Ordner und im Projekt auf demselben Stand.

Verbinde vorher die Übungsdatenbank wie in `START-HERE.md` über DBHub `@bytebase/dbhub@{{claude.dbhub_version}}` mit Leserechten. Eine CSV im Chat ersetzt die Datenbankverbindung nicht. Ohne frische Daten kann das Briefing nichts über gestern sagen. Du brauchst Claude Desktop {{claude.desktop_min}} oder neuer und einen Plan mit Claude Code, ab Pro. Lokale Code-Sitzungen laden den Connector aus `claude_desktop_config.json`.

1. Öffne in Claude Desktop den Code-Tab, dann Scheduled (oder Routines), dann New task.
2. Name: `sivec-briefing`. In die Anweisungen kommt die Zeile unten, gefolgt vom Text aus `prompts/morning.md`. Das stellst du einmal ein.

   > Lies project-instructions.md für unsere Briefing-Regeln.

3. Wähle Local oder schalte "Only on this computer" ein (je nach Version unter Advanced settings). Wähle das entpackte Kit als Arbeitsordner.
4. Weekdays, um 07:15. Bietet das Formular keine Uhrzeit an, öffne nach dem Anlegen Edit.
5. Drück Run now und öffne den Lauf. Prüf, ob Claude die Anweisungen gelesen und `sivec` abgefragt hat. Mit den Übungsdaten ist die richtige Antwort, dass die Daten von gestern fehlen. Erlaube für automatische Läufe die Lesewerkzeuge, die diese Aufgabe braucht. Fehlt die Abfrage oder der Zugriff auf die Regeln, pausiere den Zeitplan und korrigiere Ordner oder Verbindung.

## Wann sie läuft

- Nur solange die App offen ist und dein Rechner wach ist. "Keep computer awake" verhindert den Ruhezustand bei Untätigkeit. Ein zugeklappter Laptop schläft trotzdem. Beim App-Start oder Aufwachen kann Desktop den jüngsten verpassten Lauf der letzten sieben Tage nachholen.
- Eine lokale Aufgabe startet üblicherweise ein paar Minuten nach der eingestellten Zeit.
- Die Übungsdaten enden am {{data.last_day|date}}. Damit prüfst du die Verbindung, keinen laufenden Datenimport. Bei eigenen Daten muss der Import vor dem Briefing fertig sein.

## Nach einem Alarm

Schick `prompts/dig-in.md` in der Unterhaltung mit dem Alarm. Hat ein Mensch die Ursache bestätigt, schick `prompts/confirm-cause.md`. Speichere den freigegebenen Wortlaut in `known-causes.md` und ersetze die Kopie im Projekt. In einer lokalen Code-Sitzung kann Claude die Datei nach deiner Freigabe bearbeiten.

## Ohne bezahlten Plan

Schick den Satz jeden Morgen selbst im Projekt. Der lokale Zeitplan im Code-Tab ist im Free-Plan nicht enthalten.

## Ohne laufenden Rechner

Soll die Aufgabe bei geschlossener Desktop-App in der Cloud laufen, braucht sie einen dort verfügbaren Datenbank-Connector (`CONNECT.md`, Weg 4) sowie Zugriff auf die Anweisungen und bekannten Ursachen. Die lokale DBHub-Verbindung aus dem Kit ist dafür nicht gedacht. Prüf in einem Lauf, ob beides erreichbar ist.

## So sieht ein Briefing aus

`examples/` hält drei Beispielbriefings zum Übungsfall bereit. Die Zahlen sind aus den Kit-Daten berechnet. Die Beispiele sind keine Mitschnitte von Claude-Läufen.
