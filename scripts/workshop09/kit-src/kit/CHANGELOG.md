# Changes

## 2026-12-06

- First version. Birkenhof Software UG is invented, one year after Workshop 08: five people, {{kit.app_count|word}} apps, one bill a month.
- A generator with a fixed start value (seed {{data.seed}}) makes the files in `workspace/`: bill and usage for {{data.bill_month}}, the inventory of {{data.inventory_day|date}}, {{kit.action_count|word}} actions, {{rows.steps}} shuffled steps, two configurations of the scheduled task nachtlauf and its heartbeat.
- The bands for every number were fixed before any seed was searched. The search ran from {{data.seed_from}} to {{data.seed_to}}; {{data.seed_fits}} seeds fitted, the first was taken.
- A second count, which shares only the CSV reader with the generator, works out every value in `answers/expected.json` again from the files.
- All prices are invented and match no vendor's list price. All addresses end in .example.
- Facts with a date: `workspace/{{facts.file}}`, read on {{facts.read_date|date}}.
