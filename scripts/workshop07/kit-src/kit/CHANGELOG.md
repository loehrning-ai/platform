# Changelog

## 2026-12-01, six short prompts and a page for your own data

- The data and the numbers are unchanged; every line in `answers/expected.json` stays where it was. The live prompts are short (about 50 to 75 words each) and each ends on one result. Loading the data is now the first sentence of `prompts/step1.md`; the old setup prompt is gone. The five whys moved from step 5 to `prompts/meetings.md`, which also asks for the planned saving against the measured one.
- The rules the long prompts carried now sit in two places every chat has: `project-instructions.md` (five rules: prediction first, verdicts, a transcript shows a decision, Austria covered until step 5, no cause before step 4) and the new section "Counting rules" in `data/data-dictionary.md` (the first day of the drop, before and after, order weight, the Pareto, the verdict small, the saving). `prompts/withheld-data-dictionary.md` has the same section without the courier lines.
- `START-HERE.md` is one page: three steps, what you will see, and "More" with one line per file. The Claude Code route moved to `CONNECT.md`. New: `YOUR-DATA.md`, six steps to start on your own data. `answers/ANSWERS.md` follows the order of the prompts and names each prompt file.

## 2026-12-01, sturdier tools and clearer steps

- The data and the numbers are unchanged. `tools/build_db.py` checks every file as it loads (encoding, separator, columns, dates, numbers, ids twice), names the file and the line in one sentence and leaves the old `sivec.db` as it was; an empty cell is NULL; a running DBHub sees a rebuild. `tools/daily_digest.py` judges no movement on a morning without current data, prints its console in the kit's language, gives {{health.exit.failed}} when `--send` could not send, and names the table that set the as-of day. The mock API starts at once, stops on Ctrl+C and on kill. `tools/check_kit.py` also tries the tools on broken inputs. `SCHEDULING.md`: quoted paths, a log for launchd, and an `alarm.sh` that sets its own PATH, needs `ANTHROPIC_API_KEY`, keeps an answer only when Claude succeeded and takes a day to try it on. START-HERE names the route for each Claude app, a new chat for the run without courier data and for the alert, and `answers/ANSWERS.md`.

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
