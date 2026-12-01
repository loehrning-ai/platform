#!/usr/bin/env python3
"""An invented ads API that runs only on this computer (127.0.0.1). Python 3.9 or newer, no extra packages.

    python3 tools/mock_api/mock_ads_server.py              starts the server, prints the address, writes the port to port.txt
    python3 tools/mock_api/mock_ads_server.py --once       stops itself after the last page has been served

It serves data/meta_ads_daily.csv as JSON pages of 200 rows. GET /v1/meta-ads returns
{"rows": [...], "next": "<cursor>" or null}; the next page is GET /v1/meta-ads?cursor=<cursor>.
Every row is an object with the CSV columns as keys and strings as values. The third request the server
receives answers 429 with the header Retry-After: 1 and no rows: wait one second and ask again (the same
request, it is not counted a second time). GET /shutdown stops the server; so do 120 seconds without a request,
Ctrl+C and a plain kill (SIGTERM). A stopped server removes its port.txt. There are no keys and no tokens. The
description is in openapi.json next to this file.
"""
import argparse
import csv
import json
import os
import signal
import socketserver
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(os.path.dirname(HERE))
PAGE_SIZE = 200
IDLE_SECONDS = 120
RATE_LIMITED_REQUEST = 3
READY_SECONDS = 30


class LocalServer(ThreadingHTTPServer):
    """ThreadingHTTPServer without the reverse DNS lookup of 127.0.0.1 in server_bind (socket.getfqdn), which takes
    many seconds behind a VPN or a slow resolver and once made the start miss its deadline."""

    def server_bind(self):
        socketserver.TCPServer.server_bind(self)
        self.server_name = "127.0.0.1"
        self.server_port = self.server_address[1]


def split_target(target):
    """Splits /v1/meta-ads?cursor=200 into the path and a dict of query values."""
    path, _, query = target.partition("?")
    values = {}
    for part in query.split("&"):
        if part:
            name, _, value = part.partition("=")
            values[name] = value
    return path, values


def load_rows(path):
    with open(path, newline="", encoding="utf-8") as handle:
        return list(csv.DictReader(handle))


class State(object):
    """What the handlers share: the rows, a request counter and the time of the last request."""

    def __init__(self, rows, once, stop=None):
        self.rows = rows
        self.once = once
        self.requests = 0
        self.last_request = time.monotonic()
        self.lock = threading.Lock()
        self.stop = stop or threading.Event()

    def next_request_number(self):
        with self.lock:
            self.requests += 1
            self.last_request = time.monotonic()
            return self.requests


def make_handler(state):
    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.0"

        def log_message(self, format, *args):  # keep the terminal quiet
            return

        def send_json(self, status, payload, headers=None):
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            for name, value in (headers or {}).items():
                self.send_header(name, value)
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            path, query = split_target(self.path)
            if path == "/shutdown":
                self.send_json(200, {"stopping": True})
                state.stop.set()
                return
            number = state.next_request_number()
            if path != "/v1/meta-ads":
                self.send_json(404, {"error": "unknown path"})
                return
            if number == RATE_LIMITED_REQUEST:
                self.send_json(429, {"error": "too many requests"}, {"Retry-After": "1"})
                return
            try:
                start = int(query.get("cursor", "0"))
            except ValueError:
                self.send_json(400, {"error": "cursor must be a whole number"})
                return
            if start < 0 or start > len(state.rows):
                self.send_json(400, {"error": "cursor out of range"})
                return
            end = start + PAGE_SIZE
            page = state.rows[start:end]
            following = str(end) if end < len(state.rows) else None
            self.send_json(200, {"rows": page, "next": following})
            if following is None and state.once:
                state.stop.set()

    return Handler


def serve(data_path, port=0, once=False, port_file=None, idle_seconds=IDLE_SECONDS, ready=None, stop=None):
    """Run the server until it is told to stop; returns the port it used. `ready` is an optional Event set when it
    listens; `stop` an optional Event that stops it (Ctrl+C and SIGTERM set it in main)."""
    state = State(load_rows(data_path), once, stop)
    server = LocalServer(("127.0.0.1", port), make_handler(state))
    server.timeout = 0.2
    bound = server.server_address[1]
    try:
        if port_file:
            with open(port_file, "w", encoding="utf-8") as handle:
                handle.write("%d\n" % bound)
    except OSError:
        server.server_close()
        raise
    if ready is not None:
        ready.set()
    try:
        while not state.stop.is_set():
            server.handle_request()
            if time.monotonic() - state.last_request > idle_seconds:
                break
    finally:
        server.server_close()
        if port_file and os.path.exists(port_file):
            # A stopped server leaves no port behind: a fetcher that reads port.txt then says "start the server" instead of "connection refused".
            os.remove(port_file)
    return bound


def main(argv=None):
    parser = argparse.ArgumentParser(description="An invented ads API on 127.0.0.1.", allow_abbrev=False)
    parser.add_argument("--data", default=os.path.join(KIT, "data", "meta_ads_daily.csv"))
    parser.add_argument("--port", type=int, default=0, help="0 picks a free port")
    parser.add_argument("--port-file", default=os.path.join(HERE, "port.txt"))
    parser.add_argument("--once", action="store_true", help="stop after the last page has been served")
    args = parser.parse_args(argv)
    ready = threading.Event()
    stop = threading.Event()
    result = {}

    def run():
        try:
            result["port"] = serve(args.data, args.port, args.once, args.port_file, IDLE_SECONDS, ready, stop)
        except OSError as error:
            result["error"] = error
            ready.set()

    # SIGINT too: a process started in the background by a shell inherits "ignore SIGINT", and Python then raises no KeyboardInterrupt.
    previous = {}
    for name in ("SIGTERM", "SIGINT"):
        try:
            previous[name] = signal.signal(getattr(signal, name), lambda _number, _frame: stop.set())
        except (ValueError, AttributeError):
            pass  # not the main thread, or a system without this signal: /shutdown still works
    try:
        return run_until_stopped(args, ready, stop, result, run)
    finally:
        for name, handler in previous.items():
            signal.signal(getattr(signal, name), handler)


def run_until_stopped(args, ready, stop, result, run):
    worker = threading.Thread(target=run)
    worker.start()
    if not ready.wait(READY_SECONDS):
        stop.set()
        worker.join(5)
        print("mock ads API did not start within %d s" % READY_SECONDS, file=sys.stderr)
        return 1
    if "error" in result:
        worker.join(5)
        error = result["error"]
        if args.port and getattr(error, "errno", None) in (48, 98, 10048):
            print("port %d is in use: leave out --port and a free one is chosen" % args.port, file=sys.stderr)
        else:
            print("mock ads API could not start: %s" % (error.strerror or error), file=sys.stderr)
        return 1
    with open(args.port_file, encoding="utf-8") as handle:
        print("mock ads API on http://127.0.0.1:%s/v1/meta-ads (port also in %s)" % (handle.read().strip(), args.port_file), flush=True)
    try:
        while worker.is_alive():
            worker.join(0.5)
    except KeyboardInterrupt:
        stop.set()
        worker.join(5)
    print("mock ads API stopped; start it again before the next fetch")
    return 0


if __name__ == "__main__":
    sys.exit(main())
