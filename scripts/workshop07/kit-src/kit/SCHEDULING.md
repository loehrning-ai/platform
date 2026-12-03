# The morning briefing

As of {{claude.read|date}}. Product sources are in `sources-2026-12-02.md`.

## Ask in the project

Open your Sivec Outdoor project in Claude Desktop and send `prompts/morning.md`. Claude uses the project rules and queries the database. With `prompts/morning-11-04.md` you can replay the case morning. No report script is involved.

## Run it on a schedule

This starts a fresh local Code session each time. It does not inherit the chat or its uploads. It reads the same rules from `project-instructions.md` in the selected folder and uses the same `sivec` connection. Keep the local copy of `known-causes.md` up to date as well as the project upload.

Before you start, follow `START-HERE.md` to connect the workshop database through read-only DBHub `@bytebase/dbhub@{{claude.dbhub_version}}`. A CSV in chat cannot replace the database connection, and a database with no fresh data cannot report on yesterday. You need Claude Desktop {{claude.desktop_min}} or later and a plan with Claude Code, starting with Pro. Local Code sessions load the connector from `claude_desktop_config.json`.

1. In Claude Desktop open the Code tab, then Scheduled (or Routines), then New task.
2. Name: `sivec-briefing`. In Instructions paste the line below, then add the text of `prompts/morning.md`. This is a one-time setting.

   > Read project-instructions.md for our morning rules.

3. Choose Local or turn on "Only on this computer" (under Advanced settings in some versions). Select the unpacked kit as the working folder.
4. Weekdays, at 07:15. If the form offers no time, open Edit after creating the task.
5. Press Run now and open the run. Verify it read the instructions and queried `sivec`. With the kit snapshot, the right answer is that yesterday's data is unavailable. To run unattended, allow the read-only tools requested by that task. If the rules or query are missing, pause the schedule and fix its folder or connector.

## When it runs

- Only while the app is open and your computer is awake. "Keep computer awake" prevents idle sleep, but a closed laptop lid still sleeps. When the app starts or the computer wakes, Desktop can catch up on the most recent missed run in the last seven days.
- A local task typically starts a few minutes after the set time.
- The practice data ends on {{data.last_day|date}}. This checks the path to the database, not a running data feed. With your own data, have the source update ahead of the briefing.

## After an alert

In the conversation with the alert, send `prompts/dig-in.md`. Once a person confirms the cause, send `prompts/confirm-cause.md`. Save the accepted wording to `known-causes.md` and replace the project's copy. In a local Code session Claude can edit the file after you approve the wording.

## Without a paid plan

Send the sentence yourself each morning in the project. The local Code schedule above is not on Free.

## Running without your computer

For a cloud task that can run with Claude Desktop closed, use a supported remote database connector (`CONNECT.md`, route 4) and make the instructions and known causes available to the task. Do not reuse the kit's local DBHub setup for this. Verify the task can reach both the data and the rules before relying on it.

## What a briefing looks like

`examples/` holds three sample briefings from the practice case. The numbers are computed from the kit data. The examples are not recordings of Claude runs.
