# Transfer sheet

One A4 for your own case. Use an invented or anonymised case and counts only: no names, no order rows. The Sivec example sits next to each box.

## One number that moved

Yours: ______

Sivec: German orders per day fell from {{problem.de_per_day_base}} to {{problem.de_per_day_after}} (`problem.de_per_day_base`, line {{line:problem.de_per_day_base}}).

## The two sources you would connect first

Yours: ______ and ______

Sivec: the orders and the courier services, joined on country, weight band and date.

## One change you would start to log

Yours: ______

Sivec: every courier or contract change, with its valid-from date, in the change log (`log.courier_rows` was {{log.courier_rows}}).

## Your sentence

If ______ is the cause, ______ must fall from ______ by ______, and ______ must not move.

Sivec: If the courier change is the cause, German orders over 2 kg must fall from {{courier.de_heavy_valid_from}} by about {{join.de_heavy_change_pct}} %, and German orders up to 2 kg must not move.
