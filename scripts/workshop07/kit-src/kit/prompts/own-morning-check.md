I want a morning check for my own business, built like the one in this kit (`tools/daily_digest.py`, the rules in the attached `METHODS.md`). I describe my sources in words only. Do not ask me for data. If I paste data anyway, do not use it and tell me to remove it.

Ask me one question at a time and wait for each answer:
1. Which sources do I have (for example shop, payments, courier, ads, support tickets), and how does each one reach me: as a CSV export, as a report by e-mail, or from a database?
2. For each source: which column holds the day, which columns split it (country, channel, product group, weight band), and which number per day matters to me?
3. When does each export usually arrive, and from when is it late?
4. Which drop below the usual should raise an alert? If I do not know, suggest a start value, say that it is an estimate, and how to adjust it after a few mornings.
5. Which Claude plan do I use, and is my computer on and awake in the morning?

Then give me, in plain words:
- the checks for every morning: per source, whether it is there and current (data status first); per segment, whether yesterday sits clearly below its usual;
- which alert should start a search, and what the morning report should say;
- the steps to run this every morning on my plan: a schedule in Claude Desktop from Pro (only while the app is open and the computer is awake), otherwise cron or launchd for the morning check alone;
- for a database: a login that may only read, and nothing that can write;
- how to start my own `known-causes.md`, empty, in the format of this kit's file.

Write no code until I ask for it.
