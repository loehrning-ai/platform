# Start here

Sivec Outdoor is an invented shop that suddenly gets fewer orders from Germany. You set Claude up once with the shop's rules and its database, then you ask short questions. All data is invented. Never attach your own customer data to this practice project.

You need Claude Desktop, Node.js {{claude.node_min}} or newer, Python 3.9 or newer for one setup step, and a Claude account. The scheduled briefing needs Claude Pro or higher (as of {{claude.read|date}}). Unzip the kit into a folder that stays, for example in Documents.

## 1. Connect the database (read only)
Build the database once: open a terminal in the kit folder (Mac: type `cd `, drag the folder into the window, press Enter) and run `python3 tools/build_db.py` (Windows: `py tools\build_db.py`, not tested). It writes `sivec.db` from the files in `data/` and prints the full path for the next step.

Then in Claude Desktop open Settings, Developer, Edit Config. Put this into the file, with the full path of your folder:

```json
{
  "mcpServers": {
    "sivec": {
      "command": "npx",
      "args": ["-y", "@bytebase/dbhub@{{claude.dbhub_version}}", "--transport", "stdio", "--config", "/full/path/to/sivec-rca-kit/tools/dbhub.toml"]
    }
  }
}
```

If the file already has other servers, add only the "sivec" block inside "mcpServers". Quit Claude completely and open it again. DBHub then accepts only reading statements.

## 2. Create the project
In Claude Desktop Chat, create a classic project called "Sivec Outdoor". Paste `project-instructions.md` as its instructions. Add `data/data-dictionary.md` and `known-causes.md` to project knowledge. Turn on Root Cause Check if available (`METHODS.md`).

## 3. Check, then ask
Open a chat in the project and send `prompts/look.md`. Open its tool activity. The `sivec` query should find {{kit.table_count}} base tables and {{rows.orders}} orders from {{data.first_day|dayname}} to {{data.last_day|date}}. If the query is missing, fix the connection before you continue.

In that same chat send `prompts/step1.md` to `prompts/step5.md` one at a time. Keep the Austria prediction and check its tool activity before sending `prompts/check-austria.md`. For `prompts/meetings.md` attach the {{notes.meetings}} files from `notes/`. Check the numbers in `answers/ANSWERS.md`.

## Every morning
Ask in the same project with `prompts/morning.md`. Try `prompts/morning-11-04.md` for an example date. For automation, see `SCHEDULING.md`. The local scheduled task runs separately, with the same rules and database.

## If it does not connect
- Look into `~/Library/Logs/Claude/mcp-server-sivec.log`.
- "npx not found": replace "npx" with the full path that `which npx` prints.
- "Unable to open SQLite database file": the path is wrong, or `sivec.db` is not built yet (step 1).
- Windows is not tested; write backslashes in the path twice.

## Only a quick look, without a database
Attach the CSV files from `data/` to a chat in the project and ask. That's a snapshot. A daily briefing needs a database connection and freshly loaded data.

## Your own data
`YOUR-DATA.md`.

## More
- Past the alert: `prompts/morning-11-04.md`, `prompts/dig-in.md`, `prompts/confirm-cause.md`, then `prompts/morning-11-11.md`.
- Without courier data: start a separate chat outside the project with `sivec` off. Paste `project-instructions.md`, then attach `prompts/withheld-data-dictionary.md` and the CSV files except `data/courier_services.csv` and `data/shipments.csv`. Send `prompts/step3.md`, then `prompts/withheld.md`.
- No setup: open the [morning briefing demo](https://loehrning.ai/en/demos/ursachen-mit-ki-finden#morgen-check), find the alert and take out the courier data. What can the shop still report, and what would you request next? Compare with the run without courier data in `answers/ANSWERS.md`.
- Also: `prompts/ask.md` (the question from the slide), `prompts/my-setup.md` (your own data), `CONNECT.md`, `examples/`, `tools/`, `CHANGELOG.md`, `sources-2026-12-02.md`.
