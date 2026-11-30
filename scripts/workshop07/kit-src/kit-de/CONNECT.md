# Claude an die eigenen Daten anschließen

Stand 29.11.2026. Jede Produktangabe unten wurde an diesem Tag auf der Seite des Herstellers gelesen, verlinkt daneben; Herstellerseiten ändern sich. Was sich nicht belegen ließ, fehlt. Das Kit selbst braucht nichts davon: Seine Daten sind erfunden und passen in einen Chat.

Es gibt drei Wege, und jeder nimmt dir mehr Arbeit ab als der davor: Du lädst Dateien hoch, Claude bekommt eine direkte Verbindung zur Datenbank, oder ein Zeitplan startet den Morgen-Check jeden Morgen. Daneben stehen die Textquellen (Besprechungstranskripte, Kundentickets, die Änderungsliste), die Claude als Dateien liest.

## 1. Dateien hochladen

So macht es das Kit: Häng die CSV-Dateien aus `data/` an einen Chat mit eingeschalteter Codeausführung, und Claude zählt in seiner Sandbox.

- Codeausführung und Dateierstellung gibt es in den Claude-Plänen Free, Pro, Max, Ultra, Team und Enterprise, im Web, in Claude Desktop und in Claude Mobile, und CSV-Dateien lassen sich zur Datenanalyse hochladen ([support.claude.com](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude), gelesen 29.11.2026). Bei Team und Enterprise entscheidet der Owner der Organisation.
- Ein Chat nimmt bis zu zwanzig Dateien; unterstützt werden unter anderem CSV, TXT, JSON, DOCX, XLSX und PDF, und bei Dokumenten außer PDF liest Claude nur den Text ([Dateien hochladen](https://support.claude.com/en/articles/8241126-upload-files-to-claude), gelesen 29.11.2026).

In einer Firma: Exportier die wenigen Tabellen, die deine Frage braucht, schneid sie auf Zeitraum und Spalten zu und häng nie Zeilen über Menschen an. Für eine Ursache reichen Summen.

## 2. Direkte Verbindung zur Datenbank

Mit einer direkten Verbindung fragt Claude eine Datenbank selbst ab, mit einem Zugang, der nur lesen darf. Die Verbindung läuft über MCP (Model Context Protocol): ein offener Standard, über den Claude ein anderes Programm, hier eine Datenbank, als Werkzeug benutzen kann. Claude nennt so eine Verbindung einen Connector. Welche Art du brauchst, hängt davon ab, wo die Datenbank liegt:

- **Eine Datenbank auf einem Server** braucht einen Remote-MCP-Server. Eigene Connectoren mit Remote-MCP gibt es in den Plänen Free, Pro, Max, Ultra, Team und Enterprise; im kostenlosen Plan darfst du einen anlegen ([eigene Connectoren](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp), gelesen 29.11.2026). Im Team-Plan legen nur Owner und Primary Owner einen an, danach verbinden sich die Mitglieder einzeln (dieselbe Seite).
- **Fertige Connectoren** stehen in einem Verzeichnis für claude.ai, Claude Desktop, Mobile, Claude Code und Cowork; die Prüfung dort ist ausdrücklich kein Sicherheitsaudit ([Verzeichnis](https://claude.com/docs/connectors/directory), gelesen 29.11.2026). Gelistet am 29.11.2026: Google Cloud BigQuery von Google ([Seite](https://claude.com/marketplace/connectors/bigquery)), Snowflake von Snowflake ([Seite](https://claude.com/marketplace/connectors/snowflake)), Supabase von Supabase für PostgreSQL ([Seite](https://claude.com/marketplace/connectors/supabase)).
- **Eine Datenbankdatei auf deinem Rechner**, etwa das `sivec.db` des Kits, braucht einen lokalen MCP-Server. Claude Desktop installiert ihn als Desktop-Erweiterung (eine `.mcpb`-Datei) unter Einstellungen, Erweiterungen ([lokale Server](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop), gelesen 29.11.2026); Claude Code fügt ihn mit `claude mcp add` hinzu ([Claude Code MCP](https://code.claude.com/docs/en/mcp), gelesen 29.11.2026).
- **DBHub** (`@bytebase/dbhub`, MIT-Lizenz) ist ein MCP-Server für SQLite, Postgres und weitere Datenbanken; die Claude-Code-Dokumentation nimmt ihn selbst als Datenbankbeispiel ([DBHub](https://github.com/bytebase/dbhub), gelesen 29.11.2026).

Für das Kit, so zusammengesetzt aus zwei Herstellerseiten, bitte einmal prüfen (von mir nicht ausgeführt), im Ordner, in dem `sivec.db` liegt:

```
claude mcp add --transport stdio sivec -- npx -y @bytebase/dbhub --dsn "sqlite:///./sivec.db"
```

Zwei Fallen, aus der DBHub-Dokumentation ([Kommandozeile](https://dbhub.ai/config/command-line), gelesen 29.11.2026): `sqlite:///sivec.db` meint eine Datei im Wurzelverzeichnis deiner Platte, schreib also `./` hinter die drei Schrägstriche; und ein Pfad, der ins Leere zeigt, legt still eine neue, leere Datenbank an. Findet Claude dann keine Tabellen, prüf zuerst den Pfad.

Immer nur lesend:

- Die Claude-Code-Dokumentation rät zu einem Datenbanknutzer ohne Schreibrechte in der Verbindungszeichenfolge, damit Claudes Abfragen keine Daten ändern können ([Claude Code MCP](https://code.claude.com/docs/en/mcp), gelesen 29.11.2026).
- Der Nur-lesen-Modus von DBHub ist eine Leitplanke, keine Rechtegrenze: Was eine Verbindung darf, entscheidet der Datenbankzugang ([Nur-lesen-Modus](https://dbhub.ai/config/read-only-mode), gelesen 29.11.2026).
- In PostgreSQL liest die vordefinierte Rolle `pg_read_all_data` alles, als hätte sie SELECT-Rechte, und jeder weitere Zugriff muss ausdrücklich gewährt werden ([vordefinierte Rollen](https://www.postgresql.org/docs/current/predefined-roles.html), gelesen 29.11.2026). Noch besser: eine Rolle, die nur die Summen-Views liest, die deine Frage braucht.

## 3. Jeden Morgen nach Zeitplan

Der Morgen-Check läuft jeden Morgen und startet Claude nur bei einem Alarm. Die Befehle stehen in `SCHEDULING.md`; die Fakten dahinter:

- `claude -p` lässt Claude Code ohne Dialog laufen und liest stdin; für Skripte empfiehlt die Dokumentation `--bare`, dann verbinden sich nur Server aus `--mcp-config`, und die Variable `ANTHROPIC_API_KEY` muss gesetzt sein ([headless](https://code.claude.com/docs/en/headless), gelesen 29.11.2026).
- Ein Zeitplan in Claude Desktop (dort heißt er geplante Aufgabe) läuft auf deinem Rechner mit deinen lokalen Dateien, aber nur, solange die App offen und der Rechner wach ist ([geplante Aufgaben in Claude Desktop](https://code.claude.com/docs/en/desktop-scheduled-tasks), gelesen 29.11.2026).
- Ein Zeitplan in der Cloud läuft ohne deinen Rechner, ist eine Research Preview und startet jedes Mal auf einer neuen, leeren Kopie ohne Zugriff auf lokale Dateien ([Zeitplan in der Cloud](https://code.claude.com/docs/en/routines), gelesen 29.11.2026). Ein lokales `sivec.db` erreichen also nur cron, launchd oder ein Zeitplan in Claude Desktop mit `claude -p`, nie ein Zeitplan in der Cloud; eine Firmendatenbank erreicht ein Zeitplan in der Cloud nur über eine direkte Verbindung (Abschnitt 2).

## Transkripte und Tickets als Dateien

Zahlen zeigen, was passiert ist; Text zeigt, was Menschen entschieden und gehört haben. Das Kit enthält {{notes.meetings}} erfundene Besprechungstranskripte in `notes/`, die Kundentickets in `data/tickets.csv` und die Änderungsliste in `data/change_log.csv`. Lies sie als Hinweis auf eine Entscheidung, nie als Beweis: Ein Transkript sagt, was jemand glaubte, die Tabellen sagen, was passiert ist.

- Microsoft Teams: Organisatoren und Mitorganisatoren können das Transkript nach der Besprechung standardmäßig als `.docx`- oder `.vtt`-Datei herunterladen ([Teams](https://support.microsoft.com/en-us/office/view-live-transcription-in-microsoft-teams-meetings-dc1a8f23-2e20-4684-885e-2152e06a4a8b), gelesen 29.11.2026).
- Google Meet legt Transkripte im Google Drive des Organisators ab, im Ordner "Google Meet", in bestimmten Workspace-Editionen ([Meet](https://support.google.com/meet/answer/12849897), gelesen 29.11.2026).
- Claudes Upload-Seite nennt DOCX und TXT, `.vtt` nennt sie nicht ([Dateien hochladen](https://support.claude.com/en/articles/8241126-upload-files-to-claude), gelesen 29.11.2026). Nimm `.docx` oder kopier das Transkript als reinen Text, wie im Kit.
- Bevor du ein Transkript anhängst: Ersetz Namen durch Rollen, wie in `notes/`, und lass alles über Kunden und Mitarbeitende draußen.

## Jede Quelle in eine Datenbank

Günstige Wege, jeweils gelesen am 29.11.2026:

- Google schreibt, die Google Ads API sei auf den Zugangsstufen Explorer, Basic und Standard kostenlos ([Zugangsstufen](https://developers.google.com/google-ads/api/docs/productionize/access-levels)).
- Google Analytics 4 exportiert täglich nach BigQuery; Standard-Properties haben ein Tageslimit von einer Million Ereignissen, eine BigQuery-Sandbox ist gratis, und darüber hinaus entstehen Kosten auf der BigQuery-Seite ([GA4-Export](https://support.google.com/analytics/answer/9358801)).
- Stripe exportiert seinen Saldenbericht als CSV, mit einer Aufstellung aller Transaktionen, und bietet dieselben Berichte über seine Reports-API an ([Stripe-Berichte](https://docs.stripe.com/reports/balance)).

Die Form bleibt die dieses Kits: eine Tabelle je Quelle, je eine Tagesspalte, eine Änderungsliste und ein Morgen-Check, der zuerst den Datenstand prüft (ist jede Tabelle da und aktuell?), bevor er etwas über Bewegung sagt.
