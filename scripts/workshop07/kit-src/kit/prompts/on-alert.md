Today's morning report shows an alert; it comes with this message. Work with `sivec.db`, the transcripts in `notes/` and `known-causes.md`, read only. Read `known-causes.md` first: if an entry matches the segment of the alert, test that cause as the first suspect and name the entry; a known cause is a suspect, not a verdict. Then keep this order:
1. Data status first: read the data status section of the morning report. If a segment with an alert needs a table that is missing or late, stop here and write only which table is missing and who exports it.
2. Describe the problem: which segment, since which day, how many orders are short of the usual.
3. Changes: everything in change_log and courier_services in the {{rules.change_window_days}} days before the first day of the drop, plus every decision from the transcripts in `notes/` in that window.
4. Suspects: for each suspect a prediction and the number that would rule it out, before you query.
5. Test: one query per suspect, then Pareto by country and weight band, then the link to the source of the cause.
6. Write up the result: table, query, number, verdict and, if there is one, the line from `notes/`. A transcript is evidence of a decision, not proof. Do not propose an action.
7. Propose an entry: if exactly one cause is supported, end with a draft entry for `known-causes.md` in the format at the top of that file, and a draft row for `change_log`, both marked as a proposal. Save neither: a person confirms the cause first and adds them. This is a record, not an action.
