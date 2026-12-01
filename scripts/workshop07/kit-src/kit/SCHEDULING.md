# Every morning on a schedule

As of 2026-11-30. Vendor pages change; the dated facts are in `sources-2026-11-30.md`.

The morning check `tools/daily_digest.py` reads `sivec.db` and writes the morning report as `outbox/digest-<date>.eml` and `.html`. It sends nothing unless you add `--send`. The as-of day is never your computer's clock: without `--as-of` it is the day after the last day in the database. On your own data, pass the day yourself, as in the lines below. The lines below are for your own current exports: on the kit data, a later day, such as today, gives "no current data". Never attach your own customer export to Claude; the morning check reads it on your computer only.

Schedules in Claude start at Pro; on Free, Claude schedules nothing (claude.com/pricing, read 2026-11-30). The free route is cron or launchd below: they start the morning check, which is plain Python and needs no Claude plan. Handing an alert to Claude (the last section) needs Claude Code and an API key from the Claude Console in the variable `ANTHROPIC_API_KEY`: the scripted mode `--bare` never reads the login of your Claude plan (code.claude.com/docs/en/headless, read 2026-11-30).

## Before you set up a schedule

In a terminal in this folder (Mac: type `cd `, drag the folder into the window, press Enter). On Windows write `py` for `python3` (not tested).

1. `python3 tools/build_db.py` builds `sivec.db` from `data/`. On your own data, export current files first.
2. `python3 tools/daily_digest.py --as-of {{digest.de_first_flag_asof}}` once by hand; open the `.html` in `outbox/`.
3. `python3 tools/check_kit.py` passes.

## Sending (off by default)

`--send` reads only these variable names: `DIGEST_SMTP_HOST`, `DIGEST_SMTP_PORT`, `DIGEST_SMTP_USER`, `DIGEST_SMTP_PASSWORD` and `DIGEST_TO`. It refuses unless all five are set, and it uses STARTTLS unless the host is on your own computer. When it cannot send (a variable missing, a port that is not a number, a server it cannot reach), it prints one line and the signal is {{health.exit.failed}}, with or without `--alert-exit`. Put the values in your own environment, never in a file of this kit.

## cron (macOS and Linux)

Run `crontab -e` and add one line. Write the full path of this folder between the quotes and keep the quotes: they hold a folder name with spaces. In a crontab a percent sign must be written as `\%`. Both tools write what they print into `outbox/cron.log`.

```
15 7 * * 1-5 cd "/path/to/this/kit" && /usr/bin/python3 -I tools/build_db.py >> outbox/cron.log 2>&1 && /usr/bin/python3 -I tools/daily_digest.py --as-of "$(date +\%F)" >> outbox/cron.log 2>&1
```

cron skips a run when the computer is asleep (`man launchd.plist`, macOS, 2026-11-29); launchd starts it on the next wake. Tested on macOS on 2026-12-01: this line, run with an empty environment as cron gives it, in a folder whose name holds a space and an umlaut, writes the morning report and the log. Not checked: the cron daemon itself on macOS (it needs Full Disk Access) and on Linux.

## launchd (macOS)

Save as `~/Library/LaunchAgents/com.example.sivec-digest.plist`, with the full path of this folder in its three places, then run `launchctl load ~/Library/LaunchAgents/com.example.sivec-digest.plist` (`man launchctl` calls `load` a legacy subcommand; it still works). To stop it: `launchctl unload` with the same path. What the tools print goes to `outbox/cron.log`.

```
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>com.example.sivec-digest</string>
  <key>WorkingDirectory</key><string>/path/to/this/kit</string>
  <key>ProgramArguments</key>
  <array>
    <string>/bin/sh</string>
    <string>-c</string>
    <string>/usr/bin/python3 -I tools/build_db.py &amp;&amp; /usr/bin/python3 -I tools/daily_digest.py --as-of "$(date +%F)"</string>
  </array>
  <key>StandardOutPath</key><string>/path/to/this/kit/outbox/cron.log</string>
  <key>StandardErrorPath</key><string>/path/to/this/kit/outbox/cron.log</string>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>7</integer><key>Minute</key><integer>15</integer></dict>
</dict>
</plist>
```

Checked on macOS on 2026-11-29: `plutil -lint` accepts the file; on 2026-12-01 it reads as a property list and its command runs. Not checked: that launchd started it at 07:15.

## Windows

Task Scheduler with `py tools\build_db.py` and `py tools\daily_digest.py --as-of <date>`, started in this folder: not tested.

## Schedule in Claude Desktop

Claude Code has schedules in the Desktop app, called "scheduled tasks" there. They sit in the Code tab, so they need a paid plan, from Pro (code.claude.com/docs/en/setup and claude.com/pricing, read 2026-11-30). As of 2026-11-30 the documentation says a local task "only fires while the app is open and your computer is awake", and that a run is skipped when the computer sleeps through the time. When the app starts or the computer wakes, Desktop looks back over the last seven days and starts one catch-up run for the most recently missed time. A task runs on your computer, so it can run the two commands above in this folder. Local tasks need Claude Desktop {{claude.desktop_min}} or later (code.claude.com/docs/en/desktop-scheduled-tasks, read 2026-11-30).

## Cloud schedule in Claude Code, and schedules in Cowork

As of 2026-11-30 the cloud schedule in Claude Code ("scheduled tasks" there) is a research preview, from Pro, and runs at most once an hour (code.claude.com/docs/en/routines, read 2026-11-30). It runs on Anthropic's infrastructure with a new copy of a repository, so it does not see a file on your computer: it cannot read your `sivec.db` unless the data gets there another way. For a company database that a direct connection reaches (`CONNECT.md`, section 2), an alert can also start such a task: an HTTP POST to the task's own endpoint with a bearer token, which the documentation suggests for alerting systems (same page). That endpoint ships under an experimental beta header, and its shapes may change during the research preview. Owners on the Team and Enterprise plans can switch scheduled tasks off for all members.

Cowork has scheduled tasks too, on every paid plan. They run in the cloud, even while your computer sleeps, with your connectors and the files saved to your Claude account; a task that uses a folder on your computer runs only while the computer is awake and Claude Desktop is open (support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork, read 2026-11-30). A task in the cloud does not reach a `sivec.db` on your computer either.

For this kit, use cron, launchd or the schedule in Claude Desktop.

## The alert: signal to the scheduler and subject line

With `--alert-exit`, `tools/daily_digest.py` hands the scheduler a signal (technically: its exit code), so any scheduler knows whether to wake someone:

| Signal to the scheduler | Meaning |
|---|---|
| {{health.exit.calm}} | all quiet: every table there and current, no alert |
| {{health.exit.failed}} | script failed: the morning report could not be written or sent (no database, a wrong `--as-of`, a wrong option, `--send` that could not send) |
| {{health.exit.flagged}} | alert: at least one segment sits clearly below its usual, and the data is in order |
| {{health.exit.data}} | data missing: a table is missing or late, or there is no verdict today; this wins over {{health.exit.flagged}} |

Without `--alert-exit` the signal stays {{health.exit.calm}} whenever the morning report was written (and, with `--send`, sent). The subject line carries the worst state, data status first: `samples/digest-{{health.stale.sample}}.eml.txt` names {{health.stale.missing}} missing and {{health.stale.late}} late tables before the alert, and the alert as uncertain. An alert is uncertain when its segment needs a table that is missing or late ({{health.flag_needs}}).

## On an alert, hand it to Claude

Composed from the Claude Code documentation and the DBHub documentation (both read 2026-11-30). Tested on macOS on 2026-11-30: DBHub {{claude.dbhub_version}} with `tools/dbhub.toml` starts, answers a SELECT and refuses an INSERT. Tested on macOS on 2026-12-01: the script below, with a stand-in for `claude`, asks Claude on an alert and only then, keeps the answer only when Claude succeeded, stops with {{health.exit.failed}} without `ANTHROPIC_API_KEY`, and takes a day as its argument. Not run: the real `claude -p` call; run it once by hand before you schedule it, on the kit's alert day: `sh alarm.sh {{digest.de_first_flag_asof}}`. Save as `alarm.sh` in this folder, with the full path of this folder between the quotes:

```
cd "/path/to/this/kit" || exit 1
PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:/usr/bin:/bin"
day="${1:-$(date +%F)}"
/usr/bin/python3 -I tools/build_db.py >> outbox/cron.log 2>&1 || exit 1
/usr/bin/python3 -I tools/daily_digest.py --as-of "$day" --alert-exit >> outbox/cron.log 2>&1
code=$?
if [ "$code" -eq 1 ]; then exit 1; fi
if [ "$code" -ge 2 ]; then
  if [ -z "$ANTHROPIC_API_KEY" ]; then echo "$day: signal $code, ANTHROPIC_API_KEY is not set, Claude was not asked" >> outbox/cron.log; exit 1; fi
  { cat prompts/on-alert.md; cat known-causes.md; sed '/^Content-Type: text\/html/,$d' "outbox/digest-$day.eml"; cat notes/*.txt; } | claude -p --bare --mcp-config sivec-mcp.json --allowedTools "mcp__sivec__execute_sql,mcp__sivec__search_objects" --permission-prompts none > "outbox/answer-$day.part" 2>> outbox/cron.log || { echo "$day: claude failed, its output is in outbox/answer-$day.part" >> outbox/cron.log; exit 1; }
  mv "outbox/answer-$day.part" "outbox/answer-$day.md"
fi
exit "$code"
```

and `sivec-mcp.json` next to it, with the full path of this folder:

```
{
  "mcpServers": {
    "sivec": {
      "command": "npx",
      "args": ["-y", "@bytebase/dbhub@{{claude.dbhub_version}}", "--transport", "stdio", "--config", "/path/to/this/kit/tools/dbhub.toml"]
    }
  }
}
```

Then a second cron line, in place of the first one (the quotes again hold a folder name with spaces):

```
15 7 * * 1-5 /bin/sh "/path/to/this/kit/alarm.sh"
```

cron starts with a small `PATH`, so `alarm.sh` sets its own: the usual folders of `claude` and of Node.js, which `npx` needs to start DBHub. If `command -v claude` or `command -v npx` prints a folder that is not in that line, add it there. The API key: export `ANTHROPIC_API_KEY` in the environment cron gives the script, never in a file of this kit; on a Mac you can keep it in the keychain and let `alarm.sh`, after the `PATH` line, export `ANTHROPIC_API_KEY` with the value that `security find-generic-password -s anthropic-api-key -w` prints (not tested).

What the pieces do, as the vendors write it (read 2026-11-30):

- `claude -p` runs Claude Code without a dialog, reads stdin and exits 0 on success ([headless](https://code.claude.com/docs/en/headless)).
- `--bare` is the documented mode for scripted calls: only servers from `--mcp-config` connect, no skills and no hooks load, the login of your Claude plan and the keychain are never read, so the variable `ANTHROPIC_API_KEY` must be set in the script's environment, never in a file of this kit; without it `alarm.sh` asks nothing and stops ([headless](https://code.claude.com/docs/en/headless)).
- Because no skill loads, the pipe carries the order of work (`prompts/on-alert.md`), the list of confirmed causes (`known-causes.md`), the text part of the morning report (the `sed` drops its HTML copy) and the transcripts in `notes/`. Claude reads the list first and proposes an entry at the end; a person confirms the cause and adds it.
- `--allowedTools` lets the two DBHub tools run without asking; `--permission-prompts none` denies everything else that would ask, for a job nobody watches. It needs Claude Code `v2.1.259` or later ([headless](https://code.claude.com/docs/en/headless)).
- DBHub {{claude.dbhub_version}} needs Node.js {{claude.node_min}} or later. `tools/dbhub.toml` sets `readonly = true` and names `../sivec.db`, which counts from the folder of the TOML file; when the file is missing, DBHub stops at start instead of creating an empty database ([DBHub](https://dbhub.ai/config/toml)). Never start it with `--dsn` alone: that connection can also write.
- The database is rebuilt from `data/` every morning, so Claude only ever reads a copy. A DBHub that is already running sees the new tables at its next query.

This route needs your computer: cron, launchd or a schedule in Claude Desktop. A schedule in the cloud cannot reach a `sivec.db` on your computer (see above).
