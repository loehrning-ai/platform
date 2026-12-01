# Connecting Claude to your data

As of 2026-11-30. Every product fact below was read on the vendor's own page on the day named next to it, linked; vendor pages change. What could not be verified is left out. The kit itself needs none of this: its data is invented and fits in a chat.

There are two ways to bring Claude to the data: files into the chat, or the database over MCP, read only. The section “Every morning on a schedule” shows how a schedule starts the morning check. Next to them sit the text sources (meeting transcripts, support tickets, the change log), which Claude reads as files.

## The kit in Claude Code with `sivec.db`

Claude Code only (from Pro); for a chat in claude.ai or in Claude Desktop the kit has steps only for the CSV files (`START-HERE.md`).

1. In a terminal in the kit folder, build `sivec.db` with `python3 tools/build_db.py`.
2. Connect it read only through DBHub {{claude.dbhub_version}} with `tools/dbhub.toml`, which sets `readonly = true` (the command is in section 2 below; needs Node.js {{claude.node_min}} or later). Never `--dsn` alone: that connection can write.
3. Claude Code has no project instructions and no project knowledge: start it in the kit folder and send first "Read project-instructions.md, known-causes.md and data/data-dictionary.md and follow them."
4. Then paste the text of `prompts/step1.md` and go on as `START-HERE.md` says. Over MCP Claude uses the tables and views of `sivec.db` and loads nothing (rule 1 of `project-instructions.md`).

## 1. Upload files

What the kit does: attach the CSV files of `data/` to a chat, and Claude counts in its sandbox.

- Claude runs code on uploaded files on every plan (Free, Pro, Max, Ultra, Team and Enterprise), on the web, in Claude Desktop and in Claude Mobile, and CSV files can be uploaded for data analysis ([create and edit files](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude), read 2026-11-30). On Free, Pro, Max and Ultra code execution is on by default; check that it is on under Settings, Capabilities. On Team and Enterprise the organization's owner decides (same page).
- A chat takes up to {{claude.chat_files}} files; supported types include CSV, TXT, JSON, DOCX, XLSX and PDF ([upload files](https://support.claude.com/en/articles/8241126-upload-files-to-claude), read 2026-11-30). The kit's data files fit. The kit names no size limit per file: two of the vendor's pages give different ones (`sources-2026-11-30.md`).
- In a Claude project, put the CSV files into a chat, not into the project knowledge: on Free the project knowledge must fit into Claude's context window, and more room comes only with paid plans (same page). Chats in a project share only what is in the project knowledge ([projects](https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects), read 2026-11-30), so `known-causes.md` goes there, and again after every change.

For a company: export the few tables your question needs, cut them to the period and the columns, and never attach rows about people. Aggregates are enough for a root cause.

## 2. A direct database connection

With a direct connection, Claude queries a database itself, with a login that may only read. The connection runs over MCP (Model Context Protocol): an open standard that lets Claude use another program, here a database, as a tool. Which kind you need depends on where the database lives:

- **A database on a server** needs a remote MCP server, which you add to Claude as a custom connector. Custom connectors work on the Free, Pro, Max, Ultra, Team and Enterprise plans; on Free you may add {{claude.free_connectors}} ([custom connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp), read 2026-11-30). A custom connector connects from Anthropic's cloud, not from your computer: the server must be reachable on the internet, and a server on a company network or behind a VPN does not connect (same page). On the Team plan only Owners and Primary Owners add one, then members connect individually (same page).
- **Ready connectors** sit in one directory for claude.ai, Claude Desktop, mobile, Claude Code and Cowork; verification there is expressly not a security audit ([directory](https://claude.com/docs/connectors/directory), read 2026-11-29). Listed on 2026-11-29: Google Cloud BigQuery by Google ([page](https://claude.com/marketplace/connectors/bigquery)), Snowflake by Snowflake ([page](https://claude.com/marketplace/connectors/snowflake)), Supabase by Supabase for PostgreSQL ([page](https://claude.com/marketplace/connectors/supabase)).
- **A database file on your computer**, such as the kit's `sivec.db`, needs a local MCP server; a connector cannot reach it. Claude Desktop installs a local server as a desktop extension (a `.mcpb` file) under Settings, Desktop app, "Manage" next to Extensions (in the older layout: Settings, Extensions), on every plan ([local servers](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop), read 2026-11-30). Claude Code adds one with `claude mcp add` ([Claude Code MCP](https://code.claude.com/docs/en/mcp), read 2026-11-30); Claude Code needs a paid plan, from Pro ([setup](https://code.claude.com/docs/en/setup), read 2026-11-30).
- **DBHub** (`@bytebase/dbhub`, MIT licence) is one MCP server for SQLite, Postgres and other databases; the Claude Code documentation uses it as its database example ([DBHub](https://github.com/bytebase/dbhub), read 2026-11-30). Version {{claude.dbhub_version}} needs Node.js {{claude.node_min}} or later when npx starts it ([npm](https://registry.npmjs.org/@bytebase/dbhub), read 2026-11-30).

For the kit, read only, in the folder that holds `sivec.db` (`python3 tools/build_db.py` builds it):

```
claude mcp add --transport stdio sivec -- npx -y @bytebase/dbhub@{{claude.dbhub_version}} --transport stdio --config "$PWD/tools/dbhub.toml"
```

`tools/dbhub.toml` names `sivec.db` and sets `readonly = true` on the tool `execute_sql`. Your shell writes the folder in place of `$PWD`, so the path to `tools/dbhub.toml` is absolute. `claude mcp add` keeps the server for this folder only (local scope, the default); with `-s user` it is there in every folder. A rebuild with `python3 tools/build_db.py` while it runs is fine: it reads the new tables at its next query. `prompts/connector.md` is an exercise for Claude Code: it fetches one source from the kit's mock ads API. Tested on macOS on 2026-11-30 with DBHub {{claude.dbhub_version}}, without `claude mcp add`: DBHub starts with this file, lists its tools, answers a SELECT and refuses an INSERT (`sources-2026-11-30.md`).

Never start DBHub with `--dsn` alone: then its `execute_sql` can also write ([DBHub {{claude.dbhub_version}}](https://raw.githubusercontent.com/bytebase/dbhub/v{{claude.dbhub_version}}/README.md), read 2026-11-30). A TOML file brings its own database, so `--config` and `--dsn` cannot be combined ([command line](https://dbhub.ai/config/command-line), read 2026-11-30). Two more facts from the DBHub documentation (same pages): a relative path in the TOML file counts from the file's own folder, and when every tool is read only, a path that points nowhere stops DBHub at start instead of creating an empty database. In `--dsn`, `sqlite:///sivec.db` means a file at the root of your disk; a file next to you is `sqlite:///./sivec.db`.

Read only, always:

- The Claude Code documentation advises a read-only database user in the connection string, so Claude's queries cannot change data ([Claude Code MCP](https://code.claude.com/docs/en/mcp), read 2026-11-30). A SQLite file such as `sivec.db` has no database users; for it the TOML file above does that job.
- DBHub's read-only mode is a guardrail, not a permission boundary: the database login decides what a connection can do ([read-only mode](https://dbhub.ai/config/read-only-mode), read 2026-11-30). For SQLite it also runs every statement with `PRAGMA query_only = ON` (same page).
- In PostgreSQL the predefined role `pg_read_all_data` reads everything as if it held SELECT rights, and every other access must be granted explicitly ([predefined roles](https://www.postgresql.org/docs/current/predefined-roles.html), read 2026-11-29). Better still: a role that reads only the aggregate views your question needs.

## Every morning on a schedule

The morning check runs every morning and starts Claude only on an alert. The commands are in `SCHEDULING.md`; the facts behind them:

- Schedules in Claude start at Pro; on Free, Claude schedules nothing ([pricing](https://claude.com/pricing), read 2026-11-30). The free route is cron or launchd on your computer: they start the morning check, which is plain Python and needs no Claude plan.
- `claude -p` runs Claude Code without a dialog and reads stdin; for scripts the documentation recommends `--bare`, where only servers from `--mcp-config` connect, no skills load and the variable `ANTHROPIC_API_KEY` must be set ([headless](https://code.claude.com/docs/en/headless), read 2026-11-30).
- A schedule in Claude Desktop (it calls it a scheduled task) runs on your computer with your local files, but only while the app is open and the computer is awake ([scheduled tasks in Claude Desktop](https://code.claude.com/docs/en/desktop-scheduled-tasks), read 2026-11-30).
- The cloud schedule in Claude Code runs without your computer, from Pro, is a research preview, and starts each time from a new copy with no access to local files ([cloud schedule in Claude Code](https://code.claude.com/docs/en/routines), read 2026-11-30). So a local `sivec.db` is reachable only from cron, launchd or a schedule in Claude Desktop with `claude -p`, never from a schedule in the cloud; a company database reaches a schedule in the cloud only through a direct connection (section 2).

## Transcripts and tickets as files

Numbers show what happened; text shows what people decided and heard. The kit holds {{notes.meetings}} invented meeting transcripts in `notes/`, the support tickets in `data/tickets.csv` and the change log in `data/change_log.csv`. Read them as evidence of a decision, never as proof: a transcript says what someone believed, the tables say what happened.

- Microsoft Teams: organizers and co-organizers can download the transcript after the meeting as a `.docx` or `.vtt` file by default ([Teams](https://support.microsoft.com/en-us/office/view-live-transcription-in-microsoft-teams-meetings-dc1a8f23-2e20-4684-885e-2152e06a4a8b), read 2026-11-29).
- Google Meet saves transcripts in the organizer's Google Drive, in the folder "Google Meet", in certain Workspace editions ([Meet](https://support.google.com/meet/answer/12849897), read 2026-11-29).
- Claude's upload page lists DOCX and TXT and does not list `.vtt` ([upload files](https://support.claude.com/en/articles/8241126-upload-files-to-claude), read 2026-11-30). Prefer `.docx`, or copy the transcript as plain text, as the kit does.
- Before you attach a transcript: replace names by roles, as in `notes/`, and keep out anything about a customer or an employee.

## Getting each source into one database

Cheap routes, each read 2026-11-29:

- Google states the Google Ads API is free to use at its Explorer, Basic and Standard access levels ([access levels](https://developers.google.com/google-ads/api/docs/productionize/access-levels)).
- Google Analytics 4 exports to BigQuery daily; standard properties have a daily limit of one million events, a BigQuery sandbox is free, and costs arise on the BigQuery side beyond it ([GA4 export](https://support.google.com/analytics/answer/9358801)).
- Stripe exports its balance summary report as CSV, with an itemized list of transactions, and offers the same reports through its Reports API ([Stripe reports](https://docs.stripe.com/reports/balance)).

The shape stays the one of this kit: one table per source, one day column each, a change log, and a morning check that first checks the data status (is every table there and current?) before it says anything about movement.
