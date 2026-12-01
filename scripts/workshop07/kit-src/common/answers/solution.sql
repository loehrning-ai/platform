-- The third count of the kit: every block below answers one line of answers/expected.json in plain SQL.
-- Run by tools/check_kit.py against the database that tools/build_db.py makes. A line "-- key: <name>" starts a block,
-- the block returns one value. It needs the views v_order_weight and v_orders_band_daily, which
-- tools/build_db.py creates; on the bare CSV files, build the database first. Windows: four weeks of the same weekdays before a day; days are YYYY-MM-DD text.

CREATE TEMP VIEW de_day AS
SELECT day, SUM(orders) AS n FROM v_orders_band_daily WHERE country = 'DE' GROUP BY day;

CREATE TEMP VIEW first_low AS
SELECT MIN(a.day) AS day FROM de_day a
WHERE a.day >= date((SELECT MIN(day) FROM de_day), '+28 day')
  AND a.n < 0.85 * (SELECT AVG(b.n) FROM de_day b
                    WHERE b.day IN (date(a.day, '-7 day'), date(a.day, '-14 day'), date(a.day, '-21 day'), date(a.day, '-28 day')));

CREATE TEMP VIEW de_rate AS
SELECT
  (SELECT SUM(n) FROM de_day WHERE day >= date((SELECT day FROM first_low), '-28 day') AND day < (SELECT day FROM first_low)) / 28.0 AS base,
  (SELECT SUM(n) FROM de_day WHERE day >= (SELECT day FROM first_low)) * 1.0
    / (julianday((SELECT MAX(day) FROM de_day)) - julianday((SELECT day FROM first_low)) + 1) AS after;

-- key: rows.orders
SELECT COUNT(*) FROM orders;

-- key: data.first_day
SELECT MIN(date) FROM web_funnel_daily;

-- key: data.last_day
SELECT MAX(date) FROM web_funnel_daily;

-- key: problem.first_low_day
SELECT day FROM first_low;

-- key: problem.de_per_day_base
SELECT ROUND(base, 1) FROM de_rate;

-- key: problem.de_per_day_after
SELECT ROUND(after, 1) FROM de_rate;

-- key: problem.de_drop_pct
SELECT ROUND((base - after) / base * 100, 1) FROM de_rate;

-- key: problem.nl_change_pct
SELECT ROUND((after / base - 1) * 100, 1) FROM (
  SELECT
    (SELECT SUM(orders) FROM v_orders_band_daily WHERE country = 'NL' AND day >= date((SELECT day FROM first_low), '-28 day') AND day < (SELECT day FROM first_low)) / 28.0 AS base,
    (SELECT SUM(orders) FROM v_orders_band_daily WHERE country = 'NL' AND day >= (SELECT day FROM first_low)) * 1.0
      / (julianday((SELECT MAX(day) FROM de_day)) - julianday((SELECT day FROM first_low)) + 1) AS after);

-- key: join.de_heavy_per_day_base
SELECT ROUND(SUM(orders) / 28.0, 1) FROM v_orders_band_daily
WHERE country = 'DE' AND band = 'over_2kg' AND day >= date((SELECT day FROM first_low), '-28 day') AND day < (SELECT day FROM first_low);

-- key: join.de_heavy_per_day_after
SELECT ROUND(SUM(orders) * 1.0 / (julianday((SELECT MAX(day) FROM de_day)) - julianday((SELECT day FROM first_low)) + 1), 1) FROM v_orders_band_daily
WHERE country = 'DE' AND band = 'over_2kg' AND day >= (SELECT day FROM first_low);

-- key: join.de_heavy_change_pct
SELECT ROUND((a.n / b.n - 1) * 100, 1) FROM
  (SELECT SUM(orders) * 1.0 / (julianday((SELECT MAX(day) FROM de_day)) - julianday((SELECT day FROM first_low)) + 1) AS n FROM v_orders_band_daily WHERE country = 'DE' AND band = 'over_2kg' AND day >= (SELECT day FROM first_low)) a,
  (SELECT SUM(orders) / 28.0 AS n FROM v_orders_band_daily WHERE country = 'DE' AND band = 'over_2kg' AND day >= date((SELECT day FROM first_low), '-28 day') AND day < (SELECT day FROM first_low)) b;

-- key: join.de_light_change_pct
SELECT ROUND((a.n / b.n - 1) * 100, 1) FROM
  (SELECT SUM(orders) * 1.0 / (julianday((SELECT MAX(day) FROM de_day)) - julianday((SELECT day FROM first_low)) + 1) AS n FROM v_orders_band_daily WHERE country = 'DE' AND band = 'up_to_2kg' AND day >= (SELECT day FROM first_low)) a,
  (SELECT SUM(orders) / 28.0 AS n FROM v_orders_band_daily WHERE country = 'DE' AND band = 'up_to_2kg' AND day >= date((SELECT day FROM first_low), '-28 day') AND day < (SELECT day FROM first_low)) b;

-- key: join.boundary_date
SELECT MAX(valid_from) FROM courier_services WHERE country = 'DE' AND weight_band = 'over_2kg';

-- key: courier.de_heavy_cost_saving_eur
SELECT printf('%.2f', MAX(cost_eur) - MIN(cost_eur)) FROM courier_services WHERE country = 'DE' AND weight_band = 'over_2kg';

-- key: log.entries
SELECT COUNT(*) FROM change_log;

-- key: log.first_after
SELECT substr(MIN(changed_at), 1, 10) FROM change_log WHERE scope IN ('DE', 'all') AND substr(changed_at, 1, 10) >= (SELECT day FROM first_low);

-- key: log.courier_rows
SELECT COUNT(*) FROM change_log WHERE lower(source) LIKE '%courier%' OR lower(text) LIKE '%courier%';

-- key: prediction.at_valid_from
SELECT MAX(valid_from) FROM courier_services WHERE country = 'AT' AND weight_band = 'over_2kg';

-- key: prediction.at_heavy_per_day_base
SELECT ROUND(SUM(orders) / 28.0, 1) FROM v_orders_band_daily
WHERE country = 'AT' AND band = 'over_2kg'
  AND day >= date((SELECT MAX(valid_from) FROM courier_services WHERE country = 'AT'), '-28 day')
  AND day < (SELECT MAX(valid_from) FROM courier_services WHERE country = 'AT');

-- key: prediction.at_heavy_per_day_after
SELECT ROUND(SUM(orders) * 1.0 / (julianday((SELECT MAX(day) FROM de_day)) - julianday((SELECT MAX(valid_from) FROM courier_services WHERE country = 'AT')) + 1), 1)
FROM v_orders_band_daily
WHERE country = 'AT' AND band = 'over_2kg' AND day >= (SELECT MAX(valid_from) FROM courier_services WHERE country = 'AT');

-- key: money.mean_heavy_order_eur
SELECT CAST(ROUND(AVG(o.total_eur)) AS INTEGER) FROM orders o JOIN v_order_weight w ON w.order_id = o.order_id
WHERE o.country = 'DE' AND w.band = 'over_2kg' AND substr(o.created_at, 1, 10) >= date((SELECT day FROM first_low), '-28 day') AND substr(o.created_at, 1, 10) < (SELECT day FROM first_low);

-- key: payment.outage_fail_share_pct
SELECT ROUND(SUM(failed) * 100.0 / SUM(attempts), 1) FROM payments_hourly
WHERE date = (SELECT substr(changed_at, 1, 10) FROM change_log WHERE source = 'payment') AND hour BETWEEN 14 AND 18;

-- key: stock.heavy_min_on_hand
SELECT MIN(s.on_hand) FROM stock_daily s JOIN products p ON p.product_id = s.product_id WHERE p.weight_g > 2000;

-- key: tickets.first_de_delivery_after_courier
SELECT ticket_id FROM tickets WHERE country = 'DE' AND category = 'delivery_time_question' AND substr(created_at, 1, 10) >= (SELECT day FROM first_low) ORDER BY created_at LIMIT 1;

-- key: planted.ticket_id
SELECT ticket_id FROM tickets WHERE ticket_id = 'T-0372';
