#!/usr/bin/env python3
"""Checks that this kit works on your computer. Python 3.9 or newer, no extra packages.

    python3 tools/check_kit.py

It builds the database in a temporary folder, runs answers/solution.sql and compares every value with
answers/expected.json (a third count, next to the two counts that built the kit), writes the three sample
morning reports again and compares them byte for byte with samples/, writes the two data status samples (a database
with courier_services and shipments left out, and one whose Meta export stopped) and compares them too, runs the
morning check with --alert-exit on every case and checks the signal to the scheduler, checks that the meeting
transcripts in notes/ agree with courier_services and change_log, sends one morning report to a small mail server
that runs inside this script (127.0.0.1,
nothing leaves your computer), and starts the mock ads API, reads every page and stops it. Last it tries the
tools on small broken inputs of the kind a real morning brings (a CSV saved again by Excel, a cut-off row, a
duplicate export, a typo in a date, a mail server that is down, a folder with a space in its name) and checks
that each one ends with one plain sentence and the old database intact. It prints one line per check and exits
with 1 when anything differs.
"""
import contextlib
import importlib
import io
import asyncio
import datetime
import json
import os
import re
import shutil
import sqlite3
import socketserver
import sys
import tempfile
import threading
import time

sys.dont_write_bytecode = True  # no __pycache__ folders inside the kit
HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "mock_api"))

PASSED = []
FAILED = []
MISSING_TOOLS = []  # (file, error) of a tool that would not load; main() reports each in one plain line


def load_tool(name, where):
    """Import one kit tool; a missing or broken file becomes one FAIL line in main(), never a traceback."""
    try:
        return importlib.import_module(name)
    except Exception as error:  # ImportError for a missing file, SyntaxError for a damaged one
        MISSING_TOOLS.append((where, "%s: %s" % (type(error).__name__, error)))
        return None


build_db = load_tool("build_db", "tools/build_db.py")
daily_digest = load_tool("daily_digest", "tools/daily_digest.py")
mock_ads_server = load_tool("mock_ads_server", "tools/mock_api/mock_ads_server.py")
kit_tools_checks = load_tool("kit_tools_checks", "tools/kit_tools_checks.py")

# The files every check reads besides data/ and samples/; one that is gone is named before the checks run.
REQUIRED_FILES = ("tools/digest.json", "answers/solution.sql")


def record(name, ok, detail=""):
    (PASSED if ok else FAILED).append(name)
    print("%s  %s%s" % ("ok  " if ok else "FAIL", name, ("  " + detail) if detail and not ok else ""))


def load_expected():
    with open(os.path.join(KIT, "answers", "expected.json"), encoding="utf-8") as handle:
        return json.load(handle)


def same(value, expected):
    if isinstance(expected, bool):
        return bool(value) == expected
    if isinstance(expected, (int, float)):
        try:
            return abs(float(value) - float(expected)) <= 0.1 + 1e-9
        except (TypeError, ValueError):
            return False
    return str(value) == str(expected)


def check_database(expected, database):
    counts = build_db.build(os.path.join(KIT, "data"), database)
    record("database: %d tables" % len(counts), len(counts) == expected["kit.table_count"])
    wrong = [name for name, rows in counts.items() if expected["rows.%s" % name] != rows]
    record("database: every row count equals expected.json", not wrong, ", ".join(wrong))


def check_sql(expected, database):
    print("running answers/solution.sql, about 20 s", flush=True)
    with open(os.path.join(KIT, "answers", "solution.sql"), encoding="utf-8") as handle:
        text = handle.read()
    parts = re.split(r"^-- key: (\S+)\n", text, flags=re.M)
    connection = sqlite3.connect(database)
    try:
        connection.executescript(parts[0])
        wrong = []
        for index in range(1, len(parts), 2):
            key, statement = parts[index], parts[index + 1]
            value = connection.execute(statement).fetchone()[0]
            if not same(value, expected[key]):
                wrong.append("%s: SQL %r, expected.json %r" % (key, value, expected[key]))
        record("solution.sql: %d values equal expected.json" % (len(parts) // 2), not wrong, "; ".join(wrong))
    finally:
        connection.close()


def check_samples(expected, database, work):
    for date in expected["digest.sample_dates"]:
        outbox = os.path.join(work, "outbox-" + date)
        eml, html_path, facts, _text, _html = daily_digest.write_digest(database, outbox, daily_digest.day_of(date), daily_digest.load_config()["lang"])
        for path, suffix in ((eml, ".eml.txt"), (html_path, ".html")):
            sample = os.path.join(KIT, "samples", "digest-%s%s" % (date, suffix))
            with open(path, "rb") as made, open(sample, "rb") as shipped:
                record("sample digest-%s%s is reproduced byte for byte" % (date, suffix), made.read() == shipped.read())
        flagged = ["%s %s" % (s["country"], s["band"]) for s in facts["segments"] if s["flagged"]]
        record("morning report as of %s: alert for %s" % (date, flagged or "nothing"), flagged == expected["digest.flagged." + date])


HEALTH_CASES = ("missing", "stale")


def health_database(expected, name, work):
    """Build the database of one data status sample with build_db's own --skip and --stop."""
    config = build_db.load_config()
    skip = build_db.parse_skip(",".join(expected["health.%s.tables" % name]), config)
    stop_arg = ["%s:%s" % (expected["health.%s.late_table" % name], expected["health.%s.stop" % name])] if ("health.%s.stop" % name) in expected else []
    database = os.path.join(work, "%s.db" % name)
    build_db.build(os.path.join(KIT, "data"), database, config, skip, build_db.parse_stop(stop_arg, config))
    return database


def check_health(expected, database, work):
    config = daily_digest.load_config()
    asof = daily_digest.day_of(expected["health.main.asof"])
    for name in HEALTH_CASES:
        sample = expected["health.%s.sample" % name]
        db = health_database(expected, name, work)
        eml, html_path, facts, _text, _html = daily_digest.write_digest(db, os.path.join(work, "outbox-" + sample), asof, config["lang"], config)
        for path, suffix in ((eml, ".eml.txt"), (html_path, ".html")):
            with open(path, "rb") as made, open(os.path.join(KIT, "samples", "digest-%s%s" % (sample, suffix)), "rb") as shipped:
                record("sample digest-%s%s is reproduced byte for byte" % (sample, suffix), made.read() == shipped.read())
        counts = daily_digest.health_counts(facts)
        by_table = dict((item["table"], item) for item in facts["health"])
        got = {
            "fresh": counts["fresh"],
            "missing": counts["missing"],
            "late": counts["late"],
            "tables": [item["table"] for item in facts["health"] if item["status"] == "missing"],
            "flagged": ["%s %s" % (s["country"], s["band"]) for s in facts["segments"] if s["flagged"]],
            "uncertain": ["%s %s" % (s["country"], s["band"]) for s in facts["segments"] if s["uncertain"]],
            "exit": daily_digest.alert_code(facts),
        }
        if ("health.%s.last_day" % name) in expected:
            last = by_table[expected["health.%s.late_table" % name]]["last"]
            got["last_day"] = last.isoformat() if last else None
        wrong = ["%s %r, expected.json %r" % (key, value, expected["health.%s.%s" % (name, key)]) for key, value in got.items() if value != expected["health.%s.%s" % (name, key)]]
        record("data status of %s: %d of %d tables current, signal %d" % (sample, got["fresh"], expected["health.sources"], got["exit"]), not wrong, "; ".join(wrong))

    def run(*args):
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            try:
                return daily_digest.main(list(args) + ["--alert-exit", "--outbox", os.path.join(work, "alert-outbox")], {})
            except SystemExit as stop:
                return stop.code
    missing_db = os.path.join(work, "missing.db")
    codes = {
        "calm": run("--db", database, "--as-of", expected["health.calm.asof"]),
        "flagged": run("--db", database, "--as-of", expected["health.main.asof"]),
        "data": run("--db", missing_db, "--as-of", expected["health.main.asof"]),
        "failed (no database)": run("--db", os.path.join(work, "nowhere.db")),
        "failed (bad --as-of)": run("--db", database, "--as-of", "4.11."),
        "failed (unknown option)": run("--db", database, "--colour"),
    }
    want = {"calm": expected["health.exit.calm"], "flagged": expected["health.exit.flagged"], "data": expected["health.exit.data"]}
    for key in codes:
        want.setdefault(key, expected["health.exit.failed"])
    wrong = ["%s gave %r" % (key, codes[key]) for key in codes if codes[key] != want[key]]
    record("--alert-exit: 0 all quiet, 1 script failed, 2 alert, 3 data missing", not wrong, "; ".join(wrong))
    errors = 0
    for call in (lambda: build_db.parse_skip("couriers", config), lambda: build_db.parse_stop(["change_log:2026-11-02"], config), lambda: build_db.parse_stop(["orders:4.11."], config)):
        try:
            call()
        except ValueError:
            errors += 1
    record("build_db.py refuses an unknown --skip table and a wrong --stop", errors == 3)


def check_notes(expected, database):
    lang = daily_digest.load_config()["lang"]
    texts = {}
    for rel in expected["notes.files"]:
        path = os.path.join(KIT, rel)
        if os.path.exists(path):
            with open(path, encoding="utf-8") as handle:
                texts[rel] = handle.read()
    record("notes: %d meeting transcripts" % len(texts), len(texts) == expected["notes.meetings"])
    quote = expected["notes.decision_quote" if lang == "de" else "notes.decision_quote_en"]
    line = "[%s] %s: %s" % (expected["notes.decision_line_id"], expected["notes.decision_role"], quote)
    consensus = expected["notes.wrong_consensus_quote" if lang == "de" else "notes.wrong_consensus_quote_en"]
    weekly = texts.get(expected["notes.wrong_consensus_file"], "").splitlines()
    found = line in texts.get(expected["notes.decision_file"], "").splitlines() and any(row.startswith("[%s] " % expected["notes.wrong_consensus_line_id"]) and row.endswith(": " + consensus) for row in weekly)
    bad_roles = []
    for rel, text in texts.items():
        roles = set(re.findall(r"\b([A-Z]{2,3}) ", text.splitlines()[2]))
        bad_roles += ["%s: %s" % (rel, code) for code in re.findall(r"^\[\d\d:\d\d:\d\d\] ([A-Z]+):", text, flags=re.M) if code not in roles]
    record("notes: the decision line and the wrong consensus are where the answer key says, every person in a transcript is a role", found and not bad_roles, ", ".join(bad_roles[:3]))
    connection = sqlite3.connect(database)
    try:
        decision = datetime.date.fromisoformat(expected["notes.decision_date"])
        starts = [row[0] for row in connection.execute("SELECT valid_from FROM courier_services WHERE weight_band = 'over_2kg' AND service_name = 'Parcel Saver' ORDER BY valid_from")]
        deploy = connection.execute("SELECT changed_at FROM change_log WHERE source = 'deploy' AND text LIKE 'checkout%'").fetchone()[0]
        meta = connection.execute("SELECT changed_at FROM change_log WHERE source = 'meta_ads'").fetchone()[0]
    finally:
        connection.close()
    agree = (
        all(datetime.date.fromisoformat(day) > decision for day in starts)
        and (datetime.date.fromisoformat(starts[0]) - decision).days == expected["notes.decision_lead_days"]
        and deploy[:10] == expected["notes.tech_date"] and deploy[11:16] == expected["notes.tech_deploy_time"]
        and meta[:10] == expected["notes.marketing_date"]
        and expected["notes.wrong_consensus_date"] > expected["problem.first_low_day"]
        and all(rel.startswith("notes/" + rel[6:16]) and rel[6:16] in (expected["notes.decision_date"], expected["notes.tech_date"], expected["notes.marketing_date"], expected["notes.wrong_consensus_date"]) for rel in expected["notes.files"])
    )
    record("notes: meeting dates agree with courier_services and change_log", agree)


class StubSmtp(socketserver.StreamRequestHandler):
    """Just enough SMTP for one message: EHLO, AUTH PLAIN, MAIL, RCPT, DATA, QUIT."""

    def handle(self):
        def say(line):
            self.wfile.write((line + "\r\n").encode("ascii"))

        say("220 stub ready")
        data_mode = False
        body = []
        for raw in self.rfile:
            line = raw.decode("utf-8", "replace").rstrip("\r\n")
            if data_mode:
                if line == ".":
                    data_mode = False
                    self.server.received.append("\n".join(body))
                    say("250 stored")
                else:
                    body.append(line[1:] if line.startswith("..") else line)
                continue
            word = line.upper()
            if word.startswith("EHLO"):
                self.wfile.write(b"250-stub\r\n250 AUTH PLAIN\r\n")
            elif word.startswith("AUTH"):
                say("235 ok")
            elif word.startswith(("MAIL", "RCPT")):
                say("250 ok")
            elif word == "DATA":
                data_mode = True
                body = []
                say("354 go ahead")
            elif word == "QUIT":
                say("221 bye")
                return
            else:
                say("250 ok")


def check_send(expected, database, work):
    config = daily_digest.load_config()
    asof = daily_digest.day_of(expected["digest.sample_dates"][1])
    _eml, _html, facts, text_part, html_part = daily_digest.write_digest(database, os.path.join(work, "send-outbox"), asof, config["lang"], config)
    quiet = io.StringIO()
    refused = daily_digest.send(facts, config, config["lang"], text_part, html_part, {}, err=quiet)
    record("--send refuses without the five variables (exit 1, one line)", refused == 1 and quiet.getvalue().count("\n") == 1)
    bad_port = dict.fromkeys(daily_digest.SEND_VARIABLES, "x")
    record("--send with a port that is not a number: exit 1, no traceback", daily_digest.send(facts, config, config["lang"], text_part, html_part, bad_port, err=io.StringIO()) == 1)
    closed = socketserver.TCPServer(("127.0.0.1", 0), socketserver.BaseRequestHandler)
    closed_port = closed.server_address[1]
    closed.server_close()
    down = {"DIGEST_SMTP_HOST": "127.0.0.1", "DIGEST_SMTP_PORT": str(closed_port), "DIGEST_SMTP_USER": "a@sivec-demo.example", "DIGEST_SMTP_PASSWORD": "stub-only", "DIGEST_TO": "b@sivec-demo.example"}
    record("--send to a mail server that is down: exit 1, no traceback", daily_digest.send(facts, config, config["lang"], text_part, html_part, down, err=io.StringIO()) == 1)
    server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), StubSmtp)
    server.received = []
    server.daemon_threads = True
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        environment = {
            "DIGEST_SMTP_HOST": "127.0.0.1",
            "DIGEST_SMTP_PORT": str(server.server_address[1]),
            "DIGEST_SMTP_USER": "digest@sivec-demo.example",
            "DIGEST_SMTP_PASSWORD": "stub-only",
            "DIGEST_TO": "owner@sivec-demo.example",
        }
        with contextlib.redirect_stdout(io.StringIO()):  # its "sent to ..." line would read as a real mail
            code = daily_digest.send(facts, config, config["lang"], text_part, html_part, environment)
    finally:
        server.shutdown()
        server.server_close()
    got = server.received[0] if server.received else ""
    record("--send hands one morning report to the stub server", code == 0 and len(server.received) == 1 and "X-Data: invented" in got and ("Subject: %s " % daily_digest.TEXTS[config["lang"]]["title"]) in got)


async def http_get(port, target):
    reader, writer = await asyncio.open_connection("127.0.0.1", port)
    writer.write(("GET %s HTTP/1.0\r\nHost: 127.0.0.1\r\n\r\n" % target).encode("ascii"))
    await writer.drain()
    raw = await reader.read()
    writer.close()
    head, _, body = raw.partition(b"\r\n\r\n")
    lines = head.decode("latin-1").split("\r\n")
    status = int(lines[0].split()[1])
    headers = dict(line.split(": ", 1) for line in lines[1:] if ": " in line)
    return status, headers, body


def fetch_pages(port):
    rows = []
    cursor = None
    limited = 0
    while True:
        target = "/v1/meta-ads" + ("?cursor=%s" % cursor if cursor else "")
        status, headers, body = asyncio.run(http_get(port, target))
        if status == 429:
            limited += 1
            time.sleep(float(headers.get("Retry-After", "1")))
            continue
        page = json.loads(body.decode("utf-8"))
        rows.extend(page["rows"])
        cursor = page["next"]
        if cursor is None:
            return rows, limited


def check_mock_api(expected, work):
    if mock_ads_server is None:
        return  # main() already printed which file is missing
    port_file = os.path.join(work, "port.txt")
    ready = threading.Event()
    result = {}
    thread = threading.Thread(target=lambda: result.setdefault("port", mock_ads_server.serve(os.path.join(KIT, "data", "meta_ads_daily.csv"), 0, False, port_file, 30, ready)))
    thread.start()
    started = ready.wait(mock_ads_server.READY_SECONDS)
    record("mock API starts within %d s" % mock_ads_server.READY_SECONDS, started and os.path.exists(port_file))
    if not started or not os.path.exists(port_file):
        thread.join(1)
        return
    with open(port_file, encoding="utf-8") as handle:
        port = int(handle.read().strip())
    try:
        rows, limited = fetch_pages(port)
        import csv
        with open(os.path.join(KIT, "data", "meta_ads_daily.csv"), newline="", encoding="utf-8") as handle:
            wanted = list(csv.DictReader(handle))
        differing = len([1 for a, b in zip(rows, wanted) if a != b]) + abs(len(rows) - len(wanted))
        record("mock API: %d rows over all pages" % len(rows), len(rows) == expected["connector.rows"])
        record("mock API: one 429 with Retry-After, then the pages go on", limited == 1)
        record("mock API: rows that differ from the CSV: %d" % differing, differing == expected["connector.rows_differ"])
        asyncio.run(http_get(port, "/shutdown"))
    finally:
        thread.join(10)
    record("mock API stops on /shutdown", not thread.is_alive())


def edition_lang():
    """The kit's language for the summary: tools/digest.json, else the folder name (sivec-rca-kit-de)."""
    try:
        return daily_digest.load_config().get("lang")
    except Exception:  # digest.json missing or damaged, or daily_digest.py itself: that is already a FAIL line
        return "de" if os.path.basename(KIT).endswith("-de") else "en"


def main():
    print("python %s" % sys.version.split()[0])
    if not os.path.exists(os.path.join(KIT, "answers", "expected.json")):
        print("no answers/expected.json here: this check needs the full kit (the blind variant has no answer key)", file=sys.stderr)
        return 2
    expected = load_expected()
    for where, error in MISSING_TOOLS:
        record("%s loads" % where, False, "the file is missing or damaged (%s); unzip the kit again" % error)
    for where in REQUIRED_FILES:
        if not os.path.exists(os.path.join(KIT, *where.split("/"))):
            record("%s is there" % where, False, "the file is missing; unzip the kit again")
    work = tempfile.mkdtemp(prefix="sivec-check-")
    database = os.path.join(work, "check.db")
    try:
        steps = [
            lambda: check_database(expected, database),
            lambda: check_sql(expected, database),
            lambda: check_samples(expected, database, work),
            lambda: check_health(expected, database, work),
            lambda: check_notes(expected, database),
            lambda: check_send(expected, database, work),
            lambda: check_mock_api(expected, work),
            lambda: kit_tools_checks and kit_tools_checks.run(record, KIT, work),
        ]
        for name, step in zip(["database", "sql", "samples", "health", "notes", "send", "mock API", "broken inputs"], steps):
            try:
                step()
            except Exception as error:  # one broken check must not hide the others
                record("%s: the check itself stopped" % name, False, "%s: %s" % (type(error).__name__, error))
    finally:
        shutil.rmtree(work, ignore_errors=True)
    if edition_lang() == "de":
        print("%d Prüfungen bestanden, %d fehlgeschlagen" % (len(PASSED), len(FAILED)))
        if FAILED:
            print("Bei FAIL: entpack das Kit-Zip frisch und starte diese Prüfung noch einmal; bleibt es, bring die Ausgabe mit.")
    else:
        print("%d checks passed, %d failed" % (len(PASSED), len(FAILED)))
        if FAILED:
            print("On FAIL: unzip the kit zip again and rerun this check; if it stays, bring this output along.")
    return 1 if FAILED else 0


if __name__ == "__main__":
    sys.exit(main())
