# Deine eigenen Dienste

Die fünf Schritte passen auf jede kleine App. Beginne mit einer Kopie von `workspace/services.csv` und ersetze die vier Zeilen durch deine Dienste.

## Was du pro Dienst aufschreibst
- `public`: Kann jeder im Internet ihn erreichen (yes oder no)
- `login`: Liegt er hinter einer Anmeldeseite
- `stateful`: Hält er Daten, die einen Neustart überleben müssen
- `scheduled`: Läuft er nach Zeitplan (schreibe das Intervall) oder nur auf Anruf
- `people`: Wie viele Personen ihn pro Monat nutzen, gerundet

## Regeln für deine Daten
- Schreibe nur Namen von Diensten und Variablen. Füge nie ein Passwort, einen Schlüssel oder ein Token in Claude ein. Ein Geheimnis gehört nicht in eine Datei, die du hochlädst.
- Keine echten Kundendaten. Muss Claude Logs sehen, entferne vorher Namen und Adressen.
- Claude schreibt das Skript, du liest es, du startest es mit `--dry-run`, und eine Person wendet es an.

## Danach
Schicke `prompts/own-app.md` mit deiner Datei. Claude nennt dir pro Dienst Ziel, Region, Auslöser und einen Satz Begründung, und für jede vorgeschlagene Aktion die Drei-Zeilen-Zusammenfassung. Prüfe die Region selbst: Sie muss ein EU-Ort mit Namen sein.
