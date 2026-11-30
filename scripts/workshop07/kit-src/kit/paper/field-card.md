# Rules card

One sheet. Seven rules, each with a Do, a Don't and a number.

| Rule | Do | Don't | Number |
| --- | --- | --- | --- |
| Problem statement | Write what dropped, where, since when and by how much before you name any cause. | Start with "I think it is". | 4 |
| Compare: affected and not affected | Put the place where it happens beside the places where it does not. | Look only where it hurts. | 2 columns |
| Cause before effect | Put every change on a date line and keep those that came first. | Blame the change that came after. | 0 days after |
| Predict first | Write what the data must show and one number that would rule your suspect out. | Query first and explain afterwards. | 1 number |
| Hold something back | Hold back one market or one week and uncover it last. | Test on the data that gave you the idea. | 1 market |
| Count, do not send rows | Send counts and invented rows to Claude. | Send customer rows. | 0 customer rows |
| Report early | Raise an alert for a segment when {{rules.flag_days}} days in a row sit at {{rules.flag_day_pct}} % or less and {{rules.flag_orders_short}} orders are missing. | Wait for the monthly report. | {{rules.flag_days}} days, {{rules.flag_day_pct}} %, {{rules.flag_orders_short}} orders |
