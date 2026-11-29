# Scheduling

As of 2026-11-29. Vendor pages change; the dated facts are in `sources-2026-11-29.md`.

`tools/daily_digest.py` reads `sivec.db` and writes `outbox/digest-<date>.eml` and `.html`. It sends nothing unless you add `--send`. The as-of day is never your computer's clock: without `--as-of` it is the day after the last day in the database. On your own data, pass the day yourself, as in the lines below. The lines below are for your own fresh exports: on the kit data, a day after its last day gives "no fresh data". Never attach your own customer export to Claude; the digest reads it on your computer only.

## Before you schedule

1. `python3 tools/build_db.py` builds `sivec.db` from `data/`. On your own data, export fresh files first.
2. `python3 tools/daily_digest.py --as-of {{digest.de_first_flag_asof}}` once by hand; open the `.html` in `outbox/`.
3. `python3 tools/check_kit.py` passes.

## Sending (off by default)

`--send` reads only these variable names: `DIGEST_SMTP_HOST`, `DIGEST_SMTP_PORT`, `DIGEST_SMTP_USER`, `DIGEST_SMTP_PASSWORD` and `DIGEST_TO`. It refuses unless all five are set, and it uses STARTTLS unless the host is on your own computer. Put the values in your own environment, never in a file of this kit.

## cron (macOS and Linux)

Run `crontab -e` and add one line. In a crontab a percent sign must be written as `\%`.

```
15 7 * * 1-5 cd /path/to/this/kit && /usr/bin/python3 -I tools/build_db.py > /dev/null && /usr/bin/python3 -I tools/daily_digest.py --as-of "$(date +\%F)" >> outbox/cron.log 2>&1
```

cron skips a run when the computer is asleep (`man launchd.plist`, macOS, 2026-11-29); launchd starts it on the next wake. Checked on macOS on 2026-11-29: the command, run with the small environment cron gives, writes the digest. Not checked: the cron daemon itself on macOS (it needs Full Disk Access) and on Linux.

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

## A scheduled task in Claude Desktop

Claude Code has scheduled tasks in the Desktop app. As of 2026-11-29 the documentation says a local task "only fires while the app is open and your computer is awake", and that a run is skipped when the computer sleeps through the time. After a sleep, Desktop starts one catch-up run for the most recently missed time, up to 7 days back. A task runs on your computer, so it can run the two commands above in this folder. Plan: Claude Code is not part of the Free plan (claude.com/pricing, read 2026-11-29); local tasks need Claude Desktop 1.1.5368 or later (code.claude.com/docs/en/desktop-scheduled-tasks, read 2026-11-29).

## A scheduled task in the cloud

As of 2026-11-29 cloud scheduled tasks are a research preview. They run on Anthropic's infrastructure with a fresh copy of a repository, so they do not see a file on your computer: a cloud task cannot read your `sivec.db` unless the data reaches it another way. For this kit, use cron, launchd or the Desktop task.
