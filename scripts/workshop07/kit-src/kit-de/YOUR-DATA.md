# Für deine Daten

So richtest du das für eine deiner eigenen Zahlen ein (Produktfakten gelesen am {{claude.read|date}}). Nutz nur Daten, die du Claude geben darfst, und keine personenbezogenen Daten, die du nicht brauchst: oft reichen Zählwerte je Tag.

1. Eine Zahl, eine Frage. „Warum ist <Zahl> gefallen, und woran hätte ich es nach zwei Tagen gemerkt?“
2. Ein Datenbank-Login, das nur lesen darf. Bitte die Person, die deine Datenbank betreut, um einen Benutzer nur mit Leserechten. Die Nur-Lese-Einstellung von DBHub ist eine Sicherung, keine Berechtigungsgrenze: Was eine Verbindung darf, entscheidet das Login. Für einen ersten Blick reicht ein CSV-Export in einem Chat.
3. Verbinden. Eine Datenbank auf deinem Rechner oder in deinem Netz: trag sie wie in `START-HERE.md` in `claude_desktop_config.json` ein, mit deiner eigenen Kopie von `tools/dbhub.toml`. Das Passwort gehört in eine Umgebungsvariable, nie in eine Datei, die du teilst, zum Beispiel `dsn = "postgres://readonly_user:${DB_PASSWORD}@db.example.com:5432/mydb"` ([DBHub TOML](https://dbhub.ai/config/toml)). Eine Datenbank, die aus dem Internet erreichbar ist: füge sie als eigenen Connector hinzu (`CONNECT.md`, Weg 4).
4. Leg deine Regeln im Projekt ab. Nutze `prompts/my-setup.md` in einem Chat mit eingeschaltetem Skill ursachen-pruefen. Klär, was ihr zählt, was üblich ist, wann die Daten da sind und wer eine Ursache bestätigt. Speichere die Regeln als Projektanweisungen und fang mit einem leeren `known-causes.md` an.
5. Frag zuerst im Projekt. Prüf, ob Claude die Datenbank wirklich abgefragt hat. Für den Zeitplan nimm dieselben Regeln und dieselbe Datenbank wie in `SCHEDULING.md`. Der Datenimport muss vor dem Lauf fertig sein.

## Erst mit einer Kennzahl testen

Beginne mit Bestellungen je Tag und Land. Vergleiche einen Tag mit demselben Wochentag in den letzten vier Wochen. Halte fest, wann der Import für gestern fertig ist, was als auffällig gilt und wer eine Ursache bestätigt.

Frag im Projekt „Wie lief’s gestern?“ Öffne den Werkzeugaufruf und prüf, welches Datum und welche Quelle Claude abgefragt hat. Vergleich eine Zahl mit einem Bericht, dem du vertraust. Teste dann einen Morgen, an dem der Import fehlt. Claude soll sagen, was fehlt. Es soll keine Entwarnung geben. Plane das Briefing erst ein, wenn beide Tests funktionieren.
