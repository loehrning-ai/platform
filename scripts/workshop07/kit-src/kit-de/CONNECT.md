# Claude an die eigenen Daten anschließen

Stand 30.11.2026. Jede Produktangabe unten wurde auf der Seite des Herstellers gelesen, an dem Tag, der daneben steht, verlinkt; Herstellerseiten ändern sich. Was sich nicht belegen ließ, fehlt. Das Kit selbst braucht nichts davon: Seine Daten sind erfunden und passen in einen Chat.

Es gibt zwei Wege, Claude an die Daten zu bringen: Dateien in den Chat oder die Datenbank über MCP, nur lesend. Der Abschnitt „Jeden Morgen per Zeitplan“ zeigt, wie ein Zeitplan den Morgen-Check startet. Daneben stehen die Textquellen (Besprechungstranskripte, Kundentickets, die Änderungsliste), die Claude als Dateien liest.

## Das Kit in Claude Code mit `sivec.db`

Nur Claude Code (ab Pro); für einen Chat in claude.ai oder in Claude Desktop hat das Kit nur die Schritte mit den CSV-Dateien (`START-HERE.md`).

1. Bau im Terminal im Kit-Ordner `sivec.db` mit `python3 tools/build_db.py`.
2. Verbinde sie nur lesend über DBHub {{claude.dbhub_version}} mit `tools/dbhub.toml`, die `readonly = true` setzt (der Befehl steht unten in Abschnitt 2; braucht Node.js {{claude.node_min}} oder neuer). Nie `--dsn` allein: Diese Verbindung kann schreiben.
3. Claude Code hat keine Projektanweisungen und kein Projektwissen: Starte es im Kit-Ordner und schick zuerst „Lies project-instructions.md, known-causes.md und data/data-dictionary.md und halte dich daran.“
4. Dann füg den Text von `prompts/step1.md` ein und mach weiter, wie es `START-HERE.md` sagt. Über MCP nimmt Claude die Tabellen und Sichten von `sivec.db` und lädt nichts (Regel 1 von `project-instructions.md`).

## 1. Dateien hochladen

So macht es das Kit: Häng die CSV-Dateien aus `data/` an einen Chat, und Claude zählt in seiner Sandbox.

- Claude führt Code auf hochgeladenen Dateien in jedem Plan aus (Free, Pro, Max, Ultra, Team und Enterprise), im Web, in Claude Desktop und in Claude Mobile, und CSV-Dateien lassen sich zur Datenanalyse hochladen ([Dateien erstellen und bearbeiten](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude), gelesen 30.11.2026). Bei Free, Pro, Max und Ultra ist die Codeausführung schon an; prüf unter Settings, Capabilities, dass sie an ist. Bei Team und Enterprise entscheidet der Owner der Organisation (dieselbe Seite).
- Ein Chat nimmt bis zu {{claude.chat_files}} Dateien; unterstützt werden unter anderem CSV, TXT, JSON, DOCX, XLSX und PDF ([Dateien hochladen](https://support.claude.com/en/articles/8241126-upload-files-to-claude), gelesen 30.11.2026). Die Daten des Kits passen. Eine Größengrenze je Datei nennt das Kit nicht: Zwei Seiten des Herstellers nennen verschiedene (`sources-2026-11-30.md`).
- In einem Claude-Projekt gehören die CSV-Dateien in einen Chat, nicht ins Projektwissen: Bei Free muss das Projektwissen in Claudes Kontextfenster passen, und mehr Platz gibt es nur in bezahlten Plänen (dieselbe Seite). Chats eines Projekts teilen nur, was im Projektwissen liegt ([Projekte](https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects), gelesen 30.11.2026); deshalb liegt `known-causes.md` dort, nach jeder Änderung neu hochgeladen.

In einer Firma: Exportier die wenigen Tabellen, die deine Frage braucht, schneid sie auf Zeitraum und Spalten zu und häng nie Zeilen über Menschen an. Für eine Ursache reichen Summen.

## 2. Direkte Verbindung zur Datenbank

Mit einer direkten Verbindung fragt Claude eine Datenbank selbst ab, mit einem Datenbankzugang, der nur lesen darf. Die Verbindung läuft über MCP (Model Context Protocol): ein offener Standard, über den Claude ein anderes Programm, hier eine Datenbank, als Werkzeug benutzen kann. Welche Art du brauchst, hängt davon ab, wo die Datenbank liegt:

- **Eine Datenbank auf einem Server** braucht einen Remote-MCP-Server, den du in Claude als eigenen Connector anlegst. Eigene Connectoren gibt es in den Plänen Free, Pro, Max, Ultra, Team und Enterprise; bei Free darfst du {{claude.free_connectors}} anlegen ([eigene Connectoren](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp), gelesen 30.11.2026). Ein eigener Connector verbindet sich aus Anthropics Cloud, nicht von deinem Rechner: Der Server muss im Internet erreichbar sein, und einer im Firmennetz oder hinter einem VPN verbindet sich nicht (dieselbe Seite). Im Team-Plan legen nur Owner und Primary Owner einen an, danach verbinden sich die Mitglieder einzeln (dieselbe Seite).
- **Fertige Connectoren** stehen in einem Verzeichnis für claude.ai, Claude Desktop, Mobile, Claude Code und Cowork; die Prüfung dort ist ausdrücklich kein Sicherheitsaudit ([Verzeichnis](https://claude.com/docs/connectors/directory), gelesen 29.11.2026). Gelistet am 29.11.2026: Google Cloud BigQuery von Google ([Seite](https://claude.com/marketplace/connectors/bigquery)), Snowflake von Snowflake ([Seite](https://claude.com/marketplace/connectors/snowflake)), Supabase von Supabase für PostgreSQL ([Seite](https://claude.com/marketplace/connectors/supabase)).
- **Eine Datenbankdatei auf deinem Rechner**, etwa das `sivec.db` des Kits, braucht einen lokalen MCP-Server; ein Connector erreicht sie nicht. Claude Desktop installiert einen lokalen Server als Desktop-Erweiterung (eine `.mcpb`-Datei) unter Settings, Desktop app, „Manage“ neben Extensions (im älteren Layout: Settings, Extensions), in jedem Plan ([lokale Server](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop), gelesen 30.11.2026). Claude Code fügt ihn mit `claude mcp add` hinzu ([Claude Code MCP](https://code.claude.com/docs/en/mcp), gelesen 30.11.2026); Claude Code braucht einen bezahlten Plan, ab Pro ([Einrichtung](https://code.claude.com/docs/en/setup), gelesen 30.11.2026).
- **DBHub** (`@bytebase/dbhub`, MIT-Lizenz) ist ein MCP-Server für SQLite, Postgres und weitere Datenbanken; die Claude-Code-Dokumentation nimmt ihn selbst als Datenbankbeispiel ([DBHub](https://github.com/bytebase/dbhub), gelesen 30.11.2026). Version {{claude.dbhub_version}} braucht Node.js {{claude.node_min}} oder neuer, wenn npx sie startet ([npm](https://registry.npmjs.org/@bytebase/dbhub), gelesen 30.11.2026).

Für das Kit, nur lesend, im Ordner, in dem `sivec.db` liegt (`python3 tools/build_db.py` baut sie):

```
claude mcp add --transport stdio sivec -- npx -y @bytebase/dbhub@{{claude.dbhub_version}} --transport stdio --config "$PWD/tools/dbhub.toml"
```

`tools/dbhub.toml` nennt `sivec.db` und setzt `readonly = true` für das Werkzeug `execute_sql`. Deine Shell setzt den Ordner an die Stelle von `$PWD`, so ist der Pfad zu `tools/dbhub.toml` absolut. `claude mcp add` legt den Server nur für diesen Ordner an (lokaler Bereich, die Voreinstellung); mit `-s user` gibt es ihn in jedem Ordner. Ein Neubau mit `python3 tools/build_db.py`, während er läuft, ist in Ordnung: Er liest die neuen Tabellen bei seiner nächsten Abfrage. `prompts/connector.md` ist eine Übung für Claude Code: Sie holt eine Quelle aus der Mock-Werbe-API des Kits. Auf macOS am 30.11.2026 mit DBHub {{claude.dbhub_version}} geprüft, ohne `claude mcp add`: DBHub startet mit dieser Datei, nennt seine Werkzeuge, beantwortet ein SELECT und verweigert ein INSERT (`sources-2026-11-30.md`).

Starte DBHub nie mit `--dsn` allein: Dann kann sein `execute_sql` auch schreiben ([DBHub {{claude.dbhub_version}}](https://raw.githubusercontent.com/bytebase/dbhub/v{{claude.dbhub_version}}/README.md), gelesen 30.11.2026). Eine TOML-Datei bringt ihre Datenbank selbst mit, deshalb gehen `--config` und `--dsn` nicht zusammen ([Kommandozeile](https://dbhub.ai/config/command-line), gelesen 30.11.2026). Zwei weitere Fakten aus der DBHub-Dokumentation (dieselben Seiten): Ein relativer Pfad in der TOML-Datei zählt ab ihrem eigenen Ordner, und sind alle Werkzeuge nur lesend, hält ein Pfad, der ins Leere zeigt, DBHub beim Start an, statt eine leere Datenbank anzulegen. In `--dsn` meint `sqlite:///sivec.db` eine Datei im Wurzelverzeichnis deiner Platte; eine Datei neben dir ist `sqlite:///./sivec.db`.

Immer nur lesend:

- Die Claude-Code-Dokumentation rät zu einem Datenbanknutzer ohne Schreibrechte in der Verbindungszeichenfolge, damit Claudes Abfragen keine Daten ändern können ([Claude Code MCP](https://code.claude.com/docs/en/mcp), gelesen 30.11.2026). Eine SQLite-Datei wie `sivec.db` hat keine Datenbanknutzer; dort übernimmt die TOML-Datei oben diese Aufgabe.
- Der Nur-lesen-Modus von DBHub ist eine Leitplanke, keine Rechtegrenze: Was eine Verbindung darf, entscheidet der Datenbankzugang ([Nur-lesen-Modus](https://dbhub.ai/config/read-only-mode), gelesen 30.11.2026). Bei SQLite führt er zudem jede Anweisung mit `PRAGMA query_only = ON` aus (dieselbe Seite).
- In PostgreSQL liest die vordefinierte Rolle `pg_read_all_data` alles, als hätte sie SELECT-Rechte, und jeder weitere Zugriff muss ausdrücklich gewährt werden ([vordefinierte Rollen](https://www.postgresql.org/docs/current/predefined-roles.html), gelesen 29.11.2026). Noch besser: eine Rolle, die nur die Summen-Views liest, die deine Frage braucht.

## Jeden Morgen per Zeitplan

Der Morgen-Check läuft jeden Morgen und startet Claude nur bei einem Alarm. Die Befehle stehen in `SCHEDULING.md`; die Fakten dahinter:

- Zeitpläne in Claude gibt es ab Pro; bei Free plant Claude nichts ([Preise](https://claude.com/pricing), gelesen 30.11.2026). Der kostenlose Weg ist cron oder launchd auf deinem Rechner: Sie starten den Morgen-Check, der reines Python ist und keinen Claude-Plan braucht.
- `claude -p` lässt Claude Code ohne Dialog laufen und liest stdin; für Skripte empfiehlt die Dokumentation `--bare`, dann verbinden sich nur Server aus `--mcp-config`, es lädt keine Skills, und die Variable `ANTHROPIC_API_KEY` muss gesetzt sein ([headless](https://code.claude.com/docs/en/headless), gelesen 30.11.2026).
- Ein Zeitplan in Claude Desktop (dort heißt er geplante Aufgabe) läuft auf deinem Rechner mit deinen lokalen Dateien, aber nur, solange die App offen und der Rechner wach ist ([geplante Aufgaben in Claude Desktop](https://code.claude.com/docs/en/desktop-scheduled-tasks), gelesen 30.11.2026).
- Der Cloud-Zeitplan in Claude Code läuft ohne deinen Rechner, ab Pro, ist eine Research Preview und startet jedes Mal auf einer neuen Kopie ohne Zugriff auf lokale Dateien ([Cloud-Zeitplan in Claude Code](https://code.claude.com/docs/en/routines), gelesen 30.11.2026). Ein lokales `sivec.db` erreichen also nur cron, launchd oder ein Zeitplan in Claude Desktop mit `claude -p`, nie ein Zeitplan in der Cloud; eine Firmendatenbank erreicht ein Zeitplan in der Cloud nur über eine direkte Verbindung (Abschnitt 2).

## Transkripte und Tickets als Dateien

Zahlen zeigen, was passiert ist; Text zeigt, was Menschen entschieden und gehört haben. Das Kit enthält {{notes.meetings}} erfundene Besprechungstranskripte in `notes/`, die Kundentickets in `data/tickets.csv` und die Änderungsliste in `data/change_log.csv`. Lies sie als Hinweis auf eine Entscheidung, nie als Beweis: Ein Transkript sagt, was jemand glaubte, die Tabellen sagen, was passiert ist.

- Microsoft Teams: Organisatoren und Mitorganisatoren können das Transkript nach der Besprechung standardmäßig als `.docx`- oder `.vtt`-Datei herunterladen ([Teams](https://support.microsoft.com/en-us/office/view-live-transcription-in-microsoft-teams-meetings-dc1a8f23-2e20-4684-885e-2152e06a4a8b), gelesen 29.11.2026).
- Google Meet legt Transkripte im Google Drive des Organisators ab, im Ordner "Google Meet", in bestimmten Workspace-Editionen ([Meet](https://support.google.com/meet/answer/12849897), gelesen 29.11.2026).
- Claudes Upload-Seite nennt DOCX und TXT, `.vtt` nennt sie nicht ([Dateien hochladen](https://support.claude.com/en/articles/8241126-upload-files-to-claude), gelesen 30.11.2026). Nimm `.docx` oder kopier das Transkript als reinen Text, wie im Kit.
- Bevor du ein Transkript anhängst: Ersetz Namen durch Rollen, wie in `notes/`, und lass alles über Kunden und Mitarbeitende draußen.

## Jede Quelle in eine Datenbank

Günstige Wege, jeweils gelesen am 29.11.2026:

- Google schreibt, die Google Ads API sei auf den Zugangsstufen Explorer, Basic und Standard kostenlos ([Zugangsstufen](https://developers.google.com/google-ads/api/docs/productionize/access-levels)).
- Google Analytics 4 exportiert täglich nach BigQuery; Standard-Properties haben ein Tageslimit von einer Million Ereignissen, eine BigQuery-Sandbox ist gratis, und darüber hinaus entstehen Kosten auf der BigQuery-Seite ([GA4-Export](https://support.google.com/analytics/answer/9358801)).
- Stripe exportiert seinen Saldenbericht als CSV, mit einer Aufstellung aller Transaktionen, und bietet dieselben Berichte über seine Reports-API an ([Stripe-Berichte](https://docs.stripe.com/reports/balance)).

Die Form bleibt die dieses Kits: eine Tabelle je Quelle, je eine Tagesspalte, eine Änderungsliste und ein Morgen-Check, der zuerst den Datenstand prüft (ist jede Tabelle da und aktuell?), bevor er etwas über Bewegung sagt.
