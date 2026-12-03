# Methods

Eight methods, in the order the case uses them. Each block says what the method does, the rule this kit applies and the step where you meet it. The same numbers stand in `project-instructions.md`.

## 1. Problem statement

Describe what dropped, where, since when and by how much, and decide first what you measure. Here it is orders per day, each day against the same weekday of the {{rules.baseline_weeks}} weeks before. Rule: a day is part of the drop when it is below {{rules.low_day_pct}} % of the mean of the same weekday in the {{rules.baseline_weeks}} weeks before. Step 1.

## 2. Compare

Put side by side where the problem happens (affected) and where it could happen but does not (not affected): Germany against the Netherlands, by device, traffic source, product group and day. The column where the two differ is the lead. Step 1. Source: Kepner and Tregoe, 1960s (problem specification).

## 3. Changes

Start with the team's change log. In step 2, review the {{rules.change_window_days}} days before the first day of the drop and find the first logged change after it. A cause cannot start after its effect. The log is not complete. When you test the suspects in step 4, check the relevant dated source records too, including the courier tables you left closed in step 2. Source: the US Department of Energy lists change analysis in DOE-STD-1197-2024.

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

## Rules of the morning briefing

This is the section "Morning briefing" of `project-instructions.md`.

- Use only rows dated before the briefing day. If I give a date, brief as of that morning. If the database ends before yesterday, say so first and judge nothing.
- Data status first: is every table there and current? Daily tables end yesterday; shipments may be {{health.max_age_shipments_days}} days old. A daily table with {{rules.volume_min_rows}} rows or more a day that is more than {{rules.volume_pct}} % off usual is a problem.
- Alert: a country and weight band at {{rules.flag_day_pct}} % of usual or less on each of the last two days, together at least {{rules.flag_orders_short}} orders short.
- With an alert: known causes first, then changes of the last {{rules.change_window_days}} days (change_log and courier services) for that country or all, and courier services starting in the next {{rules.announce_days}} days. A list, not a verdict. If a table you need is missing, mark the alert uncertain.
- At most {{rules.briefing_max_lines}} lines. All quiet: the data status and one line.

## Root Cause Check

Use the Root Cause Check skill to run the same method on your own case. Download `root-cause-check.zip` from loehrning.ai/skills/root-cause-check.zip. When the chat, project or folder holds `known-causes.md`, the skill reads it first. Your project instructions take precedence.

### claude.ai and the desktop app

1. In “Settings”, “Capabilities”, turn on “Code execution and file creation” (“Create and edit files” in the new layout).
2. Open claude.ai/customize/skills.
3. Choose “+”, then “Create skill”, then “Upload a skill”, and pick the zip file.
4. Turn the skill on.

On Team and Enterprise an admin can turn user skills off.

### Claude Code

For all projects: `unzip root-cause-check.zip -d ~/.claude/skills/`

For this repository only: `unzip root-cause-check.zip -d .claude/skills/`

SKILL.md then sits in skills/root-cause-check/ (global or in the repository). Type /root-cause-check or just ask.

With the same claude.ai login, Claude Code (v2.1.273 or later) loads the skills you turned on in claude.ai by itself; do not unzip them there a second time. With an API key or Bedrock: unzip.

### Project instructions

1. Open claude.ai/projects and choose “New Project”.
2. On the right, open “Set project instructions”, paste the text, choose “Save instructions”.
3. Add the kit files to the project knowledge with “+”.

Projects work on every plan, up to five on Free.

### For this kit

Name the project “Sivec Outdoor”. The instructions are the text of `project-instructions.md`. Project knowledge holds only `data/data-dictionary.md` and `known-causes.md`, the second again after every change. Free allows up to {{claude.free_projects}} projects. Claude reads the database through the connector of `START-HERE.md`. For one question without a database, the CSV files go into the chat, up to {{claude.chat_files}} files, not into the project knowledge.
