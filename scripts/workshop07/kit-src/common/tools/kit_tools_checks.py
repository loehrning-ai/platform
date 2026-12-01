"""The broken inputs of a real morning, tried on the tools of this kit; check_kit.py runs them last.

Each case builds its own small copy in a temporary folder, so nothing in data/, samples/ or outbox/ changes. Every
case runs the tool's own main() as the command line would, and expects one plain sentence and exit code 1, never
a traceback, and for build_db.py an old database that is still intact. Python 3.9 or newer, no extra packages.
"""
import contextlib
import io
import os
import shutil
import sqlite3
import sys
import threading

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "mock_api"))

import build_db  # noqa: E402
import daily_digest  # noqa: E402
import mock_ads_server  # noqa: E402


class Run:
    def __init__(self, returncode, stdout, stderr):
        self.returncode, self.stdout, self.stderr = returncode, stdout, stderr


def call(main, args, stdout=None):
    """main(args) of a tool with its output caught; a traceback is caught too and shows up in stderr."""
    out, err = stdout or io.StringIO(), io.StringIO()
    old = sys.stdout, sys.stderr
    try:
        sys.stdout, sys.stderr = out, err
        try:
            code = main(args)
        except SystemExit as stop:
            code = stop.code if isinstance(stop.code, int) else 1
        except Exception as error:  # what a participant would see as a traceback
            err.write("Traceback: %s: %s\n" % (type(error).__name__, error))
            code = 1
    finally:
        sys.stdout, sys.stderr = old
    text = out.getvalue() if hasattr(out, "getvalue") else ""
    return Run(code, text, err.getvalue())


def plain(run, code=1):
    """Exit code `code`, something on stderr, and no traceback."""
    return run.returncode == code and run.stderr.strip() != "" and "Traceback" not in run.stderr + run.stdout


def copy_kit(kit, target):
    """data/ and tools/ of the kit in `target` (no outbox, no database)."""
    for part in ("data", "tools"):
        shutil.copytree(os.path.join(kit, part), os.path.join(target, part), ignore=shutil.ignore_patterns("__pycache__", "port.txt"))
    return target


def rewrite(path, change):
    with open(path, "rb") as handle:
        raw = handle.read()
    with open(path, "wb") as handle:
        handle.write(change(raw))


def rows_of(db, table):
    connection = sqlite3.connect(db)
    try:
        return connection.execute('SELECT COUNT(*) FROM "%s"' % table).fetchone()[0]
    finally:
        connection.close()


def build_cases(record, kit, work):
    base = copy_kit(kit, os.path.join(work, "broken"))
    data = os.path.join(base, "data")
    original = os.path.join(work, "broken-original")
    shutil.copytree(data, original)
    db = os.path.join(base, "sivec.db")
    build = lambda *more: call(build_db.main, ["--data", data, "--db", db] + list(more))
    first = build()
    record("build_db: a clean build exits 0", first.returncode == 0 and os.path.exists(db), first.stderr)
    orders = rows_of(db, "orders")
    connection = sqlite3.connect(db)
    try:
        null_to = connection.execute("SELECT COUNT(*) FROM courier_services WHERE valid_to IS NULL").fetchone()[0]
        empty_to = connection.execute("SELECT COUNT(*) FROM courier_services WHERE valid_to = ''").fetchone()[0]
    finally:
        connection.close()
    record("build_db: an empty cell is NULL (courier_services.valid_to)", null_to > 0 and empty_to == 0)

    def broken(name, table, change, words):
        shutil.rmtree(data)
        shutil.copytree(original, data)
        if change is None:
            os.remove(os.path.join(data, table + ".csv"))
        else:
            rewrite(os.path.join(data, table + ".csv"), change)
        run = build()
        ok = plain(run) and all(word in run.stderr for word in words) and rows_of(db, "orders") == orders
        record("build_db: %s gives one sentence, sivec.db unchanged" % name, ok, run.stderr.strip()[-200:])

    def first_line_semicolons(raw):
        lines = raw.split(b"\n")
        lines[0] = lines[0].replace(b",", b";")
        return b"\n".join(lines)

    def drop_last_value(raw):
        lines = raw.split(b"\n")
        lines[5] = lines[5].rsplit(b",", 1)[0]
        return b"\n".join(lines)

    def twice(raw):
        lines = raw.rstrip(b"\n").split(b"\n")
        return b"\n".join(lines + [lines[1]]) + b"\n"

    def german_date(raw):
        lines = raw.split(b"\n")
        cells = lines[1].split(b",")
        day = cells[0].decode("ascii")
        cells[0] = ("%s.%s.%s" % (day[8:10], day[5:7], day[0:4])).encode("ascii")
        lines[1] = b",".join(cells)
        return b"\n".join(lines)

    def comma_number(raw):
        lines = raw.split(b"\n")
        header = lines[0].split(b",")
        cells = lines[1].split(b",")
        index = header.index(b"cost_eur")
        cells[index] = b'"' + cells[index].replace(b".", b",") + b'"'
        lines[1] = b",".join(cells)
        return b"\n".join(lines)

    broken("semicolons (German Excel)", "orders", first_line_semicolons, ["orders.csv"])
    broken("an encoding other than UTF-8", "products", lambda raw: raw + "Zelt \xe4\n".encode("cp1252"), ["products.csv", "UTF-8"])
    broken("a cut-off row", "orders", drop_last_value, ["orders.csv", "6"])
    broken("an empty file", "tickets", lambda raw: b"", ["tickets.csv"])
    broken("a missing file", "change_log", None, ["change_log.csv", "--skip"])
    broken("a date Excel rewrote", "meta_ads_daily", german_date, ["meta_ads_daily.csv", "date"])
    broken("a number with a decimal comma", "courier_services", comma_number, ["courier_services.csv", "cost_eur"])
    broken("an export appended twice", "orders", twice, ["orders.csv", "order_id"])

    shutil.rmtree(data)
    shutil.copytree(original, data)
    rewrite(os.path.join(data, "orders.csv"), lambda raw: b"\xef\xbb\xbf" + raw.replace(b"\n", b"\n\n", 3))
    reader = sqlite3.connect(db)
    try:
        before = reader.execute("SELECT COUNT(*) FROM meta_ads_daily").fetchone()[0]
        run = build("--stop", "meta_ads_daily:2026-11-02")
        after = reader.execute("SELECT COUNT(*) FROM meta_ads_daily").fetchone()[0]
    finally:
        reader.close()
    record("build_db: a BOM (Excel's CSV UTF-8) and empty lines load", run.returncode == 0 and rows_of(db, "orders") == orders, run.stderr)
    record("build_db: a program with sivec.db open (DBHub) sees the rebuild", after < before)
    folder = os.path.join(base, "a-folder.db")
    os.mkdir(folder)
    run = call(build_db.main, ["--data", data, "--db", folder])
    record("build_db: a folder as --db gives one sentence", plain(run), run.stderr.strip()[-200:])
    shutil.rmtree(data)
    shutil.copytree(original, data)
    return base


def digest_cases(record, base):
    data = os.path.join(base, "data")
    db = os.path.join(base, "sivec.db")
    outbox = os.path.join(base, "o")
    call(build_db.main, ["--data", data, "--db", db])
    digest = lambda *args: call(daily_digest.main, ["--db", db, "--outbox", outbox] + list(args))
    run = digest("--as-of", "2026-12-01", "--alert-exit")
    record("digest: a stale day (2026-12-01) gives signal 3 and no alert", run.returncode == 3 and "segment(s)" not in run.stdout and "Segment(e)" not in run.stdout, run.stdout[-300:])
    connection = sqlite3.connect(db)
    try:
        import datetime
        facts = daily_digest.collect(connection, daily_digest.load_config(), datetime.date(2026, 12, 1))
    finally:
        connection.close()
    record("digest: a stale day judges no segment and lists no nearby changes", facts["segments"] == [] and facts["nearby"] == [])
    for args, name in ((["--as-of", "2026-11-04x", "--alert-exit"], "--as-of 2026-11-04x"), (["--as-of", "20261104", "--alert-exit"], "--as-of 20261104"), (["--alert-exit=yes"], "--alert-exit=yes"), (["--alert"], "--alert (a shortened option)")):
        run = digest(*args)
        record("digest: %s exits 1 with one line" % name, plain(run), run.stderr.strip()[-200:])
    not_db = os.path.join(base, "not-a.db")
    with open(not_db, "w", encoding="utf-8") as handle:
        handle.write("order_id,country\n")
    run = call(daily_digest.main, ["--db", not_db, "--outbox", outbox, "--alert-exit"])
    record("digest: a file that is not a database exits 1 with one line", plain(run), run.stderr.strip()[-200:])
    blocked = os.path.join(base, "outbox-is-a-file")
    open(blocked, "w").close()
    run = call(daily_digest.main, ["--db", db, "--as-of", "2026-11-04", "--outbox", blocked, "--alert-exit"])
    record("digest: an outbox it cannot write exits 1 with one line", plain(run), run.stderr.strip()[-200:])
    empty = os.path.join(base, "empty-orders.db")
    call(build_db.main, ["--data", data, "--db", empty, "--stop", "orders:2000-01-01"])
    run = call(daily_digest.main, ["--db", empty, "--as-of", "2026-11-04", "--outbox", outbox, "--alert-exit"])
    record("digest: an empty orders table gives signal 3, no traceback", run.returncode == 3 and "Traceback" not in run.stderr, run.stderr[-300:])
    typo = os.path.join(data, "stock_daily.csv")
    with open(typo, encoding="utf-8") as handle:
        original = handle.read()
    last = original.rstrip("\n").split("\n")[-1]
    with open(typo, "a", encoding="utf-8") as handle:
        handle.write("2027" + last[4:] + "\n")
    typo_db = os.path.join(base, "typo.db")
    call(build_db.main, ["--data", data, "--db", typo_db])
    with open(typo, "w", encoding="utf-8") as handle:
        handle.write(original)
    run = call(daily_digest.main, ["--db", typo_db, "--outbox", outbox])
    record("digest: a typo year in one table is named on the console", run.returncode == 0 and "stock_daily" in run.stdout and "2027" in run.stdout, run.stdout[-300:])
    odd = os.path.join(base, "Mein Ordner \u00fc")
    ascii_out = io.TextIOWrapper(io.BytesIO(), encoding="ascii", errors="strict")
    run = call(daily_digest.main, ["--db", db, "--as-of", "2026-11-04", "--outbox", odd], stdout=ascii_out)
    record("digest: a folder name the terminal cannot print still writes the report", run.returncode == 0 and "Traceback" not in run.stderr and os.path.exists(os.path.join(odd, "digest-2026-11-04.eml")), run.stderr[-300:])


def mock_cases(record, kit, work):
    port_file = os.path.join(work, "first-port.txt")
    ready = threading.Event()
    stop = threading.Event()
    thread = threading.Thread(target=mock_ads_server.serve, args=(os.path.join(kit, "data", "meta_ads_daily.csv"), 0, False, port_file, 30, ready, stop))
    thread.start()
    try:
        ready.wait(mock_ads_server.READY_SECONDS)
        with open(port_file, encoding="utf-8") as handle:
            port = int(handle.read().strip())
        busy = call(mock_ads_server.main, ["--port", str(port), "--port-file", os.path.join(work, "busy-port.txt")])
        record("mock API: a port in use gives one line and exit 1", plain(busy) and "in use" in busy.stderr, busy.stderr.strip()[-200:])
    finally:
        stop.set()
        thread.join(10)
    record("mock API: a stopped server removes its port.txt", not os.path.exists(port_file))


def run(record, kit, work):
    base = build_cases(record, kit, work)
    digest_cases(record, base)
    mock_cases(record, kit, work)
