# Root cause sheet

One sheet for today. Write each answer down before Claude answers. Then look it up in the answer key (answers/expected.json), on the line given next to the box. The number counts; the wording does not matter.

## Your first guess, before the case

I think the cause is in this source: ______

Answer key at the end: line {{line:cause.source}}.

## Step 1: Describe the problem

First day of the drop: ______

Answer key: line {{line:problem.first_low_day}}.

## Step 2: Changes

First change in the change log after that: ______

Answer key: line {{line:log.first_after}}.

## Step 3: Your suspect

The source I suspect: ______

The number that would rule it out: ______

Answer key after step 4: line {{line:cause.source}}.

## Step 4: Test

The suspect that holds up: ______ (answer key: line {{line:test.supported}})

Where most of the loss is (Pareto): ______ (answer key: line {{line:pareto.top_segment}})

## Step 5: Your prediction

Austria starts to drop on ______ (day).

The Netherlands drop too: yes / no

Answer key: line {{line:prediction.at_first_low_day}} (Austria), line {{line:prediction.nl_falls}} (Netherlands).

## Day of the decision, after the transcripts

The meeting chose the cheaper courier service on: ______

Answer key: line {{line:notes.decision_date}}.
