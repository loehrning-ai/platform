"""Check one unpacked kit: tools/build_db.py builds a database that holds exactly the CSV files, and every block of
answers/solution.sql returns the value of answers/expected.json (the third count, next to the two of the generator).

    python3 -I check_db.py <kit folder>

Run by kit-check.mjs under every Python it finds. Internal to the repository: the kit does not ship this file.
"""
import csv
import json
import os
import re
import sqlite3
import subprocess
import sys
import tempfile

TOLERANCE = 0.1 + 1e-9


def same(value, expected):
    if isinstance(expected, bool):
        return bool(value) == expected
    if isinstance(expected, (int, float)):
        try:
            return abs(float(value) - float(expected)) <= TOLERANCE
        except (TypeError, ValueError):
            return False
    return str(value) == str(expected)


def cell_equals(stored, text):
    if text == "":
        return stored is None or stored == ""
    if isinstance(stored, (int, float)):
        return float(text) == float(stored)
    return stored == text


def tables_differ(kit, connection):
    data = os.path.join(kit, "data")
    names = sorted(name[:-4] for name in os.listdir(data) if name.endswith(".csv"))
    held = sorted(row[0] for row in connection.execute("SELECT name FROM sqlite_master WHERE type = 'table'"))
    if held != names:
        return ["tables %s, CSV files %s" % (", ".join(held), ", ".join(names))]
    wrong = []
    for name in names:
        with open(os.path.join(data, "%s.csv" % name), encoding="utf-8-sig", newline="") as handle:
            rows = list(csv.reader(handle))
        cursor = connection.execute('SELECT * FROM "%s" ORDER BY rowid' % name)
        columns = [column[0] for column in cursor.description]
        stored = cursor.fetchall()
        if columns != rows[0] or len(stored) != len(rows) - 1:
            wrong.append("%s: columns or row count differ" % name)
            continue
        for at, (have, text) in enumerate(zip(stored, rows[1:])):
            if not all(cell_equals(value, cell) for value, cell in zip(have, text)):
                wrong.append("%s: line %d differs" % (name, at + 2))
                break
    return wrong


def answers_differ(kit, connection, expected):
    with open(os.path.join(kit, "answers", "solution.sql"), encoding="utf-8") as handle:
        parts = re.split(r"^-- key: (\S+)\n", handle.read(), flags=re.M)
    connection.executescript(parts[0])
    wrong = []
    for index in range(1, len(parts), 2):
        key, statement = parts[index], parts[index + 1]
        value = connection.execute(statement).fetchone()[0]
        if not same(value, expected[key]):
            wrong.append("%s: SQL %r, expected.json %r" % (key, value, expected[key]))
    return len(parts) // 2, wrong


def main(argv):
    kit = os.path.abspath(argv[0])
    with open(os.path.join(kit, "answers", "expected.json"), encoding="utf-8") as handle:
        expected = json.load(handle)
    with tempfile.TemporaryDirectory() as work:
        database = os.path.join(work, "sivec.db")
        run = subprocess.run([sys.executable, "-I", "-B", os.path.join(kit, "tools", "build_db.py"), "--db", database], capture_output=True, text=True, cwd=work)
        if run.returncode != 0:
            print("FAIL  build_db.py: %s" % run.stderr.strip())
            return 1
        connection = sqlite3.connect(database)
        try:
            tables = tables_differ(kit, connection)
            views = sorted(row[0] for row in connection.execute("SELECT name FROM sqlite_master WHERE type = 'view'"))
            if views != ["v_order_weight", "v_orders_band_daily"]:
                tables.append("views: %s" % ", ".join(views))
            count, answers = answers_differ(kit, connection, expected)
        finally:
            connection.close()
    for line in tables + answers:
        print("FAIL  %s" % line)
    if tables or answers:
        return 1
    print("the database equals the CSV files, %d values of solution.sql equal expected.json" % count)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
