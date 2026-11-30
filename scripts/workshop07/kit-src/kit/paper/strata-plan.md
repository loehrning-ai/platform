# Your source plan

One row per source your question needs.

The sheet is for your own company. Write roles, not names. The first row is the Sivec example.

| Source | Owner (role) | How it gets into the database | What the morning check checks | Linked by |
|---|---|---|---|---|
| Sivec: courier data | Logistics | export from the courier portal into `data/courier_services.csv` | Is the file there? Since when is which service valid? | to the orders, by country, parcel weight and day |
| ______ | ______ | ______ | ______ | ______ |
| ______ | ______ | ______ | ______ | ______ |
| ______ | ______ | ______ | ______ | ______ |
| ______ | ______ | ______ | ______ | ______ |
| ______ | ______ | ______ | ______ | ______ |
| ______ | ______ | ______ | ______ | ______ |
| ______ | ______ | ______ | ______ | ______ |

Meetings and tickets: which transcripts go in, in which format, and who replaces names by roles?

Yours: ______

Sivec: the transcript of the logistics meeting of {{notes.decision_date|date}} (`notes/`) and the support tickets (`data/tickets.csv`) show when it was decided. The tables prove it.

On Monday, pick one source and set up a morning check for it.
