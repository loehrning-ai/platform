#!/usr/bin/env python3
"""Load the twelve CSV files of data/ into one SQLite database.

Invented data of the made-up shop Sivec Outdoor. Python 3.9 or newer, no extra packages.

    python3 tools/build_db.py                  writes sivec.db next to this folder
    python3 tools/build_db.py --db other.db    another file name

It creates one table per CSV file (columns and types from tools/digest.json), loads the rows, adds two views
and prints the row count of every table:

    v_order_weight(order_id, day, country, weight_g, band)
        the weight of an order is the sum of qty times weight_g of its lines; band is up_to_2kg or over_2kg
    v_orders_band_daily(day, country, band, orders)
        orders per day, country and band

Two options show what the morning check (tools/daily_digest.py) says when data is missing, without changing a
file in data/:

    --skip courier_services,shipments     leaves these tables out, as if nobody had exported them
    --stop meta_ads_daily:2026-11-02      leaves out the rows of that table from that day on, as if its export had
                                          stopped the day before (the day column comes from tools/digest.json)

The two views need orders, order_lines and products; when one of them is left out, so are the views.
"""
import argparse
import csv
import datetime
import json
import os
import sqlite3
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(HERE)
VIEW_TABLES = ("orders", "order_lines", "products")


def load_config():
    with open(os.path.join(HERE, "digest.json"), encoding="utf-8") as handle:
        return json.load(handle)


def day_columns(config):
    """{table: SQL expression of its day} for every table that has a day: the daily tables and the event tables."""
    columns = dict(config["daily_tables"])
    columns.update(config["health"]["event_tables"])
    return columns


def parse_skip(text, config):
    """The tables of --skip a,b as a list; an unknown name is an error."""
    names = [name.strip() for name in (text or "").split(",") if name.strip()]
    unknown = [name for name in names if name not in config["tables"]]
    if unknown:
        raise ValueError("--skip: there is no table %s (the twelve are %s)" % (", ".join(unknown), ", ".join(config["tables"])))
    return names


def parse_stop(values, config):
    """{table: first day left out} from --stop table:YYYY-MM-DD (the option may come more than once)."""
    columns = day_columns(config)
    stops = {}
    for value in values or []:
        table, _, day = value.partition(":")
        if table not in columns:
            raise ValueError("--stop: %s has no day column (tables with a day: %s)" % (table, ", ".join(columns)))
        try:
            stops[table] = datetime.date.fromisoformat(day).isoformat()
        except ValueError:
            raise ValueError("--stop %s: write table:YYYY-MM-DD" % value)
    return stops


def build(data_dir, db_path, config=None, skip=(), stops=None):
    """Create db_path from the CSV files in data_dir and return {table: row count} of the tables it made."""
    config = config or load_config()
    stops = stops or {}
    columns_of_day = day_columns(config)
    split = int(config["rules"]["weight_split_g"])
    if os.path.exists(db_path):
        os.remove(db_path)
    connection = sqlite3.connect(db_path)
    counts = {}
    try:
        for table, columns in config["tables"].items():
            if table in skip:
                continue
            definition = ", ".join('"%s" %s' % (name, kind) for name, kind in columns)
            connection.execute('CREATE TABLE "%s" (%s)' % (table, definition))
            path = os.path.join(data_dir, table + ".csv")
            with open(path, newline="", encoding="utf-8") as handle:
                reader = csv.reader(handle)
                header = next(reader)
                expected = [name for name, _ in columns]
                if header != expected:
                    raise SystemExit("%s.csv: columns %s, expected %s" % (table, header, expected))
                marks = ", ".join("?" for _ in expected)
                connection.executemany('INSERT INTO "%s" VALUES (%s)' % (table, marks), reader)
            if table in stops:
                connection.execute('DELETE FROM "%s" WHERE %s >= ?' % (table, columns_of_day[table]), (stops[table],))
            counts[table] = connection.execute('SELECT COUNT(*) FROM "%s"' % table).fetchone()[0]
        if all(table in counts for table in VIEW_TABLES):
            connection.execute(
                "CREATE VIEW v_order_weight AS "
                "SELECT o.order_id AS order_id, substr(o.created_at, 1, 10) AS day, o.country AS country, "
                "SUM(l.qty * p.weight_g) AS weight_g, "
                "CASE WHEN SUM(l.qty * p.weight_g) > %d THEN 'over_2kg' ELSE 'up_to_2kg' END AS band "
                "FROM orders o JOIN order_lines l ON l.order_id = o.order_id "
                "JOIN products p ON p.product_id = l.product_id GROUP BY o.order_id" % split
            )
            connection.execute(
                "CREATE VIEW v_orders_band_daily AS "
                "SELECT day, country, band, COUNT(*) AS orders FROM v_order_weight GROUP BY day, country, band"
            )
        connection.commit()
    finally:
        connection.close()
    return counts


def main(argv=None):
    config = load_config()
    parser = argparse.ArgumentParser(description="Load the CSV files of data/ into one SQLite database.")
    parser.add_argument("--data", default=os.path.join(KIT, "data"), help="folder with the twelve CSV files")
    parser.add_argument("--db", default=os.path.join(KIT, "sivec.db"), help="database file to write")
    parser.add_argument("--skip", default="", help="tables to leave out, comma separated: an export nobody made")
    parser.add_argument("--stop", action="append", default=[], help="table:YYYY-MM-DD, rows from that day on are left out: an export that stopped")
    args = parser.parse_args(argv)
    try:
        skip = parse_skip(args.skip, config)
        stops = parse_stop(args.stop, config)
    except ValueError as error:
        print(error, file=sys.stderr)
        return 2
    counts = build(args.data, args.db, config, skip, stops)
    width = max(len(name) for name in config["tables"])
    for name in config["tables"]:
        if name not in counts:
            print("%-*s    left out (--skip)" % (width, name))
            continue
        note = "  (rows from %s on left out, --stop)" % stops[name] if name in stops else ""
        print("%-*s %7d rows%s" % (width, name, counts[name], note))
    views = 2 if all(table in counts for table in VIEW_TABLES) else 0
    print("wrote %s (%d tables, %d views)" % (args.db, len(counts), views))
    return 0


if __name__ == "__main__":
    sys.exit(main())
