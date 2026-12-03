"""Build a kit database with data left out, for the data health mornings.

    python3 -I health_db.py <kit folder> <database> [--skip table,table] [--stop table:column:YYYY-MM-DD]

--skip builds without a table, as if its export had never arrived; --stop leaves out the rows from that day on, as if
the export had stopped. It uses the kit's own tools/build_db.py and reads a copy of data/; the kit folder stays as it
is. Internal to the repository: the kit does not ship this file.
"""
import argparse
import csv
import os
import shutil
import sys
import tempfile


def stop_rows(path, column, day):
    with open(path, encoding="utf-8-sig", newline="") as handle:
        rows = list(csv.reader(handle))
    at = rows[0].index(column)
    kept = [rows[0]] + [row for row in rows[1:] if row[at][:10] < day]
    with open(path, "w", encoding="utf-8", newline="") as handle:
        csv.writer(handle, lineterminator="\n").writerows(kept)


def main():
    parser = argparse.ArgumentParser(allow_abbrev=False)
    parser.add_argument("kit")
    parser.add_argument("database")
    parser.add_argument("--skip", default="")
    parser.add_argument("--stop", default="")
    args = parser.parse_args()
    sys.path.insert(0, os.path.join(os.path.abspath(args.kit), "tools"))
    import build_db

    for table in [name for name in args.skip.split(",") if name]:
        if table not in build_db.TABLES or table in build_db.VIEW_TABLES:
            raise SystemExit("health_db.py: cannot leave out %s" % table)
        del build_db.TABLES[table]
    with tempfile.TemporaryDirectory() as work:
        data = os.path.join(work, "data")
        shutil.copytree(os.path.join(args.kit, "data"), data)
        if args.stop:
            table, column, day = args.stop.split(":")
            stop_rows(os.path.join(data, "%s.csv" % table), column, day)
        build_db.build(data, args.database)


if __name__ == "__main__":
    main()
