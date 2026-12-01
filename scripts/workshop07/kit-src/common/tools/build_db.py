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

An empty cell becomes NULL (courier_services.valid_to of a service that still applies, shipments.delivered_on of a
parcel on its way). Every file is checked while it loads: UTF-8 (a BOM is fine), commas, the expected columns, one
value per column on every line, dates as YYYY-MM-DD, numbers with a decimal point, no id twice. A file that fails
stops the build with one plain sentence that names the file and the line, and the old sivec.db stays as it was.
The new database is written into the same file, so a program that has it open (DBHub) reads the new tables at its
next query.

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
import re
import sqlite3
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(HERE)
VIEW_TABLES = ("orders", "order_lines", "products")
# The id of each table that must not appear twice (an export appended twice doubles every count).
UNIQUE = {"products": "product_id", "orders": "order_id", "tickets": "ticket_id", "change_log": "change_id", "courier_services": "service_id"}
# Columns that hold a day, and whether a row must fill them.
DATE_COLUMNS = {"date": True, "created_at": True, "changed_at": True, "valid_from": True, "shipped_on": True, "valid_to": False, "delivered_on": False}
DATE_TEXT = re.compile(r"^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}(:\d{2})?)?$")
NUMBER = {"INTEGER": re.compile(r"^-?\d+$"), "REAL": re.compile(r"^-?\d+(\.\d+)?$")}

TEXTS = {
    "en": {
        "missing_file": "data/{table}.csv is missing. Take it from the kit zip, or leave the table out with --skip {table}.",
        "not_utf8": "data/{table}.csv is not UTF-8 (Excel's \"CSV (Comma delimited)\" writes another encoding). Save it as \"CSV UTF-8 (Comma delimited)\", or take the original from the kit zip.",
        "empty": "data/{table}.csv is empty. Take the original from the kit zip.",
        "semicolons": "data/{table}.csv uses semicolons (German Excel saves CSV that way). Save it with commas, or take the original from the kit zip.",
        "columns": "data/{table}.csv does not have the expected columns ({detail}). Take the original from the kit zip.",
        "columns_missing": "missing: {names}",
        "columns_extra": "not expected: {names}",
        "columns_order": "same names, other order",
        "row_length": "data/{table}.csv, line {line}: {got} values, expected {want}. A row is cut off, or a value holds a comma outside quotes.",
        "bad_date": "data/{table}.csv, line {line}, column {column}: '{value}' is not a date YYYY-MM-DD. Excel changes dates when it saves; take the original from the kit zip.",
        "no_date": "data/{table}.csv, line {line}, column {column}: the date is empty.",
        "bad_number": "data/{table}.csv, line {line}, column {column}: '{value}' is not a number (write 6.90, not 6,90).",
        "twice": "data/{table}.csv: {n} {column} value(s) appear more than once, for example {example} (an export appended twice?).",
        "cannot_write": "cannot write {path}: {reason}. Unzip the kit into a folder you can write to (for example Documents), or pass --db.",
        "not_changed": "sivec.db was not changed.",
        "left_out": "left out (--skip)",
        "rows": "rows",
        "stopped": "  (rows from {day} on left out, --stop)",
        "wrote": "wrote {path} ({tables} tables, {views} views)",
    },
    "de": {
        "missing_file": "data/{table}.csv fehlt. Nimm die Datei aus dem Kit-Zip, oder lass die Tabelle mit --skip {table} weg.",
        "not_utf8": "data/{table}.csv ist nicht UTF-8 (Excel schreibt mit „CSV (Trennzeichen-getrennt)“ eine andere Kodierung). Speichere sie als „CSV UTF-8 (durch Trennzeichen getrennt)“, oder nimm das Original aus dem Kit-Zip.",
        "empty": "data/{table}.csv ist leer. Nimm das Original aus dem Kit-Zip.",
        "semicolons": "data/{table}.csv trennt mit Semikolons (so speichert ein deutsches Excel CSV). Speichere sie mit Kommas, oder nimm das Original aus dem Kit-Zip.",
        "columns": "data/{table}.csv hat nicht die erwarteten Spalten ({detail}). Nimm das Original aus dem Kit-Zip.",
        "columns_missing": "es fehlen: {names}",
        "columns_extra": "nicht erwartet: {names}",
        "columns_order": "gleiche Namen, andere Reihenfolge",
        "row_length": "data/{table}.csv, Zeile {line}: {got} Werte, erwartet {want}. Eine Zeile ist abgeschnitten, oder ein Wert enthält ein Komma außerhalb von Anführungszeichen.",
        "bad_date": "data/{table}.csv, Zeile {line}, Spalte {column}: '{value}' ist kein Datum JJJJ-MM-TT. Excel ändert Datumswerte beim Speichern; nimm das Original aus dem Kit-Zip.",
        "no_date": "data/{table}.csv, Zeile {line}, Spalte {column}: das Datum ist leer.",
        "bad_number": "data/{table}.csv, Zeile {line}, Spalte {column}: '{value}' ist keine Zahl (schreib 6.90, nicht 6,90).",
        "twice": "data/{table}.csv: {n} Wert(e) in {column} stehen mehrfach da, zum Beispiel {example} (ein Export zweimal angehängt?).",
        "cannot_write": "{path} lässt sich nicht schreiben: {reason}. Entpack das Kit in einen Ordner, in den du schreiben darfst (zum Beispiel Dokumente), oder gib --db an.",
        "not_changed": "sivec.db wurde nicht verändert.",
        "left_out": "weggelassen (--skip)",
        "rows": "Zeilen",
        "stopped": "  (Zeilen ab {day} weggelassen, --stop)",
        "wrote": "{path} geschrieben ({tables} Tabellen, {views} Sichten)",
    },
}


class KitDataError(Exception):
    """A data file or a target that build_db cannot use; the message is one plain sentence for the reader."""


def load_config():
    with open(os.path.join(HERE, "digest.json"), encoding="utf-8") as handle:
        return json.load(handle)


def texts(config):
    return TEXTS.get(config.get("lang"), TEXTS["en"])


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
            if not re.match(r"^\d{4}-\d{2}-\d{2}$", day):
                raise ValueError(day)
            stops[table] = datetime.date.fromisoformat(day).isoformat()
        except ValueError:
            raise ValueError("--stop %s: write table:YYYY-MM-DD" % value)
    return stops


def header_problem(header, expected, t):
    missing = [name for name in expected if name not in header]
    extra = [name for name in header if name not in expected]
    parts = []
    if missing:
        parts.append(t["columns_missing"].format(names=", ".join(missing)))
    if extra:
        parts.append(t["columns_extra"].format(names=", ".join(extra)))
    return "; ".join(parts) or t["columns_order"]


def checked_value(text, column, kind, where, t):
    """The value to insert: None for an empty cell, else the text after its date or number check."""
    if column in DATE_COLUMNS:
        if text == "":
            if DATE_COLUMNS[column]:
                raise KitDataError(t["no_date"].format(column=column, **where))
            return None
        valid = bool(DATE_TEXT.match(text))
        if valid:
            try:
                datetime.date.fromisoformat(text[:10])
            except ValueError:
                valid = False
        if not valid:
            raise KitDataError(t["bad_date"].format(column=column, value=text, **where))
        return text
    if text == "":
        return None
    if kind in NUMBER and not NUMBER[kind].match(text):
        raise KitDataError(t["bad_number"].format(column=column, value=text, **where))
    return text


def read_rows(data_dir, table, columns, t):
    """Every row of data/<table>.csv as a list of checked values; raises KitDataError with a plain sentence."""
    path = os.path.join(data_dir, table + ".csv")
    expected = [name for name, _ in columns]
    kinds = [kind for _, kind in columns]
    rows = []
    try:
        with open(path, newline="", encoding="utf-8-sig") as handle:
            reader = csv.reader(handle)
            header = next(reader, None)
            if header is None:
                raise KitDataError(t["empty"].format(table=table))
            if header != expected:
                if len(header) == 1 and ";" in header[0]:
                    raise KitDataError(t["semicolons"].format(table=table))
                raise KitDataError(t["columns"].format(table=table, detail=header_problem(header, expected, t)))
            for row in reader:
                if not row:
                    continue  # an empty line, for example after the last row
                where = {"table": table, "line": reader.line_num}
                if len(row) != len(expected):
                    raise KitDataError(t["row_length"].format(got=len(row), want=len(expected), **where))
                rows.append([checked_value(value, expected[i], kinds[i], where, t) for i, value in enumerate(row)])
    except FileNotFoundError:
        raise KitDataError(t["missing_file"].format(table=table))
    except UnicodeDecodeError:
        raise KitDataError(t["not_utf8"].format(table=table))
    except csv.Error as error:
        raise KitDataError(t["columns"].format(table=table, detail=str(error)))
    return rows


def load(data_dir, config, skip=(), stops=None):
    """The whole database in memory, checked; returns (connection, {table: row count})."""
    t = texts(config)
    stops = stops or {}
    columns_of_day = day_columns(config)
    split = int(config["rules"]["weight_split_g"])
    connection = sqlite3.connect(":memory:")
    counts = {}
    try:
        for table, columns in config["tables"].items():
            if table in skip:
                continue
            rows = read_rows(data_dir, table, columns, t)
            definition = ", ".join('"%s" %s' % (name, kind) for name, kind in columns)
            connection.execute('CREATE TABLE "%s" (%s)' % (table, definition))
            marks = ", ".join("?" for _ in columns)
            connection.executemany('INSERT INTO "%s" VALUES (%s)' % (table, marks), rows)
            if table in UNIQUE:
                column = UNIQUE[table]
                twice = connection.execute('SELECT "%s", COUNT(*) FROM "%s" GROUP BY "%s" HAVING COUNT(*) > 1 ORDER BY 1' % (column, table, column)).fetchall()
                if twice:
                    raise KitDataError(t["twice"].format(table=table, n=len(twice), column=column, example=twice[0][0]))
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
    except BaseException:
        connection.close()
        raise
    return connection, counts


def install(source, db_path, t):
    """Copy the finished database into db_path in place (sqlite3 backup), so open readers see the new tables."""
    if os.path.isdir(db_path):
        raise KitDataError(t["cannot_write"].format(path=db_path, reason="it is a folder"))
    for attempt in (1, 2):
        try:
            target = sqlite3.connect(db_path)
        except sqlite3.Error as error:
            raise KitDataError(t["cannot_write"].format(path=db_path, reason=error))
        try:
            source.backup(target)
            return
        except sqlite3.DatabaseError as error:
            # A file that is not a database: replace it once; anything else is a plain sentence.
            if attempt == 2 or ("not a database" not in str(error) and "malformed" not in str(error)):
                raise KitDataError(t["cannot_write"].format(path=db_path, reason=error))
        finally:
            target.close()
        try:
            os.remove(db_path)
        except OSError as error:
            raise KitDataError(t["cannot_write"].format(path=db_path, reason=error))


def build(data_dir, db_path, config=None, skip=(), stops=None):
    """Create db_path from the CSV files in data_dir and return {table: row count} of the tables it made.

    Nothing touches db_path until every file has loaded; then the new database replaces the old one in place."""
    config = config or load_config()
    connection, counts = load(data_dir, config, skip, stops)
    try:
        install(connection, db_path, texts(config))
    finally:
        connection.close()
    return counts


def quiet_errors():
    """A path the terminal cannot print must never fail the run."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(errors="backslashreplace")
            except (ValueError, OSError):
                pass


def main(argv=None):
    quiet_errors()
    config = load_config()
    t = texts(config)
    parser = argparse.ArgumentParser(description="Load the CSV files of data/ into one SQLite database.", allow_abbrev=False)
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
    try:
        counts = build(args.data, args.db, config, skip, stops)
    except KitDataError as error:
        print("build_db.py: %s %s" % (error, t["not_changed"]), file=sys.stderr)
        return 1
    width = max(len(name) for name in config["tables"])
    for name in config["tables"]:
        if name not in counts:
            print("%-*s    %s" % (width, name, t["left_out"]))
            continue
        note = t["stopped"].format(day=stops[name]) if name in stops else ""
        print("%-*s %7d %s%s" % (width, name, counts[name], t["rows"], note))
    views = 2 if all(table in counts for table in VIEW_TABLES) else 0
    print(t["wrote"].format(path=args.db, tables=len(counts), views=views))
    return 0


if __name__ == "__main__":
    sys.exit(main())
