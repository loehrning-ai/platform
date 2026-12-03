# Connecting Claude to your data

As of {{claude.read|date}}. Every product fact below was read on the vendor's own page on the day named next to it, linked; vendor pages change. What could not be verified is left out.

Claude queries the database through MCP (Model Context Protocol). The support tickets and change log are tables in that database. Attach meeting transcripts as files when you want to ask what was decided.

## 1. Claude Desktop with the database on your computer

This is the route of `START-HERE.md`: build `sivec.db` once with `python3 tools/build_db.py` (Windows: `py tools\build_db.py`, not tested), enter the server in `claude_desktop_config.json` (Settings, Developer, Edit Config), quit Claude completely and open it again ([connect local servers](https://modelcontextprotocol.io/docs/develop/connect-local-servers.md), read 2026-12-02).

- The server is DBHub `@bytebase/dbhub@{{claude.dbhub_version}}`; it needs Node.js {{claude.node_min}} or later ([npm](https://registry.npmjs.org/@bytebase/dbhub), read 2026-12-02).
- `tools/dbhub.toml` names `sivec.db` next to the folder `tools/` and sets `readonly = true` on the tool `execute_sql`. A relative path in that file counts from the file's own folder ([DBHub TOML](https://dbhub.ai/config/toml), read 2026-12-02).
- Tested on macOS on 2026-12-02 without the Claude app: DBHub starts with this file from another folder, offers `execute_sql` and `search_objects`, answers a SELECT, rejects statements that write (among them DELETE, UPDATE and CREATE) with `READONLY_VIOLATION`, and leaves the database file unchanged. Without `sivec.db` it stops at start. Not tested: the screens of Claude Desktop, and Windows.
- A server entered here runs on your computer. It is not available in claude.ai or in Cowork sessions that run in the cloud ([custom connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp), read 2026-12-02).
- DBHub's read-only mode is a guardrail, not a permission boundary ([read-only mode](https://dbhub.ai/config/read-only-mode), read 2026-12-02). For SQLite it also runs every statement with `PRAGMA query_only = ON` (same page).
- Never start DBHub with `--dsn` alone: then its `execute_sql` can also write ([DBHub {{claude.dbhub_version}}](https://raw.githubusercontent.com/bytebase/dbhub/v{{claude.dbhub_version}}/README.md), read 2026-11-30).

## 2. Claude Code

Claude Code needs a paid plan, from Pro ([setup](https://code.claude.com/docs/en/setup), read 2026-11-30). The Code tab of Claude Desktop already loads the servers of `claude_desktop_config.json` ([desktop](https://code.claude.com/docs/en/desktop), read 2026-12-02). In a terminal, either import them with `claude mcp add-from-claude-desktop` (macOS and Windows Subsystem for Linux only, [Claude Code MCP](https://code.claude.com/docs/en/mcp), read 2026-12-02), or add the server in the kit folder:

```
claude mcp add --transport stdio sivec -- npx -y @bytebase/dbhub@{{claude.dbhub_version}} --transport stdio --config "$PWD/tools/dbhub.toml"
```

You can also add the server block from `START-HERE.md` to `.mcp.json` in the folder. Local Code sessions do not inherit chat Project instructions or uploads. Start in the kit folder and ask it to read `project-instructions.md`, `known-causes.md` and `data/data-dictionary.md`. For the scheduled Code session, see `SCHEDULING.md`.

## 3. CSV files in a chat, for one question

- Claude runs code on uploaded files on every plan (Free, Pro, Max, Ultra, Team and Enterprise), and CSV files can be uploaded for data analysis ([create and edit files](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude), read 2026-11-30). On Free, Pro, Max and Ultra code execution is on by default; check that it is on under Settings, Capabilities.
- A chat takes up to {{claude.chat_files}} files ([upload files](https://support.claude.com/en/articles/8241126-upload-files-to-claude), read 2026-11-30). The kit's data files fit.
- In a Claude project, put the CSV files into the chat, not into the project knowledge: on Free the project knowledge must fit into Claude's context window (same page).

For a company, export only the aggregate tables, dates and columns your question needs. A chat attachment is a snapshot. The recurring briefing needs a database connection and a source that loads on time.

## 4. A database on the internet, through a connector

- A database on a server needs a remote MCP server, which you add to Claude as a custom connector. Custom connectors work on the Free, Pro, Max, Ultra, Team and Enterprise plans; on Free you may add {{claude.free_connectors}} ([custom connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp), read 2026-12-02). A custom connector connects from Anthropic's cloud, not from your computer: the server must be reachable on the internet (same page).
- Ready connectors sit in one directory; verification there is expressly not a security audit ([directory](https://claude.com/docs/connectors/directory), read 2026-11-29). Listed on 2026-11-29: Google Cloud BigQuery by Google ([page](https://claude.com/marketplace/connectors/bigquery)), Snowflake by Snowflake ([page](https://claude.com/marketplace/connectors/snowflake)), Supabase by Supabase for PostgreSQL ([page](https://claude.com/marketplace/connectors/supabase)).
- Give Claude a login that may only read ([Claude Code MCP](https://code.claude.com/docs/en/mcp), read 2026-11-30). In PostgreSQL the predefined role `pg_read_all_data` reads everything as if it held SELECT rights ([predefined roles](https://www.postgresql.org/docs/current/predefined-roles.html), read 2026-11-29). Better still: a role that reads only the aggregate views your question needs.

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

The shape stays the one of this kit: one table per source, one day column each, a change log, and a briefing that first checks the data status (is every table there and current?) before it says anything about movement.
