# Known causes

Claude reads this file first at every alert (`prompts/on-alert.md` and the skill `ursachen-pruefen`). An entry is a cause a person has confirmed with data. At the next alert it is the first suspect Claude tests, never the verdict.

Rules:
- An entry goes in only after a person has confirmed the cause. Claude proposes the entry; the person saves it, or with Claude Code says yes, and only then Claude saves it.
- Roles, never names. No customer data and no single orders: segments, days and counts only.
- One entry per confirmed cause. If a cause comes back, on a new day or in a new segment, add a line `- Again on: <first day of the drop> · <segment>` to its entry.
- In a Claude project: upload this file to the project knowledge again after every change. Chats in a project share only what is in the project knowledge.

Format of an entry:

```
## <first day of the drop> · <segment> · <cause in one sentence>
- Source of the cause: <table, and the row or setting that changed>
- Proof: <query and number, as in Claude's finding>
- How to recognise it: <segment, weight band, a change on a known day>
- Confirmed by: <role>, on <day>
- Change log: <the row in change_log, or “missing, added on <day>”>
```

## Entries

None yet. Sivec's first entry follows the alert of {{digest.de_first_flag_asof|day}} once a person has confirmed the cause.
