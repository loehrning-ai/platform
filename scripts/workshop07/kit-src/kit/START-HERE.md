# Start here

Sivec Outdoor is an invented online shop that suddenly gets fewer orders from Germany. With this kit you find out why with Claude, in five steps and the meetings, six short prompts, as in the workshop. All data is invented; never attach your own customer data here.

1. Project: create a project in claude.ai (every plan, up to {{claude.free_projects}} on Free), paste the text of `project-instructions.md` as its instructions and add `known-causes.md` to the project knowledge. If you like, turn on the skill `ursachen-pruefen` (steps in `METHODS.md`); the prompts work without it.
2. Files: open a chat in the project and attach the {{kit.data_files}} files from `data/`: the {{kit.table_count}} CSV tables and `data/data-dictionary.md`, which holds the counting rules.
3. Prompts: paste `prompts/step1.md` and read the answer, then `prompts/step2.md` to `prompts/step5.md` the same way. Last, attach the {{notes.meetings}} transcripts from `notes/` and paste `prompts/meetings.md`.

What you will see: before each query Claude writes what it expects and which number would rule a suspect out. At the end you know which parcels fell, since which day, which change caused it, what it costs a day and the meeting line where it was decided. Check each number in `answers/ANSWERS.md`.

After the workshop, your own data: `YOUR-DATA.md` shows how to start on Monday in about a quarter of an hour, up to your own morning check with `prompts/own-morning-check.md`.

## More

- `CONNECT.md`: other ways in, such as Claude Code with `sivec.db` read only over MCP, and the ways to your own data.
- `SCHEDULING.md`: the morning check in the terminal (`tools/daily_digest.py`), the schedule and the alarm.
- `prompts/ask.md`: the same question in one sentence, as on the slide; steps 1 to 5 show how Claude gets there.
- `prompts/on-alert.md`: what Claude does on an alert. In a new chat in the project, attach `samples/digest-{{digest.de_first_flag_asof}}.eml.txt`, the {{kit.data_files}} files from `data/` and the {{notes.meetings}} transcripts, then paste it.
- `prompts/withheld.md`: the same case without courier data. In a second project with the same instructions and "Use account memory" turned off (Memory, on the project's page), attach `prompts/withheld-data-dictionary.md` and only the CSV files it names, then paste it.
- `prompts/connector.md`: fetch the ads data from an invented API on your computer, in Claude Code.
- `METHODS.md`: the eight methods, the rules of the morning check and how to turn on the skill.
- `answers/`: the answers to check against (`ANSWERS.md`), the same numbers for `tools/check_kit.py` (`expected.json`) and the SQL (`solution.sql`).
- `samples/`: finished morning reports, two of them with missing or late exports. `outbox/`: where the morning check writes its report.
- `tools/`: the database builder, the morning check, the kit check, the read-only database settings and the invented ads API.
- `CHANGELOG.md`: what changed and when. `sources-2026-11-30.md`: the product facts, with the day they were read.
