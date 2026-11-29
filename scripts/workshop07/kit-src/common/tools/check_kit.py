#!/usr/bin/env python3
"""Checks that this kit works on your computer. Python 3.9 or newer, standard library only.

    python3 tools/check_kit.py

It builds the database in a temporary folder, runs answers/solution.sql and compares every value with
answers/expected.json (a third count, next to the two counts that built the kit), writes the three sample
digests again and compares them byte for byte with samples/, sends one digest to a small mail server that runs
inside this script (127.0.0.1, nothing leaves your computer), and starts the mock ads API, reads every page and
stops it. It prints one line per check and exits with 1 when anything differs.
"""
import asyncio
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

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "mock_api"))

import build_db  # noqa: E402
import daily_digest  # noqa: E402
import mock_ads_server  # noqa: E402

PASSED = []
FAILED = []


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
        record("digest as of %s flags %s" % (date, flagged or "nothing"), flagged == expected["digest.flagged." + date])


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
    refused = daily_digest.send(facts, config, config["lang"], text_part, html_part, {})
    record("--send refuses without the five variables (exit 2)", refused == 2)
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
        code = daily_digest.send(facts, config, config["lang"], text_part, html_part, environment)
    finally:
        server.shutdown()
        server.server_close()
    got = server.received[0] if server.received else ""
    record("--send hands one digest to the stub server", code == 0 and len(server.received) == 1 and "X-Data: invented" in got and "Subject: Sivec Digest" in got)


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
    port_file = os.path.join(work, "port.txt")
    ready = threading.Event()
    result = {}
    thread = threading.Thread(target=lambda: result.setdefault("port", mock_ads_server.serve(os.path.join(KIT, "data", "meta_ads_daily.csv"), 0, False, port_file, 30, ready)))
    thread.start()
    ready.wait(5)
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


def main():
    print("python %s" % sys.version.split()[0])
    if not os.path.exists(os.path.join(KIT, "answers", "expected.json")):
        print("no answers/expected.json here: this check needs the full kit (the blind variant has no answer key)", file=sys.stderr)
        return 2
    expected = load_expected()
    work = tempfile.mkdtemp(prefix="sivec-check-")
    database = os.path.join(work, "check.db")
    try:
        check_database(expected, database)
        check_sql(expected, database)
        check_samples(expected, database, work)
        check_send(expected, database, work)
        check_mock_api(expected, work)
    finally:
        shutil.rmtree(work, ignore_errors=True)
    print("%d checks passed, %d failed" % (len(PASSED), len(FAILED)))
    return 1 if FAILED else 0


if __name__ == "__main__":
    sys.exit(main())
