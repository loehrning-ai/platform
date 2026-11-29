# RCA sheet

One A4 for the room. Write on it before Claude answers; check afterwards against the line of `answers/expected.json` that the box names. Check the number, not the wording.

## Box 0, before the case

My first suspect: the cause sits in ______ (one source).

Check at the end: `cause.source`, answers/expected.json, line {{line:cause.source}}.

## Box 1, after step 3

Source of the cause: ______

The number that would prove me wrong: ______

Check after step 4: `cause.source`, line {{line:cause.source}}.

## Strip S1 to S4, one word each before Claude answers

| Strip | What you write | Check |
| --- | --- | --- |
| S1, step 1 | first low day: ______ | `problem.first_low_day`, line {{line:problem.first_low_day}} |
| S2, step 2 | first change entered after it: ______ | `log.first_after`, line {{line:log.first_after}} |
| S3, step 3 | the suspect that holds: ______ | `test.supported`, line {{line:test.supported}} |
| S4, step 4 | biggest loss in the Pareto: ______ | `pareto.top_segment`, line {{line:pareto.top_segment}} |

## Box 2, before step 5

Austria starts to fall on ______ (day).

The Netherlands fall: yes / no

Check: `prediction.at_first_low_day`, line {{line:prediction.at_first_low_day}}; `prediction.nl_falls`, line {{line:prediction.nl_falls}}.
