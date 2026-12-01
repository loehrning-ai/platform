# For your data

What you can set up on Monday in about a quarter of an hour, on any Claude plan (product facts read {{claude.read|date}}). Use exports without names, e-mail addresses or phone numbers: counts per day are enough.

1. One number, one question. For example orders per day, and "why have they fallen since 3 March?".
2. Export 2 to 4 sources as CSV, each with a day column, for the days of the drop and the {{rules.baseline_weeks}} weeks before: your orders (day, country or channel, product), your list of changes (date and what changed; if you keep none, start one in a spreadsheet now) and every supplier or price table with a valid-from date. Up to {{claude.chat_files}} files fit in one chat.
3. Create a new project and paste these four rules as its instructions. They are this kit's `project-instructions.md` without the parts that belong to the Sivec case, plus the counting rule for your own days:

   1. Use only the files in this chat and in the project knowledge. If a file is missing, say which one.
   2. Prediction first: before any query that tests a suspect, write what the data must show if the suspect is right, and one number that would rule it out.
   3. For every finding give the table, query, number and a verdict: supported, refuted, small or undecided. A transcript shows a decision, not a cause.
   4. Count each day against its usual, the mean of the same weekday in the {{rules.baseline_weeks}} weeks before. The first day of the drop is the first day under {{rules.low_day_pct}} % of its usual.

   Then turn on the skill `ursachen-pruefen` (steps in `METHODS.md`). The skill holds the method: the problem first, then the changes, suspects with a prediction each, the tests, and the proof on data you held back.
4. Attach your files to a chat in the project and paste:

   My number "<name>" has fallen since <day>. Use the skill ursachen-pruefen. First describe the problem from the attached files and list every change with its date, then the suspects, each with a prediction and the number that would rule it out. Stop there and wait for me before you test.

5. Your morning check: in a new chat, attach `METHODS.md` and paste `prompts/own-morning-check.md`. Claude asks five questions about your sources, in words only, and writes the checks for every morning. To run it each morning: a schedule in Claude Desktop from Pro, which runs only while the app is open and the computer is awake; otherwise cron or launchd for the morning check alone (`SCHEDULING.md`).
6. Copy `known-causes.md` into the new project's knowledge, keep the rules and the format, and leave "Entries" empty. Add an entry only after a person has confirmed a cause.
