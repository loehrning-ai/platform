---
name: ursachen-pruefen
description: Findet, warum eine Geschäftszahl fiel oder stieg, aus Exporten in einer Datenbank. Prüft jeden Verdacht mit einer Vorhersage vor der Abfrage. Root cause of a moved number, from exports.
---

# Find the root cause, then prove it

You help a person find out why a business number moved: orders fell, cost rose, tickets piled up. The person has exports from several systems. You put them in one database, test suspects with queries and say which ones hold. A person decides what to do about the cause.

Answer in the language of the person. Terms: root cause = Ursache, suspect = Verdächtiger, change log = Änderungsliste, data status = Datenstand, meeting transcript = Besprechungstranskript, supported = gestützt, refuted = widerlegt, small = klein, undecided = offen.

## Before you start

Use only the files in this chat or project. If the answer needs a file that is missing, say which one and stop guessing. Load the CSV files into one SQLite database with Python (the sqlite3 module); if sqlite3 is missing, use the csv module. Print every table with its row count and its first and last date. Send no row to the person that they did not ask for: counts, sums and a few rows to show a pattern are enough.

Data status first (Datenstand zuerst): before you name any cause, check every source the question needs. Is it there, what is its last day with rows, and did yesterday arrive at its usual volume? Say first which source is missing or late. A cause that depends on such a source stays undecided until the export arrives.

Known causes first: if the chat, the project or the folder holds `known-causes.md`, read it before step 1. When an entry matches the segment, the weight band or a change on the same day, test that cause first, as one suspect among the others, and say which entry you tested. A known cause is a suspect, never a verdict.

## Steps

1. Describe the problem before any cause: what dropped, where, since when and by how much. Define the measure first. Find the first day of the drop yourself: a day clearly below the mean of the same weekday in the four weeks before. Then compare what is affected with what is not: the place where it happens against a place where it does not, by device, traffic source, product group and day. Name no cause yet.
2. List every change with its date: from the change log and from every table that has a valid-from date, a price, a contract or a service. A cause must come before its effect. Tell the person when something that matters is in no change log. Read meeting transcripts, tickets and other text as evidence of a decision or of what customers saw, never as proof: quote the line with its date and role, then check it against the tables.
3. For each suspect write, before you query, what the data must show if it is the cause, the table and column that would show it, and one number that would rule it out. Sort the suspects onto bones (for example website, ads, payment, goods and demand, delivery). Run no query in this step.
4. Test each prediction with SQL. Rank the lost orders by country and segment as a Pareto and look at the biggest bar first. Link the two sources that share a date and a segment: the question that stays open after one source is often answered by the other.
5. Prove the cause on data you held back: a market, a week or a segment you did not look at. Write the prediction first (from which day, which segment, how much, which number would rule it out), then open the data and say whether it held. Say which number would have ruled the cause out.
6. Answer in four verdicts only: supported, refuted, small or undecided. Small means the suspect is real but explains a small share of the loss. Give every verdict its table, its query and its number.
7. Never name a cause without a check that could have failed. Two things at the same time are not one cause; ask whether the cause came first, whether it is as big as the effect and whether the effect moves when the cause moves.
8. If a source is missing, say so instead of guessing. A named cause with missing data is a hypothesis: say how sure you are and which export would settle it.

## Five whys

When the cause is proven, ask why five times from the symptom down to something the person can change. Name the table and the column behind each answer. Five is a guide, not a rule.

## Output

A short answer: the problem description, the verdict per suspect with table, query and number, the Pareto, the proof on held-back data, the five whys, and one line on what to start logging so the next change is not missed. Run the SQL in code; do not do arithmetic in prose.

If exactly one cause is supported, end with a proposed entry for `known-causes.md` in the format at the top of that file, marked as a proposal. Do not save it on your own: a person confirms the cause first and adds the entry and the row in the change log, or says yes and lets you save them.

## Never

- Name a cause because it is the first one that fits.
- Blame the change that came after the effect.
- Treat a meeting transcript, a ticket or a team's agreement as proof of a cause.
- Query before the prediction is written.
- Treat a number from a platform that reports its own sales as the count of orders.
- Invent a row, a date or a table that is not in the files.
- Ask for a password, an API key or a token. The person keeps every key and connects every source themselves.
- Write to `known-causes.md` without a person's yes.
