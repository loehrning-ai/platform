# Every morning on a schedule

As of 2026-11-29. Vendor pages change; the dated facts are in `sources-2026-11-29.md`.

The morning check `tools/daily_digest.py` reads `sivec.db` and writes the morning report as `outbox/digest-<date>.eml` and `.html`. It sends nothing unless you add `--send`. The as-of day is never your computer's clock: without `--as-of` it is the day after the last day in the database. On your own data, pass the day yourself, as in the lines below. The lines below are for your own current exports: on the kit data, a day after its last day gives "no current data". Never attach your own customer export to Claude; the morning check reads it on your computer only.

## Before you set up a schedule

1. `python3 tools/build_db.py` builds `sivec.db` from `data/`. On your own data, export current files first.
2. `python3 tools/daily_digest.py --as-of {{digest.de_first_flag_asof}}` once by hand; open the `.html` in `outbox/`.
3. `python3 tools/check_kit.py` passes.

## Sending (off by default)

`--send` reads only these variable names: `DIGEST_SMTP_HOST`, `DIGEST_SMTP_PORT`, `DIGEST_SMTP_USER`, `DIGEST_SMTP_PASSWORD` and `DIGEST_TO`. It refuses unless all five are set, and it uses STARTTLS unless the host is on your own computer. Put the values in your own environment, never in a file of this kit.

## cron (macOS and Linux)

Run `crontab -e` and add one line. In a crontab a percent sign must be written as `\%`.

```
15 7 * * 1-5 cd /path/to/this/kit && /usr/bin/python3 -I tools/build_db.py > /dev/null && /usr/bin/python3 -I tools/daily_digest.py --as-of "$(date +\%F)" >> outbox/cron.log 2>&1
```

cron skips a run when the computer is asleep (`man launchd.plist`, macOS, 2026-11-29); launchd starts it on the next wake. Checked on macOS on 2026-11-29: the command, run with the small environment cron gives, writes the morning report. Not checked: the cron daemon itself on macOS (it needs Full Disk Access) and on Linux.

## launchd (macOS)

Save as `~/Library/LaunchAgents/com.example.sivec-digest.plist`, then `launchctl load` it (`man launchctl` calls `load` a legacy subcommand; it still works).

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
    <string>/usr/bin/python3 -I tools/build_db.py &gt; /dev/null &amp;&amp; /usr/bin/python3 -I tools/daily_digest.py --as-of "$(date +%F)"</string>
  </array>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>7</integer><key>Minute</key><integer>15</integer></dict>
</dict>
</plist>
```

Checked on macOS on 2026-11-29: `plutil -lint` accepts the file. Not checked: that launchd started it at 07:15.

## Windows

Task Scheduler with `python tools\build_db.py` and `python tools\daily_digest.py --as-of <date>`: not tested.

## Schedule in Claude Desktop

Claude Code has schedules in the Desktop app, called "scheduled tasks" there. As of 2026-11-29 the documentation says a local task "only fires while the app is open and your computer is awake", and that a run is skipped when the computer sleeps through the time. After a sleep, Desktop starts one catch-up run for the most recently missed time, up to 7 days back. A task runs on your computer, so it can run the two commands above in this folder. Plan: Claude Code is not part of the free Claude plan (claude.com/pricing, read 2026-11-29); local tasks need Claude Desktop 1.1.5368 or later (code.claude.com/docs/en/desktop-scheduled-tasks, read 2026-11-29).

## Schedule in the cloud

As of 2026-11-29 schedules in the cloud ("scheduled tasks" there) are a research preview. They run on Anthropic's infrastructure with a new copy of a repository, so they do not see a file on your computer: a schedule in the cloud cannot read your `sivec.db` unless the data gets there another way. For this kit, use cron, launchd or the schedule in Claude Desktop. For a company database that a direct connection reaches (`CONNECT.md`, section 2), an alert can also start a task in the cloud: an HTTP POST to the task's own endpoint with a bearer token, which the documentation suggests for a monitoring tool (code.claude.com/docs/en/routines, read 2026-11-29). That endpoint ships under an experimental beta header, and its shapes may change during the research preview. Owners on the Team and Enterprise plans can switch schedules in the cloud off for everyone.

## The alert: signal to the scheduler and subject line

With `--alert-exit`, `tools/daily_digest.py` hands the scheduler a signal (technically: its exit code), so any scheduler knows whether to wake someone:

| Signal to the scheduler | Meaning |
|---|---|
| {{health.exit.calm}} | all quiet: every table there and current, no alert |
| {{health.exit.failed}} | script failed: the morning report could not be written or sent (no database, a wrong `--as-of`, a wrong option, `--send` without the five variables) |
| {{health.exit.flagged}} | alert: at least one segment sits clearly below its usual, and the data is in order |
| {{health.exit.data}} | data missing: a table is missing or late, or there is no verdict today; this wins over {{health.exit.flagged}} |

Without `--alert-exit` the signal stays {{health.exit.calm}} whenever the morning report was written. The subject line carries the worst state, data status first: `samples/digest-{{health.stale.sample}}.eml.txt` names {{health.stale.missing}} missing and {{health.stale.late}} late tables before the alert, and the alert as uncertain. An alert is uncertain when its segment needs a table that is missing or late ({{health.flag_needs}}).

## On an alert, hand it to Claude

Composed from the Claude Code documentation and the DBHub documentation (both read 2026-11-29) and not run by me: run it once by hand before you schedule it. Save as `alarm.sh` in this folder:

```
cd /path/to/this/kit || exit 1
day="$(date +%F)"
/usr/bin/python3 -I tools/build_db.py > /dev/null || exit 1
/usr/bin/python3 -I tools/daily_digest.py --as-of "$day" --alert-exit >> outbox/cron.log 2>&1
code=$?
if [ "$code" -ge 2 ]; then
  { cat prompts/on-alert.md; cat "outbox/digest-$day.eml"; } | claude -p --bare --mcp-config sivec-mcp.json --permission-prompts none > "outbox/answer-$day.md"
fi
```

and `sivec-mcp.json` next to it:

```
{
  "mcpServers": {
    "sivec": {
      "command": "npx",
      "args": ["-y", "@bytebase/dbhub", "--dsn", "sqlite:///./sivec.db"]
    }
  }
}
```

Then a second cron line, in place of the first one:

```
15 7 * * 1-5 /bin/sh /path/to/this/kit/alarm.sh
```

What the pieces do, as the vendors write it (read 2026-11-29):

- `claude -p` runs Claude Code without a dialog, reads stdin and exits 0 on success ([headless](https://code.claude.com/docs/en/headless)).
- `--bare` is the documented mode for scripted calls: only servers from `--mcp-config` connect, the login of your Claude plan is not read, and the variable `ANTHROPIC_API_KEY` must be set in your environment, never in a file of this kit ([headless](https://code.claude.com/docs/en/headless)).
- `--permission-prompts none` is for a job nobody watches; it needs Claude Code `v2.1.259` or later ([headless](https://code.claude.com/docs/en/headless)).
- DBHub reads SQLite. Write the path as `sqlite:///./sivec.db`, three slashes and `./`: `sqlite:///sivec.db` means a file at the root of your disk, and a path that points nowhere quietly creates a new, empty database ([DBHub](https://dbhub.ai/config/command-line)). A morning check on an empty database would then report every table missing.
- The database is rebuilt from `data/` every morning, so Claude only ever reads a copy.

This route needs your computer: cron, launchd or a schedule in Claude Desktop. A schedule in the cloud cannot reach a `sivec.db` on your computer (see above).
