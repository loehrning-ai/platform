# Connecting Claude to your data

As of 2026-11-29. Every product fact below was read on that day on the vendor's own page, linked next to it; vendor pages change. What could not be verified is left out. The kit itself needs none of this: its data is invented and fits in a chat.

There are three ways, and each one takes more work off your hands than the one before: you upload files, Claude gets a direct database connection, or a schedule starts the morning check every morning. Next to them sit the text sources (meeting transcripts, support tickets, the change log), which Claude reads as files.

## 1. Upload files

What the kit does: attach the CSV files of `data/` to a chat with code execution on, and Claude counts in its sandbox.

- Code execution and file creation are available on the Free, Pro, Max, Ultra, Team and Enterprise plans, on the web, in Claude Desktop and in Claude Mobile, and CSV files can be uploaded for data analysis ([support.claude.com](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude), read 2026-11-29). On Team and Enterprise the organization's owner decides.
- A chat takes up to twenty files; supported types include CSV, TXT, JSON, DOCX, XLSX and PDF, and for documents other than PDF Claude reads the text only ([upload files](https://support.claude.com/en/articles/8241126-upload-files-to-claude), read 2026-11-29).

For a company: export the few tables your question needs, cut them to the period and the columns, and never attach rows about people. Aggregates are enough for a root cause.

## 2. A direct database connection

With a direct connection, Claude queries a database itself, with a read-only login. The connection runs over MCP (Model Context Protocol): an open standard that lets Claude use another program, here a database, as a tool. Claude calls such a connection a connector. Which kind you need depends on where the database lives:

- **A database on a server** needs a remote MCP server. Custom connectors with remote MCP are available on the Free, Pro, Max, Ultra, Team and Enterprise plans; on the free plan you may add one ([custom connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp), read 2026-11-29). On the Team plan only Owners and Primary Owners add one, then members connect individually (same page).
- **Ready connectors** sit in one directory for claude.ai, Claude Desktop, mobile, Claude Code and Cowork; verification there is expressly not a security audit ([directory](https://claude.com/docs/connectors/directory), read 2026-11-29). Listed on 2026-11-29: Google Cloud BigQuery by Google ([page](https://claude.com/marketplace/connectors/bigquery)), Snowflake by Snowflake ([page](https://claude.com/marketplace/connectors/snowflake)), Supabase by Supabase for PostgreSQL ([page](https://claude.com/marketplace/connectors/supabase)).
- **A database file on your computer**, such as the kit's `sivec.db`, needs a local MCP server. Claude Desktop installs one as a desktop extension (a `.mcpb` file) under Settings, Extensions ([local servers](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop), read 2026-11-29); Claude Code adds one with `claude mcp add` ([Claude Code MCP](https://code.claude.com/docs/en/mcp), read 2026-11-29).
- **DBHub** (`@bytebase/dbhub`, MIT licence) is one MCP server for SQLite, Postgres and other databases; the Claude Code documentation uses it as its database example ([DBHub](https://github.com/bytebase/dbhub), read 2026-11-29).

For the kit, composed from two vendor pages, check once (I have not run it), in the folder that holds `sivec.db`:

```
claude mcp add --transport stdio sivec -- npx -y @bytebase/dbhub --dsn "sqlite:///./sivec.db"
```

Two traps, from the DBHub documentation ([command line](https://dbhub.ai/config/command-line), read 2026-11-29): `sqlite:///sivec.db` means a file at the root of your disk, so write `./` after the three slashes; and a path that points nowhere quietly creates a new, empty database. If Claude then finds no tables, check the path before anything else.

Read only, always:

- The Claude Code documentation advises a read-only database user in the connection string, so Claude's queries cannot change data ([Claude Code MCP](https://code.claude.com/docs/en/mcp), read 2026-11-29).
- DBHub's read-only mode is a guardrail, not a permission boundary: the database login decides what a connection can do ([read-only mode](https://dbhub.ai/config/read-only-mode), read 2026-11-29).
- In PostgreSQL the predefined role `pg_read_all_data` reads everything as if it held SELECT rights, and every other access must be granted explicitly ([predefined roles](https://www.postgresql.org/docs/current/predefined-roles.html), read 2026-11-29). Better still: a role that reads only the aggregate views your question needs.

## 3. Every morning on a schedule

The morning check runs every morning and starts Claude only on an alert. The commands are in `SCHEDULING.md`; the facts behind them:

- `claude -p` runs Claude Code without a dialog and reads stdin; for scripts the documentation recommends `--bare`, where only servers from `--mcp-config` connect and the variable `ANTHROPIC_API_KEY` must be set ([headless](https://code.claude.com/docs/en/headless), read 2026-11-29).
- A schedule in Claude Desktop (it calls it a scheduled task) runs on your computer with your local files, but only while the app is open and the computer is awake ([scheduled tasks in Claude Desktop](https://code.claude.com/docs/en/desktop-scheduled-tasks), read 2026-11-29).
- A schedule in the cloud runs without your computer, is a research preview, and starts each time from a new, empty copy with no access to local files ([schedule in the cloud](https://code.claude.com/docs/en/routines), read 2026-11-29). So a local `sivec.db` is reachable only from cron, launchd or a schedule in Claude Desktop with `claude -p`, never from a schedule in the cloud; a company database reaches a schedule in the cloud only through a direct connection (section 2).

## Transcripts and tickets as files

Numbers show what happened; text shows what people decided and heard. The kit holds {{notes.meetings}} invented meeting transcripts in `notes/`, the support tickets in `data/tickets.csv` and the change log in `data/change_log.csv`. Read them as evidence of a decision, never as proof: a transcript says what someone believed, the tables say what happened.

- Microsoft Teams: organizers and co-organizers can download the transcript after the meeting as a `.docx` or `.vtt` file by default ([Teams](https://support.microsoft.com/en-us/office/view-live-transcription-in-microsoft-teams-meetings-dc1a8f23-2e20-4684-885e-2152e06a4a8b), read 2026-11-29).
- Google Meet saves transcripts in the organizer's Google Drive, in the folder "Google Meet", in certain Workspace editions ([Meet](https://support.google.com/meet/answer/12849897), read 2026-11-29).
- Claude's upload page lists DOCX and TXT and does not list `.vtt` ([upload files](https://support.claude.com/en/articles/8241126-upload-files-to-claude), read 2026-11-29). Prefer `.docx`, or copy the transcript as plain text, as the kit does.
- Before you attach a transcript: replace names by roles, as in `notes/`, and keep out anything about a customer or an employee.

## Getting each source into one database

Cheap routes, each read 2026-11-29:

- Google states the Google Ads API is free to use at its Explorer, Basic and Standard access levels ([access levels](https://developers.google.com/google-ads/api/docs/productionize/access-levels)).
- Google Analytics 4 exports to BigQuery daily; standard properties have a daily limit of one million events, a BigQuery sandbox is free, and costs arise on the BigQuery side beyond it ([GA4 export](https://support.google.com/analytics/answer/9358801)).
- Stripe exports its balance summary report as CSV, with an itemized list of transactions, and offers the same reports through its Reports API ([Stripe reports](https://docs.stripe.com/reports/balance)).

The shape stays the one of this kit: one table per source, one day column each, a change log, and a morning check that first checks the data status (is every table there and current?) before it says anything about movement.
