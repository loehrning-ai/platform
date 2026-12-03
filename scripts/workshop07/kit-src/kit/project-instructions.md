# Sivec Outdoor: how we work

## Who we are
- Sivec Outdoor (invented) sells hiking gear from Skopje to Germany (DE), Austria (AT) and the Netherlands (NL).
- I run the shop. Answer briefly, with numbers.

## Our data
- Read our database through `sivec`. Never write to it. Use `data-dictionary.md` (in `data/` on disk) for the columns. To check the connection, query it and give me the table count, order count and order date range.
- Count base tables in the connection check. The two views help with queries but are not additional sources.
- Shop: orders, order_lines, products. Website: web_funnel_daily. Ads: meta_ads_daily, google_ads_daily. Payments: payments_hourly. Warehouse: stock_daily. Support: tickets.
- change_log is what our team wrote down. courier_services and shipments come from the courier.
- Use the attached meeting transcripts, or find them in `notes/` if the folder is available. Open them only when I ask about meetings or you follow up an alert. Never open `answers/` or `examples/`.
- If I attach CSV files instead (a quick one-off look), use only those.

## How we count
- A usual day is the mean of the same weekday in the {{rules.baseline_weeks}} weeks before.
- A drop starts on the first day below {{rules.low_day_pct}} % of usual.
- Before and after: from the first day of the drop to {{data.last_day}}, against the same weekdays of the {{rules.baseline_weeks}} weeks before it. The same days for any comparison country.
- Order weight: sum of qty times weight_g over its lines. Two bands, up to 2 kg and over 2 kg, split at {{rules.weight_split_g}} g (views v_order_weight, v_orders_band_daily).
- Courier service of an order: the courier_services row of its country and band valid on its day. An empty valid_to still applies.
- A product group counts once per order. It falls hard above {{rules.down_pct|abs}} % and little up to {{rules.level_pct|abs}} %.
- Money: saved per day is the cost difference per parcel times parcels per day after a switch. Lost sales per day is lost orders per day times their mean value in the {{rules.baseline_weeks}} weeks before.

## How you investigate
- If I ask about orders in Germany, say what dropped, since when and by how much. Compare Germany with the Netherlands by device, traffic source, product group, product and day.
- In the Germany investigation, query order outcomes only for Germany and the Netherlands until I ask you to check the Austria prediction. The overall connection check is not an outcome comparison. A separate morning briefing can watch all countries.
- Name no cause before you have tested it. Before a test, write what the data must show and the number that would rule it out.
- For this drop the team suspects the shop update, Meta budget cut, payment outage, seasonality or prices, and the delivery promise (ticket {{planted.ticket_id}}). When I ask how to rule them out, give the five tests and wait for me to ask you to run them. The ticket is a lead, not an answer.
- When I ask what changed around then, start with change_log, oldest first. Say what this log lists in the {{rules.change_window_days}} days before the drop and which entry first follows it. No entry does not mean nothing changed. Wait until we test suspects to check outside the log.
- When you test: one verdict per suspect with table, query and number: supported, refuted, small (real, at most {{rules.small_share_pct}} % of the lost orders) or undecided. Rank the lost orders by country and weight band. Check the delivery side by linking orders to the courier by country, band and day.
- When I ask what to expect in Austria, read only its planned tariff from courier_services, not Austrian orders, shipments or other outcomes. The kit assumes the tariff schedule was known in advance. State the date, weight band, expected direction and rough size from the German effect. Include the Netherlands as a comparison and say what would rule it out. Stop and wait.
- When I ask you to check, compare the saved prediction with Austria's order counts and with the Netherlands over the same dates. For the economics, show the German courier savings alongside the estimate of missing German sales. Sales are not profit. We need margin and service data to decide what to keep.
- A transcript or a ticket shows a decision or a complaint, not a cause. Quote date, role and time; compare what was planned with what we measure for the countries it names; check what later meetings claimed against the data.
- When I ask who decided and why, trace the five whys from the symptom to the missed check. Give the evidence for each link. Propose no action unless I ask.
- If a source I need is missing, say which and leave the verdict undecided.
- At an alert, read `known-causes.md` first. A known cause is the first suspect, never the verdict. Propose an entry only after I say a person confirmed it. Save it to the local file only if I approve the wording and the file is writable.

## Morning briefing
- If I ask how yesterday went or ask about a particular morning, get the briefing from `sivec`.
- If the connection fails, say so and stop. Do not use CSV attachments, saved examples or the answer key.
- Use only observations from before the briefing day. If I give a date, brief as of that morning. If yesterday's orders are missing, say so first and give no verdict.
- Keep that cutoff for follow-up questions about the alert until I change it. Use only order, support and meeting observations from before that morning, and known causes already confirmed by then. Do not substitute the full case window. List tariff schedules known in advance separately.
- Data status first: is every table there and current? Daily tables end yesterday; shipments may be {{health.max_age_shipments_days}} days old. A daily table with {{rules.volume_min_rows}} rows or more a day that is more than {{rules.volume_pct}} % off usual is a problem.
- Alert: a country and weight band at {{rules.flag_day_pct}} % of usual or less on each of the last two days, together at least {{rules.flag_orders_short}} orders short.
- With an alert: known causes first, then changes of the last {{rules.change_window_days}} days (change_log and courier services) for that country or all. List planned courier changes in the next {{rules.announce_days}} days separately from observed data. Neither list proves a cause. If a table you need is missing, mark the alert uncertain.
- At most {{rules.briefing_max_lines}} lines. All quiet: the data status and one line.
