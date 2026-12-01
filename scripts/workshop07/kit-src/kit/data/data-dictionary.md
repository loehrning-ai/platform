# Data dictionary

Invented practice data of Sivec Outdoor d.o.o., a made-up online shop for trail and hiking gear in Skopje that sells to Germany (DE), Austria (AT) and the Netherlands (NL). No row stands for a real person, order or company. Dates are YYYY-MM-DD, times are local, money is in EUR.

{{kit.table_count}} tables, one CSV file each in `data/`. Each block names the platform the table stands for, what one row is, and the columns.

An empty cell stays empty in the CSV; `tools/build_db.py` loads it into `sivec.db` as NULL. It also adds two views: `v_order_weight` (the weight of an order: the sum over its lines of qty times the product's weight_g, with its band) and `v_orders_band_daily` (orders per day, country and band).

Next to the tables, `notes/` holds {{notes.meetings}} invented meeting transcripts as plain text: one line per turn with the time and a role, never a name. They are not tables. Read them as evidence of what was decided, never as proof of what happened.

## Counting rules

- Load the CSV files into one SQLite database with Python (sqlite3; if it is missing, the csv module). Connected to `sivec.db`, use its tables and views and load nothing.
- The usual of a day: the mean of the same weekday in the {{rules.baseline_weeks}} weeks before it.
- First day of the drop: the first day below {{rules.low_day_pct}} % of its usual.
- In steps 1 to 5, before and after: the days from the first day of the drop to {{data.last_day}}, against the same weekdays of the {{rules.baseline_weeks}} weeks before the first day of the drop. When the Netherlands are the comparison, use the same days as Germany.
- Weight of an order: the sum over its lines of qty times the product's weight_g (`v_order_weight` in `sivec.db`). Weight bands: up_to_2kg and over_2kg, split at {{rules.weight_split_g}} g, as in courier_services.
- courier_services: an empty valid_to (NULL in `sivec.db`) means the service still applies.
- Courier service of an order: the courier_services row of its country and weight band whose valid_from to valid_to holds the order's day.
- Pareto: each segment's share of the orders lost by all segments that lost orders.
- Product group: an order counts once in every group it has a line in. A group falls hard when it falls by more than {{rules.down_pct|abs}} %, and falls little when it falls by at most {{rules.level_pct|abs}} %.
- Verdicts: refuted when the suspect explains none of the lost orders. Small when it really happened and cost orders but explains at most {{rules.small_share_pct}} % of them, even when its ruling-out number shows up; give the largest share it can explain.
- Saving per day: the difference in cost per parcel times the parcels per day after the switch. Lost revenue per day: the orders lost per day times the mean value of such an order in the {{rules.baseline_weeks}} weeks before the first day of the drop.

## products

Platform: Shop (product list) (invented). One row: one product; {{rows.products}} products in six groups.

| Column | Meaning |
| --- | --- |
| product_id | P01 to P24 |
| name | invented product name |
| group | boots, tents, packs, jackets, poles or socks |
| weight_g | shipping weight with box, in grams |
| price_eur | list price |

## orders

Platform: Shop (orders) (invented). One row: one order.

| Column | Meaning |
| --- | --- |
| order_id | O-100001 and on |
| created_at | date and time of the order |
| country | DE, AT or NL |
| device | mobile, desktop or tablet |
| source | traffic source: meta, google, organic, direct or email |
| total_eur | order value |
| customer_ref | invented customer number such as C-00001; no names anywhere |

## order_lines

Platform: Shop (order lines) (invented). One row: one product in one order.

| Column | Meaning |
| --- | --- |
| order_id | the order |
| product_id | the product |
| qty | pieces |
| unit_price_eur | price per piece |

## web_funnel_daily

Platform: Web analytics (invented). One row: one day, country, device and source; no weight and no product.

| Column | Meaning |
| --- | --- |
| date | day |
| country | DE, AT or NL |
| device | mobile, desktop or tablet |
| source | traffic source |
| sessions | visits |
| carts | visits with something in the cart |
| shipping_step | carts that reached the shipping step |
| payment_step | carts that passed the shipping step and reached payment |
| purchases_tracked | purchases the analytics tool saw (it loses a few) |

## meta_ads_daily

Platform: Ad platform Meta (invented). One row: one day, campaign and country.

| Column | Meaning |
| --- | --- |
| date | day |
| campaign | invented campaign name |
| country | DE, AT or NL |
| spend_eur | spend |
| impressions | ad views |
| clicks | clicks |
| purchases_reported | purchases the platform claims |

## google_ads_daily

Platform: Ad platform Google (invented). One row: one day, campaign and country.

| Column | Meaning |
| --- | --- |
| date | day |
| campaign | invented campaign name |
| country | DE, AT or NL |
| spend_eur | spend |
| impressions | ad views |
| clicks | clicks |
| conversions_reported | purchases the platform claims |

## payments_hourly

Platform: Payment provider (invented). One row: one hour and country.

| Column | Meaning |
| --- | --- |
| date | day |
| hour | hour of the day, 0 to 23 |
| country | DE, AT or NL |
| attempts | payment attempts |
| failed | failed attempts |

## stock_daily

Platform: Stock (invented). One row: one product on one day.

| Column | Meaning |
| --- | --- |
| date | day |
| product_id | the product |
| on_hand | pieces in the warehouse in Skopje |

## courier_services

Platform: Courier portal (invented). One row: one service for one country and weight band, valid from a date.

| Column | Meaning |
| --- | --- |
| service_id | CS-01 and on |
| country | DE, AT or NL |
| weight_band | up_to_2kg or over_2kg (split at {{rules.weight_split_g}} g) |
| service_name | invented service name |
| days_min | promised days, fastest |
| days_max | promised days, slowest |
| cost_eur | cost per parcel for the shop |
| valid_from | first day the service applies |
| valid_to | last day it applied; empty (NULL in sivec.db) while it still applies |

## shipments

Platform: Courier portal (parcels) (invented). One row: one shipped order.

| Column | Meaning |
| --- | --- |
| order_id | the order |
| service_id | the service used |
| shipped_on | day the parcel left |
| delivered_on | day it arrived; empty (NULL in sivec.db) while it is in transit |

## tickets

Platform: Support desk (invented). One row: one customer ticket.

| Column | Meaning |
| --- | --- |
| ticket_id | T-0001 and on |
| created_at | date and time |
| country | DE, AT or NL |
| category | invented category, for example delivery_time_question |
| subject | subject line |
| body | text in the customer's language |
| body_en | the same text in English |
| customer_email | reserved .example address, never a real one |

## change_log

Platform: Change log (what the team wrote down) (invented). One row: one change somebody wrote down.

| Column | Meaning |
| --- | --- |
| change_id | CH-01 and on |
| changed_at | date and time |
| source | deploy, price_list, meta_ads, google_ads or payment; a row you add yourself may name another source, such as courier |
| scope | DE, AT, NL or all |
| text | what changed |
