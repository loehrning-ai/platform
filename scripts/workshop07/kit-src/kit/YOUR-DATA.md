# For your data

How to set this up for one of your own numbers (product facts read {{claude.read|date}}). Only use data you may give Claude, and no personal data you do not need: counts per day are often enough.

1. One number, one question. "Why did <number> fall, and how would I see it after two days?"
2. A database login that may only read. Ask whoever runs your database for a read-only user. DBHub's read-only setting is a guard, not a permission boundary: the login decides what a connection can do. For a first look a CSV export in a chat is enough.
3. Connect it. A database on your computer or network: add it to `claude_desktop_config.json` as in `START-HERE.md`, with your own copy of `tools/dbhub.toml`. Keep the password in an environment variable, never in a file you share, for example `dsn = "postgres://readonly_user:${DB_PASSWORD}@db.example.com:5432/mydb"` ([DBHub TOML](https://dbhub.ai/config/toml)). A database reachable on the internet: add it as a custom connector (`CONNECT.md`, route 4).
4. Put your rules in a project. Use `prompts/my-setup.md` in a chat with Root Cause Check on. Settle what you count, what's normal, when the data arrives and who confirms a cause. Save the rules as your project instructions and start with an empty `known-causes.md`.
5. Ask in the project first. Confirm there's a database query behind the answer. For a schedule, reuse the same rules and database as in `SCHEDULING.md`. Make sure the data loads before the task runs.

## Rehearse on one metric

Start with daily orders by country. Compare a day with the same weekday over the previous four weeks. Write down when yesterday's import is complete, what counts as unusual and who confirms a cause.

Ask “How did yesterday go?” in the project. Open the tool call and check which date and source Claude queried. Match one count against a report you trust. Then try a morning with a missing import. Claude should say what's missing. It should not say all is well. Schedule the briefing only after both checks work.
