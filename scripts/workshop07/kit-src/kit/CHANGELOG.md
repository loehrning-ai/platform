# Changelog

## 2026-12-02, a connected database, short questions, a briefing every morning

- The data is unchanged. Claude now reads a database instead of attached files: `python3 tools/build_db.py` builds `sivec.db` once, and DBHub {{claude.dbhub_version}} reads it, read only (`START-HERE.md`).
- `project-instructions.md` explains the business, the data, how to count, how to investigate and the morning briefing in five sections. The prompts are short, at most twenty words; new are `prompts/look.md`, `prompts/morning.md`, `prompts/morning-11-04.md`, `prompts/morning-11-11.md`, `prompts/dig-in.md`, `prompts/confirm-cause.md` and `prompts/my-setup.md`.
- Ask Claude for the morning briefing in the project. An optional local Desktop task uses the same rules and database (`SCHEDULING.md`). The kit's report program and mock ads API are gone. `examples/` contains three worked examples, not Claude recordings.
- `answers/ANSWERS.md`, `YOUR-DATA.md`, `CONNECT.md`, `METHODS.md` and the dated facts (`sources-2026-12-02.md`) follow. The keys of the removed parts are gone from `answers/expected.json`.

## 2026-11-30 and 2026-12-01, known causes, transcripts, clearer texts

- Added `known-causes.md`, {{notes.meetings}} invented meeting transcripts in `notes/`, the data status check, `CONNECT.md`, `YOUR-DATA.md` and the read-only setting `tools/dbhub.toml`; the forms to fill in by hand are gone. The data stayed the same.

## 2026-11-29, first edition

- Kit of Workshop 07 (Root Cause Analysis with AI) for the session on 2026-12-10. All data is invented; all code and text were written for this course.
- One seeded generator wrote the {{kit.table_count}} CSV files. Seed {{data.seed}}; both editions hold the same bytes.
- Order of work: the target bands were fixed first (how far Germany falls, how far the Netherlands may move, how big the top of the Pareto is, when the morning briefing raises its first alert). Then the seeds {{data.seed_range}} were tried against the bands: {{data.seed_fits}} of them fit, and seed {{data.seed}} is the one nearest to the middle of every band. The seed was searched after the bands were fixed, never the bands after the seed.
- Two more counts agree with `answers/expected.json`: a second count with plain loops that shares only the CSV parser with the generator, and the SQL in `answers/solution.sql`.
- Not yet checked: a run on Windows.
