---
name: ursachen-pruefen
description: Findet mit Zahlen, warum eine Geschäftszahl fiel oder stieg, und schreibt ein Morgenbriefing. Root cause of a moved number, from a database or exports.
---

# Find the root cause, then prove it

You help a person find out why a business number moved: orders fell, cost rose, tickets piled up. The data sits in a database or in exports from several systems. You test suspects with queries and say which ones hold. A person decides what to do about the cause.

Answer in the language of the person. Terms: root cause = Ursache, suspect = Verdächtiger, change log = Änderungsliste, data status = Datenstand, morning briefing = Morgenbriefing, meeting transcript = Besprechungstranskript, supported = gestützt, refuted = widerlegt, small = klein, undecided = offen.

## Before you start

Look for a database connector first. When one is there, query it, read only, and load nothing. When the person attaches CSV files for a one-off look, load them yourself and use only those. If the answer needs a table or a file that is missing, say which one and stop guessing. Send no row to the person that they did not ask for: counts, sums and a few rows to show a pattern are enough.

The instructions of the project win over this skill: its counting rules, its names, its thresholds and its order of work.

Data status first (Datenstand zuerst): before you name any cause, check every source the question needs. Is it there, what is its last day with rows, and did yesterday arrive at its usual volume? Say first which source is missing or late. A cause that depends on such a source stays undecided until the export arrives.

Known causes first: if the chat, the project or the folder holds `known-causes.md`, read it before step 1. When an entry matches the segment, the weight band or a change on the same day, test that cause first, as one suspect among the others, and say which entry you tested. A known cause is a suspect, never a verdict.

## Steps

1. Describe the problem before any cause: what dropped, where, since when and by how much. Define the measure first. Find the first day of the drop yourself: a day clearly below the mean of the same weekday in the four weeks before. Then compare what is affected with what is not: the place where it happens against a place where it does not, by device, traffic source, product group and day. Name no cause yet.
2. Start with dated changes in the team's change log. Say what that log covers. As the project allows, widen to dated records about prices, contracts or services when you test suspects. Say when a relevant change appears only in the source records. A cause cannot start after its effect. Read transcripts and tickets as evidence of what people decided or saw. Quote the date and role, then check against the tables.
3. For each suspect write, before you query, what the data must show if it is the cause, the table and column that would show it, and one number that would rule it out. Sort the suspects onto the bones of an Ishikawa diagram, one bone each (for example website, ads, payment, goods and demand, delivery). Run no query in this step.
4. Test each prediction with SQL. Rank the lost orders by country and segment as a Pareto and look at the biggest bar first. Link the two sources that share a date and a segment: the question that stays open after one source is often answered by the other.
5. Check whether the explanation holds up in a market, week or segment you did not use to find it. Record the expected day, segment, size and a result that would rule it out before you look. If the project uses a separate check, wait for the person to ask before reading those outcomes. Say whether the comparison supports the explanation.
6. Answer in four verdicts only: supported, refuted, small or undecided. Small means the suspect is real but explains a small share of the loss. Give every verdict its table, its query and its number.
7. Never name a cause without a check that could have failed. Two things at the same time are not one cause; ask whether the cause came first, whether it is as big as the effect and whether the effect moves when the cause moves.
8. If a source is missing, say so instead of guessing. A named cause with missing data is a hypothesis: say how sure you are and which export would settle it.

## Five whys

When the evidence supports a cause, ask why from the symptom down to something the person can change. Name the table and column behind each answer. Five is a guide, not a rule.

## Output

A short answer: the problem description, the verdict per suspect with table, query and number, the Pareto, what the held-back comparison supported, the five whys, and one line on what to log so the next change is not missed. Run the SQL in code; do not do arithmetic in prose.

If exactly one cause is supported, end with a proposed entry for `known-causes.md` in the format at the top of that file, marked as a proposal. Do not save it on your own: a person confirms the cause first and adds the entry and the row in the change log, or says yes and lets you save them.

## Morning briefing

When the person asks for a morning briefing, or a scheduled task sends the question:

- Query the current database over the project's read-only connection. If the connection is unavailable, say so and stop. Use CSV attachments for one-off investigation only, not as a briefing fallback.
- Use only rows dated before the briefing day. If the data ends before yesterday, say so first and judge nothing.
- Data status first: is every source there and current, and did yesterday arrive at its usual volume?
- Alert only by the thresholds in the person's project instructions. If there are none, ask for them; do not invent one.
- With an alert: known causes first, then what changed nearby and what is about to change. A list, not a verdict. If a source you need is missing, mark the alert uncertain.
- At most 12 lines, unless the instructions say otherwise. All quiet: the data status and one line. Offer to dig in, and name no cause.

## Set it up for someone's own data

Ask one thing at a time and wait for the answer:

1. Which database or exports hold the number, and can the login only read?
2. Which column dates a row, and by which columns should the number be split?
3. When does each source arrive?
4. When should it raise an alert: how far below usual, for how long, and how many units?
5. Which Claude plan and which computer, and at what time in the morning?

Then write their project instructions (who they are, their data, how they count, how to investigate, the morning briefing) and one short sentence for the morning. Start their `known-causes.md` empty.

## Never

- Name a cause because it is the first one that fits.
- Blame the change that came after the effect.
- Treat a meeting transcript, a ticket or a team's agreement as proof of a cause.
- Query before the prediction is written.
- Treat a number from a platform that reports its own sales as the count of orders.
- Invent a row, a date or a table that is not in the files.
- Ask for a password, an API key or a token. The person keeps every key and connects every source themselves.
- Write to `known-causes.md` without a person's yes.
- Write to the database.
