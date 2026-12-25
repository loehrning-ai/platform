# Claude mit deinen Daten verbinden

Stand {{claude.read|date}}. Jeder Produktfakt unten wurde auf der Seite des Anbieters gelesen, am Tag daneben, mit Link; Anbieterseiten ändern sich. Was sich nicht prüfen ließ, fehlt.

Claude fragt die Datenbank über MCP (Model Context Protocol) ab. Support-Tickets und Änderungsliste sind Tabellen in der Datenbank. Häng Besprechungstranskripte als Dateien an, wenn du nach einer Entscheidung fragen willst.

## 1. Claude Desktop mit der Datenbank auf deinem Rechner

Das ist der Weg aus `START-HERE.md`: bau `sivec.db` einmal mit `python3 tools/build_db.py` (Windows: `py tools\build_db.py`, nicht getestet), trag den Server in `claude_desktop_config.json` ein (Settings, Developer, Edit Config), beende Claude vollständig und öffne es neu ([connect local servers](https://modelcontextprotocol.io/docs/develop/connect-local-servers.md), gelesen 2026-12-02).

- Der Server ist DBHub `@bytebase/dbhub@{{claude.dbhub_version}}`; er braucht Node.js {{claude.node_min}} oder neuer ([npm](https://registry.npmjs.org/@bytebase/dbhub), gelesen 2026-12-02).
- `tools/dbhub.toml` nennt `sivec.db` neben dem Ordner `tools/` und setzt beim Werkzeug `execute_sql` `readonly = true`. Ein relativer Pfad in dieser Datei zählt ab dem Ordner der Datei ([DBHub TOML](https://dbhub.ai/config/toml), gelesen 2026-12-02).
- Auf macOS getestet am 2026-12-02, ohne die Claude-App: DBHub startet mit dieser Datei aus einem anderen Ordner, bietet `execute_sql` und `search_objects` an, beantwortet ein SELECT, weist schreibende Befehle (darunter DELETE, UPDATE und CREATE) mit `READONLY_VIOLATION` ab und lässt die Datenbankdatei unverändert. Ohne `sivec.db` bricht es beim Start ab. Nicht getestet: die Bildschirme von Claude Desktop und Windows.
- Ein hier eingetragener Server läuft auf deinem Rechner. In claude.ai und in Cowork-Sitzungen in der Cloud steht er nicht zur Verfügung ([custom connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp), gelesen 2026-12-02).
- Der Nur-Lese-Modus von DBHub ist eine Sicherung, keine Berechtigungsgrenze ([read-only mode](https://dbhub.ai/config/read-only-mode), gelesen 2026-12-02). Bei SQLite führt er außerdem jeden Befehl mit `PRAGMA query_only = ON` aus (dieselbe Seite).
- Starte DBHub nie nur mit `--dsn`: dann kann `execute_sql` auch schreiben ([DBHub {{claude.dbhub_version}}](https://raw.githubusercontent.com/bytebase/dbhub/v{{claude.dbhub_version}}/README.md), gelesen 2026-11-30).

## 2. Claude Code

Claude Code braucht einen bezahlten Plan, ab Pro ([setup](https://code.claude.com/docs/en/setup), gelesen 2026-11-30). Der Code-Tab von Claude Desktop lädt die Server aus `claude_desktop_config.json` schon ([desktop](https://code.claude.com/docs/en/desktop), gelesen 2026-12-02). Im Terminal übernimmst du sie mit `claude mcp add-from-claude-desktop` (nur macOS und Windows Subsystem for Linux, [Claude Code MCP](https://code.claude.com/docs/en/mcp), gelesen 2026-12-02), oder du fügst den Server im Kit-Ordner hinzu:

```
claude mcp add --transport stdio sivec -- npx -y @bytebase/dbhub@{{claude.dbhub_version}} --transport stdio --config "$PWD/tools/dbhub.toml"
```

Denselben Server-Block aus `START-HERE.md` kannst du in `.mcp.json` im Ordner eintragen. Lokale Code-Sitzungen übernehmen keine Anweisungen oder Anhänge aus dem Chat-Projekt. Starte im Kit-Ordner und lass Claude `project-instructions.md`, `known-causes.md` und `data/data-dictionary.md` lesen. Den Zeitplan im Code-Tab erklärt `SCHEDULING.md`.

## 3. CSV-Dateien in einem Chat, für eine Frage

- Claude führt auf hochgeladenen Dateien Code aus, in jedem Plan (Free, Pro, Max, Ultra, Team und Enterprise), und CSV-Dateien lassen sich zur Datenanalyse hochladen ([create and edit files](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude), gelesen 2026-11-30). Bei Free, Pro, Max und Ultra ist die Code-Ausführung standardmäßig an; prüf das unter Settings, Capabilities.
- Ein Chat nimmt bis zu {{claude.chat_files}} Dateien ([upload files](https://support.claude.com/en/articles/8241126-upload-files-to-claude), gelesen 2026-11-30). Die Datendateien des Kits passen hinein.
- In einem Claude-Projekt gehören die CSV-Dateien in den Chat, nicht ins Projektwissen: bei Free muss das Projektwissen in Claudes Kontextfenster passen (dieselbe Seite).

Für eine Firma exportierst du nur die verdichteten Tabellen, Tage und Spalten, die du brauchst. Der Anhang im Chat zeigt einen festen Stand. Das tägliche Briefing braucht eine Datenbankverbindung und eine Quelle, deren Daten pünktlich ankommen.

## 4. Eine Datenbank im Internet, über einen Connector

- Eine Datenbank auf einem Server braucht einen entfernten MCP-Server, den du Claude als eigenen Connector hinzufügst. Eigene Connectoren gibt es in den Plänen Free, Pro, Max, Ultra, Team und Enterprise; bei Free darfst du {{claude.free_connectors}} anlegen ([custom connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp), gelesen 2026-12-02). Ein eigener Connector verbindet sich aus Anthropics Cloud, nicht von deinem Rechner: der Server muss aus dem Internet erreichbar sein (dieselbe Seite).
- Fertige Connectoren stehen in einem gemeinsamen Verzeichnis; die Prüfung dort ist ausdrücklich kein Sicherheitsaudit ([directory](https://claude.com/docs/connectors/directory), gelesen 2026-11-29). Gelistet am 2026-11-29: Google Cloud BigQuery von Google ([Seite](https://claude.com/marketplace/connectors/bigquery)), Snowflake von Snowflake ([Seite](https://claude.com/marketplace/connectors/snowflake)), Supabase von Supabase für PostgreSQL ([Seite](https://claude.com/marketplace/connectors/supabase)).
- Gib Claude ein Login, das nur lesen darf ([Claude Code MCP](https://code.claude.com/docs/en/mcp), gelesen 2026-11-30). In PostgreSQL liest die vordefinierte Rolle `pg_read_all_data` alles, als hätte sie SELECT-Rechte ([predefined roles](https://www.postgresql.org/docs/current/predefined-roles.html), gelesen 2026-11-29). Besser noch: eine Rolle, die nur die verdichteten Sichten liest, die deine Frage braucht.

## Transkripte und Tickets als Dateien

Zahlen zeigen, was passiert ist; Text zeigt, was Menschen entschieden und gehört haben. Das Kit enthält {{notes.meetings}} erfundene Besprechungstranskripte in `notes/`, die Support-Tickets in `data/tickets.csv` und die Änderungsliste in `data/change_log.csv`. Lies sie als Beleg für eine Entscheidung, nie als Beweis: ein Transkript sagt, was jemand geglaubt hat, die Tabellen sagen, was passiert ist.

- Microsoft Teams: Organisatoren und Mitorganisatoren können das Transkript nach der Besprechung standardmäßig als `.docx` oder `.vtt` herunterladen ([Teams](https://support.microsoft.com/en-us/office/view-live-transcription-in-microsoft-teams-meetings-dc1a8f23-2e20-4684-885e-2152e06a4a8b), gelesen 2026-11-29).
- Google Meet speichert Transkripte im Google Drive des Organisators, im Ordner "Google Meet", in bestimmten Workspace-Editionen ([Meet](https://support.google.com/meet/answer/12849897), gelesen 2026-11-29).
- Claudes Upload-Seite nennt DOCX und TXT, nicht `.vtt` ([upload files](https://support.claude.com/en/articles/8241126-upload-files-to-claude), gelesen 2026-11-30). Nimm `.docx`, oder kopier das Transkript als reinen Text, wie im Kit.
- Bevor du ein Transkript anhängst: ersetz Namen durch Rollen, wie in `notes/`, und lass alles über Kundschaft oder Beschäftigte weg.

## Jede Quelle in eine Datenbank bringen

Günstige Wege, jeweils gelesen 2026-11-29:

- Google schreibt, die Google Ads API sei in den Zugriffsstufen Explorer, Basic und Standard kostenlos ([access levels](https://developers.google.com/google-ads/api/docs/productionize/access-levels)).
- Google Analytics 4 exportiert täglich nach BigQuery; Standard-Properties haben ein Tageslimit von einer Million Ereignissen, eine BigQuery-Sandbox ist kostenlos, darüber hinaus entstehen Kosten bei BigQuery ([GA4 export](https://support.google.com/analytics/answer/9358801)).
- Stripe exportiert seinen Balance-Summary-Bericht als CSV, mit einer Einzelliste der Transaktionen, und bietet dieselben Berichte über seine Reports API ([Stripe reports](https://docs.stripe.com/reports/balance)).

Die Form bleibt die dieses Kits: eine Tabelle je Quelle, je eine Tagesspalte, eine Änderungsliste und ein Briefing, das zuerst den Datenstand prüft (ist jede Tabelle da und aktuell?), bevor es etwas über Bewegung sagt.
