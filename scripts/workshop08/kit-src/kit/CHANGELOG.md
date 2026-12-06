# Changelog

## {{facts.read_date|date}}, first edition

- Kit of Workshop 08 (Shipping and Running Apps with Claude). All data is invented; all code and text were written for this course.
- One seeded generator wrote the seven data files in `workspace/` (`services.csv`, `services.json`, `checks.csv`, `deployments.jsonl.txt`, `checks-24h.jsonl.txt`, `claims-a.json`, `claims-b.json`). Seed {{data.seed}}; both editions hold the same bytes.
- Order of work: the target bands were fixed first (when the Auftragsboard is released, how long its heartbeat falls silent, how many reminder runs are dropped, how many lines the log has). Then the seeds {{data.seed_range}} were tried against the bands: {{data.seed_fits}} of them fit, and seed {{data.seed}} is the one nearest to the middle of every band. The seed was searched after the bands were fixed, never the bands after the seed.
- A second count with plain loops, sharing only the CSV parser with the generator, equals `answers/expected.json`.
- The scripts in `workspace/` and `answers/ANSWERS.md` run in sh, dash and bash (and busybox, gawk and mawk where they are installed). No Python is needed.
- The vendor and legal facts were read on {{facts.read_date|date}} and stand in `workspace/{{facts.file}}`, each with its page, its quote and its date.
- Not yet checked: a run on Windows, and busybox, gawk and mawk on the machine that built the kit.
