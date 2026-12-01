# Changelog

## 2026-11-30, known causes and a read-only database

- The data and the numbers are unchanged. New: `known-causes.md`, which Claude reads first at every alert (`prompts/on-alert.md` gets rule 7, a proposed entry that a person confirms), `prompts/own-morning-check.md` for your own business, and `tools/dbhub.toml`, which connects `sivec.db` read only through DBHub {{claude.dbhub_version}} (tested on 2026-11-30; never `--dsn` alone); the forms to fill in by hand are gone, Claude writes each prediction before it queries; START-HERE has seven steps; the morning report's last line reads "The prediction first, then the query." and its Date header says 07:15, the time of the schedule; the dated facts moved to `sources-2026-11-30.md`.

## 2026-11-30, clearer words

- The data and the numbers are unchanged. The same words hold everywhere: morning check and morning report, data status, alert, signal to the scheduler, and the file names stay.

## 2026-11-30, data status and meeting transcripts

- The data and every earlier number are unchanged; everything below is added.
- The morning check `tools/daily_digest.py` opens with the data status: each of the {{health.sources}} tables there or missing, its last day, yesterday against the usual. An alert whose segment needs a missing or late table is marked uncertain, and the subject line carries the worst state. `--alert-exit` turns the result into a signal to the scheduler.
- `tools/build_db.py` takes `--skip` and `--stop`, so the kit can show a missing or a stopped export without other data. Two new samples come from them.
- `notes/` holds {{notes.meetings}} invented meeting transcripts, with roles instead of names; `prompts/meetings.md` reads them after step 5, `prompts/on-alert.md` hands an alert to Claude.
- New: `CONNECT.md`. `SCHEDULING.md` has the path of an alert; its command for Claude Code is composed from the vendors' documentation and was not run.
- `tools/check_kit.py` also checks the two new samples, every signal to the scheduler and the dates of the meeting transcripts against `courier_services` and `change_log`; the second count checks the new numbers in `answers/expected.json`.

## 2026-11-29, first edition

- Kit of Workshop 07 (Root Cause Analysis with AI) for the session on 2026-12-10. All data is invented; all code and text were written for this course.
- One seeded generator wrote the {{kit.table_count}} CSV files. Seed {{data.seed}}; both editions hold the same bytes.
- Order of work: the target bands were fixed first (how far Germany falls, how far the Netherlands may move, how big the top of the Pareto is, when the morning check raises its first alert). Then the seeds {{data.seed_range}} were tried against the bands: {{data.seed_fits}} of them fit, and seed {{data.seed}} is the one nearest to the middle of every band. The seed was searched after the bands were fixed, never the bands after the seed.
- Two more counts agree with `answers/expected.json`: a second count with plain loops that shares only the CSV parser with the generator, and the SQL in `answers/solution.sql`, which `tools/check_kit.py` runs on your computer.
- Scripts: `build_db.py`, `daily_digest.py`, `check_kit.py` and a mock ads API. Python 3.9 or newer, no extra packages. `check_kit.py` passed on Python 3.9.6 (the version macOS ships with its command line tools) and on Python 3.13. Python 3.9 reached end-of-life on 2025-10-31, so a newer one is better.
- Not yet checked: how the morning report's HTML looks in Apple Mail and in Gmail on the web; whether the code sandbox of Claude Desktop has `sqlite3` (every prompt carries the csv fallback); whether the setup and the five steps fit within the usage limits of the free Claude plan; a run on Windows.
