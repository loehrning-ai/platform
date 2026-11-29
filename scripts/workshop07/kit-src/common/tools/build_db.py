#!/usr/bin/env python3
"""Load the twelve CSV files of data/ into one SQLite database.

Invented data of the made-up shop Sivec Outdoor. Python 3.9 or newer, standard library only.

    python3 tools/build_db.py                  writes sivec.db next to this folder
    python3 tools/build_db.py --db other.db    another file name

It creates one table per CSV file (columns and types from tools/digest.json), loads the rows, adds two views
and prints the row count of every table:

    v_order_weight(order_id, day, country, weight_g, band)
        the weight of an order is the sum of qty times weight_g of its lines; band is up_to_2kg or over_2kg
    v_orders_band_daily(day, country, band, orders)
        orders per day, country and band
"""
import argparse
import csv
import json
import os
import sqlite3
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(HERE)


def load_config():
    with open(os.path.join(HERE, "digest.json"), encoding="utf-8") as handle:
        return json.load(handle)


def build(data_dir, db_path, config=None):
    """Create db_path from the CSV files in data_dir and return {table: row count}."""
    config = config or load_config()
    split = int(config["rules"]["weight_split_g"])
    if os.path.exists(db_path):
        os.remove(db_path)
    connection = sqlite3.connect(db_path)
    counts = {}
    try:
        for table, columns in config["tables"].items():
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
            counts[table] = connection.execute('SELECT COUNT(*) FROM "%s"' % table).fetchone()[0]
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
    parser = argparse.ArgumentParser(description="Load the CSV files of data/ into one SQLite database.")
    parser.add_argument("--data", default=os.path.join(KIT, "data"), help="folder with the twelve CSV files")
    parser.add_argument("--db", default=os.path.join(KIT, "sivec.db"), help="database file to write")
    args = parser.parse_args(argv)
    counts = build(args.data, args.db)
    width = max(len(name) for name in counts)
    for name, rows in counts.items():
        print("%-*s %7d rows" % (width, name, rows))
    print("wrote %s (%d tables, 2 views)" % (args.db, len(counts)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
