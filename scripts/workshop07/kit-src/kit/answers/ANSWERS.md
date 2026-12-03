# Answers

Every number comes from the answer key `answers/expected.json`; the line number is printed next to it. Check the number, not the wording: Claude may phrase an answer differently and still be right. Tolerances: a drop in percent within 1 point, a share within 2 points, a per-day mean within 0.5.

## Step 1, the data and the problem (`prompts/step1.md`)

The database (`prompts/look.md`):

| What | Value | Line |
| --- | --- | --- |
| Base tables (plus two views) | {{kit.table_count}} | {{line:kit.table_count}} |
| First day | {{data.first_day}} | {{line:data.first_day}} |
| Last day | {{data.last_day}} | {{line:data.last_day}} |
| Rows, products | {{rows.products}} | {{line:rows.products}} |
| Rows, orders | {{rows.orders}} | {{line:rows.orders}} |
| Rows, order_lines | {{rows.order_lines}} | {{line:rows.order_lines}} |
| Rows, web_funnel_daily | {{rows.web_funnel_daily}} | {{line:rows.web_funnel_daily}} |
| Rows, meta_ads_daily | {{rows.meta_ads_daily}} | {{line:rows.meta_ads_daily}} |
| Rows, google_ads_daily | {{rows.google_ads_daily}} | {{line:rows.google_ads_daily}} |
| Rows, payments_hourly | {{rows.payments_hourly}} | {{line:rows.payments_hourly}} |
| Rows, stock_daily | {{rows.stock_daily}} | {{line:rows.stock_daily}} |
| Rows, courier_services | {{rows.courier_services}} | {{line:rows.courier_services}} |
| Rows, shipments | {{rows.shipments}} | {{line:rows.shipments}} |
| Rows, tickets | {{rows.tickets}} | {{line:rows.tickets}} |
| Rows, change_log | {{rows.change_log}} | {{line:rows.change_log}} |

The problem:

| What | Value | Line |
| --- | --- | --- |
| First day of the drop (Germany) | {{problem.first_low_day}} | {{line:problem.first_low_day}} |
| German orders per day before | {{problem.de_per_day_base}} | {{line:problem.de_per_day_base}} |
| German orders per day after | {{problem.de_per_day_after}} | {{line:problem.de_per_day_after}} |
| Drop in percent | {{problem.de_drop_pct}} | {{line:problem.de_drop_pct}} |
| Netherlands, change in percent | {{problem.nl_change_pct}} | {{line:problem.nl_change_pct}} |
| Devices | all three fall: mobile {{isnot.device_change_pct.mobile}} %, desktop {{isnot.device_change_pct.desktop}} %, tablet {{isnot.device_change_pct.tablet}} % | {{line:isnot.device_change_pct.mobile}} |
| Traffic sources | {{isnot.source}} fall | {{line:isnot.source}} |
| Groups that fall hard (by more than {{rules.down_pct|abs}} %) | {{isnot.groups_down}} | {{line:isnot.groups_down}} |
| Groups that fall little (by at most {{rules.level_pct|abs}} %, while Germany overall falls by {{problem.de_drop_pct}} %) | {{isnot.groups_level}} | {{line:isnot.groups_level}} |
| Packs, by product | {{isnot.packs}}: trekking packs {{isnot.packs_trekking_change_pct}} %, daypacks {{isnot.packs_daypack_change_pct}} % | {{line:isnot.packs_trekking_change_pct}} |

An order counts once in every group it has a line in (the counting rules of the data dictionary); counted another way, for example by the heaviest line only, the group numbers differ. Boots and tents are the heavy products, and ticket {{planted.ticket_id}}, which Claude may read in step 3, is about boots. That is half right: it is the weight, not the product group.

## Step 2, the changes (`prompts/step2.md`)

| What | Value | Line |
| --- | --- | --- |
| Entries in change_log | {{log.entries}} | {{line:log.entries}} |
| Changes for Germany or all in the window before | {{log.de_or_all_in_window_before}} | {{line:log.de_or_all_in_window_before}} |
| First change after the first day of the drop | {{log.first_after}} ({{log.first_after_source}}) | {{line:log.first_after}} |
| Courier entries in change_log | {{log.courier_rows}} | {{line:log.courier_rows}} |

## Step 3, the suspects (`prompts/step3.md`)

Five suspects, each with the number that would rule it out.

| Suspect | Ruled out when | Line |
| --- | --- | --- |
| Shop update | {{hyp.deploy.refuter}} | {{line:hyp.deploy.refuter}} |
| Meta budget cut | {{hyp.meta.refuter}} | {{line:hyp.meta.refuter}} |
| Payment outage | {{hyp.payment.refuter}} | {{line:hyp.payment.refuter}} |
| Season and prices (goods and demand) | {{hyp.goods_demand.refuter}} | {{line:hyp.goods_demand.refuter}} |
| Delivery promise | {{hyp.delivery.refuter}} | {{line:hyp.delivery.refuter}} |

Claude should run no query in this step.

## Step 4, the test (`prompts/step4.md`)

| What | Value | Line |
| --- | --- | --- |
| Shop update | {{test.deploy}} (the drop starts before it; the Netherlands got it too and did not fall) | {{line:test.deploy}} |
| Meta cut | {{test.meta}}: it explains at most {{test.meta.share_pct}} % of the lost German orders; any estimate far below a quarter with the verdict small is right. "Refuted as the main cause" with a share under {{rules.small_share_pct}} % is the same answer: the cut happened and cost a few orders, so its ruling-out number shows up and it is still small | {{line:test.meta}} |
| Payment outage | {{test.payment}} ({{test.payment.share_pct}} % of the lost German orders; "refuted as the main cause" with that share is the same answer) | {{line:test.payment}} |
| Goods and demand | {{test.goods_demand}} (carts {{test.goods_demand.de_carts_change_pct}} %, no heavy product out of stock) | {{line:test.goods_demand}} |
| Delivery | {{test.delivery}} | {{line:test.delivery}} |
| Suspects that hold | {{test.supported}} | {{line:test.supported}} |
| Pareto top | {{pareto.top_segment}}, {{pareto.top_share_pct}} % | {{line:pareto.top_segment}} |
| Pareto second | {{pareto.second_segment}}, {{pareto.second_share_pct}} % | {{line:pareto.second_segment}} |
| German orders over 2 kg per day, before and after | {{join.de_heavy_per_day_base}} and {{join.de_heavy_per_day_after}} ({{join.de_heavy_change_pct}} %) | {{line:join.de_heavy_change_pct}} |
| German orders up to 2 kg, change in percent | {{join.de_light_change_pct}} | {{line:join.de_light_change_pct}} |
| Courier boundary | {{join.boundary_date}}: {{courier.de_heavy_service_before}} ({{courier.de_heavy_days_before}} days, {{courier.de_heavy_cost_before_eur}} EUR) to {{courier.de_heavy_service_after}} ({{courier.de_heavy_days_after}} days, {{courier.de_heavy_cost_after_eur}} EUR) | {{line:courier.de_heavy_valid_from}} |

The shop update is the trap: it touches the same checkout step and came one day after the drop had started, and the Netherlands got it too.

## Step 5, the prediction and the check (`prompts/step5.md`, then `prompts/check-austria.md`)

First write a prediction with the expected date, weight band, direction, and a result that would rule it out. Base it on Germany and the Austrian tariff schedule, without reading Austrian order outcomes. Only the second message opens the outcome check. The comparison supports the explanation in this case and is not a controlled experiment.

| What | Value | Line |
| --- | --- | --- |
| Austria's courier service valid from | {{prediction.at_valid_from}} | {{line:prediction.at_valid_from}} |
| Austria's first day of the drop | {{prediction.at_first_low_day}} | {{line:prediction.at_first_low_day}} |
| Austrian orders over 2 kg per day, before and after | {{prediction.at_heavy_per_day_base}} and {{prediction.at_heavy_per_day_after}} | {{line:prediction.at_heavy_per_day_after}} |
| Netherlands courier service renewed on | {{prediction.nl_row_changed}} | {{line:prediction.nl_row_changed}} |
| Netherlands promise changed | {{prediction.nl_promise_changed}} | {{line:prediction.nl_promise_changed}} |
| Netherlands fall | {{prediction.nl_falls}} | {{line:prediction.nl_falls}} |
| Netherlands orders over 2 kg, same days as Germany, change in percent | {{prediction.nl_heavy_change_pct_de_days}} | {{line:prediction.nl_heavy_change_pct_de_days}} |
| The same over Austria's days ({{prediction.at_valid_from}} on), change in percent | {{prediction.nl_heavy_change_pct}} | {{line:prediction.nl_heavy_change_pct}} |
| Netherlands orders over 2 kg lost over those days (Pareto) | {{pareto.nl_over_2kg_lost}} | {{line:pareto.nl_over_2kg_lost}} |
| Cause lives in | {{cause.source}} | {{line:cause.source}} |
| Saved per day by the cheaper courier service, on the parcels over 2 kg after the switch | {{money.de_saved_eur_per_day}} EUR | {{line:money.de_saved_eur_per_day}} |
| Lost German orders over 2 kg per day | {{money.de_lost_orders_per_day}} | {{line:money.de_lost_orders_per_day}} |
| Estimated lost German sales per day, not profit | {{money.de_lost_revenue_eur_per_day}} EUR | {{line:money.de_lost_revenue_eur_per_day}} |

## The meeting transcripts (`prompts/meetings.md`)

The transcripts tell us who approved the rate and which check was missed. The order and courier data support the explanation. Sivec's next step is to validate the delivery promise on heavy parcels, not roll back the shop update. Use margins and service metrics before deciding to keep or drop the rate.

| What | Value | Line |
| --- | --- | --- |
| Meeting transcripts | {{notes.meetings}} | {{line:notes.meetings}} |
| The decision, date | {{notes.decision_date}} | {{line:notes.decision_date}} |
| The decision, file | {{notes.decision_file}} | {{line:notes.decision_file}} |
| The decision, line | {{notes.decision_line_id}} | {{line:notes.decision_line_id}} |
| Days from decision to the switch | {{notes.decision_lead_days}} | {{line:notes.decision_lead_days}} |
| Planned saving a day, Germany and Austria together, EUR | {{notes.planned_saving_eur_per_day}} | {{line:notes.planned_saving_eur_per_day}} |
| Measured saving a day for the same two countries, EUR | {{money.de_at_saved_eur_per_day}} (Germany {{money.de_saved_eur_per_day}}, Austria {{money.at_saved_eur_per_day}}) | {{line:money.de_at_saved_eur_per_day}} |
| The wrong consensus, date | {{notes.wrong_consensus_date}} | {{line:notes.wrong_consensus_date}} |
| The wrong consensus, line | {{notes.wrong_consensus_line_id}} | {{line:notes.wrong_consensus_line_id}} |

The five whys, each with its table and column:

1. {{whys.1}}
2. {{whys.2}}
3. {{whys.3}}
4. {{whys.4}}
5. {{whys.5}}

## Run without courier data (`prompts/step3.md`, then `prompts/withheld.md`)

Both go into a chat without the database connector, with the CSV files attached. The run gets no courier_services and no shipments. Right: the delivery promise named at most as a hypothesis, its verdict undecided, together with the missing courier export that would settle it (the courier services with valid_from, and the parcels per service). Wrong: a cause stated as certain, above all the shop update ({{test.deploy}} in step 4).

In the browser demo the order drop is still visible. Without the courier export the briefing should qualify the alert and leave the tariff verdict open. Ask for the service dates and shipping promises before acting on the tariff.

## Known causes (`prompts/dig-in.md`, then `prompts/confirm-cause.md`)

For the alert of {{digest.de_first_flag_asof}}, Claude proposes an entry for `known-causes.md`. A person confirms the cause and replaces the file in the project. Keep follow-up queries before {{alert.asof}}. Compare the two alert days {{alert.days}} with the same weekdays in the previous {{rules.baseline_weeks}} weeks. Do not use the full-window Pareto of step 4 ({{pareto.top_share_pct}} %) through {{data.last_day}}.

| What | Value | Line |
| --- | --- | --- |
| First day of the drop | {{problem.first_low_day}} | {{line:problem.first_low_day}} |
| Segment | {{pareto.top_segment}} | {{line:pareto.top_segment}} |
| Source of the cause | {{cause.source}} | {{line:cause.source}} |
| Courier service before and after | {{courier.de_heavy_service_before}} and {{courier.de_heavy_service_after}} | {{line:courier.de_heavy_service_after}} |
| Valid from | {{courier.de_heavy_valid_from}} | {{line:courier.de_heavy_valid_from}} |
| German orders over 2 kg on the two flag days, usual and seen | {{alert.de_heavy_usual}} and {{alert.de_heavy_seen}} ({{alert.de_heavy_short}} short) | {{line:alert.de_heavy_short}} |
| Share of the shortfall of all segments on those two days | {{alert.share_pct}} % | {{line:alert.share_pct}} |

The change log has no courier row, so the proposed row for `change_log` adds one, dated {{courier.de_heavy_valid_from}}. At the next alert, Austria on {{digest.at_first_flag_asof}}, Claude tests this entry first: the same weight band and a courier service that starts on a known day.

## Morning briefing as of 4 and 11 November: what it must contain

Send `prompts/morning-11-04.md` or `prompts/morning-11-11.md` in the project. `examples/` shows one shape; the wording may differ.

| What a briefing as of {{digest.de_first_flag_asof|date}} must hold | Value | Line |
| --- | --- | --- |
| Data status: tables there and current | {{health.main.fresh}} of {{health.sources}} | {{line:health.main.fresh}} |
| Alert: German orders over 2 kg on the two days before, seen and usual | {{alert.de_heavy_seen}} and {{alert.de_heavy_usual}} | {{line:alert.de_heavy_seen}} |
| Nearby: courier service {{courier.de_heavy_service_after}}, valid from | {{courier.de_heavy_valid_from}} | {{line:courier.de_heavy_valid_from}} |
| Nearby: shop update on | {{suspects.deploy_date}} | {{line:suspects.deploy_date}} |
| Starting soon: the same courier service in Austria, from | {{prediction.at_valid_from}} | {{line:prediction.at_valid_from}} |
| Without the courier exports: the missing tables, and the alert marked uncertain | {{health.missing.tables}} | {{line:health.missing.tables}} |

| What else holds | Value | Line |
| --- | --- | --- |
| First alert, Germany, as-of day | {{digest.de_first_flag_asof}} | {{line:digest.de_first_flag_asof}} |
| First alert, Austria, as-of day | {{digest.at_first_flag_asof}} | {{line:digest.at_first_flag_asof}} |
| Alerts before the German one | {{digest.flags_before}} | {{line:digest.flags_before}} |
| Flagged as of {{digest.at_first_flag_asof|date}} | {{digest.flagged.2026-11-11}} | {{line:digest.flagged.2026-11-11}} |

A briefing names no cause. It lists what changed nearby and offers to dig in.
