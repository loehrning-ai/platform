Today's digest raised an alarm; it comes with this message. Work with `sivec.db` and the transcripts in `notes/`, read only, and keep this order:
1. Data health first: read the data health section of the digest. If a flagged segment needs a source that is missing or late, stop here and write only which source is missing and who exports it.
2. Frame: which segment, since which day, how many orders are short of the usual.
3. Changes: everything in change_log and courier_services in the {{rules.change_window_days}} days before the first low day, plus every decision from the transcripts in `notes/` in that window.
4. Suspects: for each suspect a prediction and the number that would prove it wrong, before you query.
5. Test: one query per suspect, then Pareto by country and weight band, then the join to the source of the cause.
6. Write a cause card: table, query, number, verdict and, if there is one, the line from `notes/`. A transcript is evidence of a decision, not proof. Do not propose an action.
