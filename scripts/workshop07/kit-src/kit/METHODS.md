# Methods

Eight methods, in the order the case uses them. Each block says what the method does, the rule this kit applies and the step where you meet it. The numbers of the rules also sit in `tools/digest.json`; the morning check (`tools/daily_digest.py`) uses the same ones.

## 1. Problem statement

Describe what dropped, where, since when and by how much, and decide first what you measure. Here it is orders per day, each day against the same weekday of the {{rules.baseline_weeks}} weeks before. Rule: a day is part of the drop when it is below {{rules.low_day_pct}} % of the mean of the same weekday in the {{rules.baseline_weeks}} weeks before. Step 1.

## 2. Compare

Put side by side where the problem happens (affected) and where it could happen but does not (not affected): Germany against the Netherlands, by device, traffic source, product group and day. The column where the two differ is the lead. Step 1. Source: Kepner and Tregoe, 1960s (problem specification).

## 3. Changes

List every change with its date, from the change log and from every table that has a valid-from date, a price or a contract. A cause must come before its effect. Rule: look {{rules.change_window_days}} days before the first day of the drop. Step 2. Source: the US Department of Energy lists change analysis in DOE-STD-1197-2024.

## 4. Ishikawa

The fishbone: one bone per area where a cause could sit: shop update, ads, payment, goods and demand, delivery. A bone is a place to look, not yet a cause. Step 3. Source: ASQ, named for Kaoru Ishikawa.

## 5. Pareto

Rank the lost orders by country and weight band and look at the biggest bar first. Rule: a verdict "small" means at most {{rules.small_share_pct}} % of the lost orders. The weight bands split at {{rules.weight_split_g}} g. Step 4. Source: ASQ glossary (Juran named the "vital few"); 80/20 is a rule of thumb.

## 6. Five whys

Ask why from the symptom down to a cause you can change. Five is a guide, not a rule. Each answer names its table and column. With the transcripts, `prompts/meetings.md`. Source: lean.org lexicon, Taiichi Ohno's example of a stopped machine (Ohno 1988, p. 17); five is not the point.

## 7. Just chance? Two lines rising together prove nothing

Two things that happen at the same time are not yet a cause. Ask three things: did the cause come first, is the link between cause and effect strong, does the effect move when the cause is changed. A change that touches the same place and comes close in time is the usual trap: check whether it came before the first day of the drop, and whether a segment that got it too stayed level. Steps 2 and 4. Source: Bradford Hill, 1965 (temporality, strength, experiment); his list is not a checklist.

## 8. Predict first

Before Claude queries, it writes down what the data must show if the suspect is right and one number that would rule it out. Then uncover the data you held back. Rules for the verdicts: supported when the drop starts on the day of the change and moves only the parcels it should; refuted when the number that would rule the suspect out shows up and the suspect explains none of the lost orders; small when the change really happened and cost some orders but explains at most {{rules.small_share_pct}} % of them, even when its ruling-out number shows up (then it is ruled out as the main cause, not as a cause); undecided when the data cannot say. Step 5.

## The rules of the morning check

- Data status first: before the morning check counts any movement, it checks each of the {{health.sources}} tables: is it there, is its last day with rows recent enough (yesterday; for shipments, which leave on weekdays only, {{health.max_age_shipments_days}} days), and for the daily tables are yesterday's rows near the usual. Status: in order, late, few rows or missing. "Current" counts the tables that are there and not late.
- Uncertain: an alert is marked uncertain when its segment needs a table that is missing or late ({{health.flag_needs}}). The subject line carries the worst state. With `--alert-exit` the morning check hands a signal to the scheduler: {{health.exit.calm}} all quiet, {{health.exit.failed}} script failed, {{health.exit.flagged}} alert, {{health.exit.data}} data missing.
- Alert: a country and weight band gets an alert when each of its last {{rules.flag_days}} full days is at most {{rules.flag_day_pct}} % of its same-weekday mean and together they are at least {{rules.flag_orders_short}} orders short.
- Volume: yesterday's rows against the same-weekday mean, reported beyond {{rules.volume_pct}} %; only tables with at least {{rules.volume_min_rows}} rows a day.
- Nearby changes: for each segment with an alert, from {{rules.change_window_days}} days before its first day of the drop to yesterday, from `change_log` and `courier_services`.
- Announced: courier services that start in the next {{rules.announce_days}} days.
- Last line, always: "The prediction first, then the query."

## The skill `ursachen-pruefen`

The same rules as a skill for your own case. Download `ursachen-pruefen.zip` from loehrning.ai/skills/ursachen-pruefen.zip; it is not inside this kit. When the chat, the project or the folder holds `known-causes.md`, the skill reads it first. The steps follow.

### claude.ai and the desktop app

1. In “Settings”, “Capabilities”, turn on “Code execution and file creation” (“Create and edit files” in the new layout).
2. Open claude.ai/customize/skills.
3. Choose “+”, then “Create skill”, then “Upload a skill”, and pick the zip file.
4. Turn the skill on.

On Team and Enterprise an admin can turn user skills off.

### Claude Code

For all projects: `unzip ursachen-pruefen.zip -d ~/.claude/skills/`

For this repository only: `unzip ursachen-pruefen.zip -d .claude/skills/`

SKILL.md then sits in skills/ursachen-pruefen/ (global or in the repository). Type /ursachen-pruefen or just ask.

With the same claude.ai login, Claude Code (v2.1.273 or later) loads the skills you turned on in claude.ai by itself; do not unzip them there a second time. With an API key or Bedrock: unzip.

### Project instructions

1. Open claude.ai/projects and choose “New Project”.
2. On the right, open “Set project instructions”, paste the text, choose “Save instructions”.
3. Add the kit files to the project knowledge with “+”.

Projects work on every plan, up to five on Free.

### For this kit

- Code execution: on Free, Pro, Max and Ultra it is on already, so check that it is on; on Team and Enterprise your organization decides.
- Project knowledge: add only `known-causes.md`, again after every change. The CSV files go into a chat in the project, up to {{claude.chat_files}} files per chat, not into the project knowledge: on Free all of the project knowledge must fit into Claude's context window.
- On Free you have up to {{claude.free_projects}} projects.
