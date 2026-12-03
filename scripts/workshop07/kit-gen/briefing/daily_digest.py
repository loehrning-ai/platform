#!/usr/bin/env python3
"""The morning check: writes the morning report for the invented shop Sivec Outdoor.

Python 3.9 or newer, no extra packages. The morning check reads sivec.db (python3 tools/build_db.py makes it),
looks at what moved and writes the morning report as one e-mail into the outbox folder:
outbox/digest-<as-of>.eml (text and HTML) and outbox/digest-<as-of>.html. It never names a cause. Sending is off
by default.

    python3 tools/daily_digest.py                      as-of is the day after the last day in the database
    python3 tools/daily_digest.py --as-of 2026-11-04   the morning report as it would have been written that morning
    python3 tools/daily_digest.py --lang en            English instead of the language in tools/digest.json
    python3 tools/daily_digest.py --send               also send it (off by default, see below)
    python3 tools/daily_digest.py --alert-exit         hand a signal to the scheduler (see below)

The as-of day is never the clock of your computer, so the same command always writes the same bytes.

Sections, in this order: data status first (is each of the twelve tables there, the last day with rows, and for
the daily tables yesterday's rows against the mean of the same weekday in the four weeks before), schema (are the
expected columns there), movement per country and weight band (an alert when two days in a row sit at 70 percent
or less of their usual and at least 8 orders are short), nearby changes for each segment with an alert (from
change_log and courier_services, with their offset in days), announced courier changes in the next 14 days, and
one fixed last line. An alert whose segment needs a source that is missing or late is marked uncertain. The
subject line carries the worst state: data first, then the alerts.

--alert-exit (off by default) hands a signal to the scheduler: 0 all quiet, 1 script failed (the
morning report could not be written or sent), 2 alert (at least one segment, and the data in order), 3 data
missing (a source missing or late, or no verdict today). Without it the signal is 0 whenever the morning
report was written (and, with --send, sent); a report that could not be written or sent gives 1 either way.

--send reads only these variable names: DIGEST_SMTP_HOST, DIGEST_SMTP_PORT, DIGEST_SMTP_USER,
DIGEST_SMTP_PASSWORD, DIGEST_TO. It refuses unless all five are set (and the port is a whole number); a server
it cannot reach is one plain line, never a traceback. It uses STARTTLS, except for a host on
this computer (localhost), and sends from DIGEST_SMTP_USER to DIGEST_TO.
"""
import argparse
import datetime
import html
import json
import os
import re
import smtplib
import sqlite3
import ssl
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(HERE)
SEND_VARIABLES = ["DIGEST_SMTP_HOST", "DIGEST_SMTP_PORT", "DIGEST_SMTP_USER", "DIGEST_SMTP_PASSWORD", "DIGEST_TO"]
FROM_ADDRESS = "digest@sivec-demo.example"
TO_ADDRESS = "owner@sivec-demo.example"
DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
SEGMENTS = [(country, band) for country in ("DE", "AT", "NL") for band in ("over_2kg", "up_to_2kg")]
COUNT_TABLES = ("orders", "order_lines", "products")
EXIT_CALM, EXIT_FAILED, EXIT_FLAGGED, EXIT_DATA = 0, 1, 2, 3

INK = "#14323c"
GROUND = "#d3e0e4"
PAPER = "#fffcf5"
ACCENT = "#9a2f14"
TINT = "#f3dcd3"
RULE = "#b4c6cb"
LAYER = "#8fa7ae"
UNSURE = "#e7edef"

TEXTS = {
    "de": {
        "title": "Sivec Morgenbericht",
        "invented": "Erfundene Übungsdaten",
        "asof": "Stand",
        "calm": "Alles ruhig: kein Segment liegt zwei Tage in Folge bei höchstens {pct} Prozent seines Üblichen.",
        "flagged": "Alarm für {segments}: zwei Tage in Folge höchstens {pct} Prozent des Üblichen, zusammen mindestens {short} Bestellungen zu wenig.",
        "uncertain_line": "Unsicher: Ohne {tables} sieht der Morgen-Check nicht, was sich in der Nähe geändert hat. Kläre zuerst den Datenstand, dann such nach der Ursache.",
        "health_line": "Datenstand: {fresh} von {total} Tabellen aktuell.",
        "health_line_bad": "Datenstand: {fresh} von {total} Tabellen aktuell; {parts}.",
        "n_missing": "{n} fehlt",
        "n_missing_more": "{n} fehlen",
        "n_late": "{n} zu spät",
        "n_thin": "{n} mit wenig Zeilen",
        "subject_calm": "Sivec Morgenbericht {date}: alles ruhig",
        "stale": "Keine aktuellen Daten: {missing} von {total} Tagestabellen haben für gestern keine Zeilen. Heute kein Urteil; exportiere zuerst aktuelle Dateien.",
        "no_count": ("Heute kein Urteil: {tables} fehlt, ohne diese Tabelle zählt der Morgen-Check keine Bestellungen.", "Heute kein Urteil: {tables} fehlen, ohne diese Tabellen zählt der Morgen-Check keine Bestellungen."),
        "subject_stale": "Sivec Morgenbericht {date}: keine aktuellen Daten",
        "subject_no_count": ("Sivec Morgenbericht {date}: kein Urteil, {tables} fehlt", "Sivec Morgenbericht {date}: kein Urteil, {tables} fehlen"),
        "subject_flag": "Sivec Morgenbericht {date}: {alerts}",
        "subject_health": "Sivec Morgenbericht {date}: Datenstand: {parts}",
        "subject_health_flag": "Sivec Morgenbericht {date}: Datenstand: {parts}; {alerts}{unsure}",
        "alerts": ("{n} Alarm", "{n} Alarme"),
        "segments": ("{n} Segment", "{n} Segmente"),
        "unsure_suffix": ", unsicher",
        "h_health": "Datenstand",
        "h_schema": "Schema",
        "h_move": "Bewegung",
        "h_near": "In der Nähe",
        "h_next": "Angekündigt",
        "health_note": "Jede Tabelle: da oder nicht, ihr letzter Tag mit Zeilen und bei den Tagestabellen gestern gegen das Mittel desselben Wochentags der vier Wochen davor.",
        "schema_note": "Sind die erwarteten Spalten da?",
        "move_note": "Bestellungen gestern und vorgestern, je Land und Gewichtsklasse, gegen das Übliche.",
        "move_none": "Keine Bewegung berechnet: Dafür braucht der Morgen-Check {tables}.",
        "move_no_verdict": "Heute kein Urteil über die Bewegung: Erst muss der Datenstand oben stimmen.",
        "near_note": "Änderungen für dasselbe Land oder alle Länder, von {days} Tagen vor dem ersten Tag des Einbruchs bis gestern. Das ist eine Liste, kein Urteil.",
        "near_missing": "{table} fehlt: Änderungen aus dieser Tabelle können hier nicht stehen.",
        "next_note": "Kurier-Tarife, die in den nächsten {days} Tagen gelten.",
        "next_missing": "courier_services fehlt: angekündigte Kurier-Tarife sind nicht zu sehen.",
        "none": "keine",
        "ok": "in Ordnung",
        "status": {"ok": "in Ordnung", "late": "zu spät", "thin": "wenig Zeilen", "missing": "fehlt"},
        "not_in_db": "nicht in der Datenbank",
        "until": "bis {date}",
        "no_rows": "keine Zeilen vor dem Stichtag",
        "rows": "Zeilen",
        "columns_missing": "Spalten fehlen: {names}",
        "yesterday": "gestern",
        "before": "vorgestern",
        "usual": "üblich",
        "uncertain": "unsicher",
        "needs": "{what} fehlen ({tables})",
        "data_of": {"orders": "Bestelldaten", "order_lines": "Bestelldaten", "products": "Produktdaten", "change_log": "Daten der Änderungsliste", "courier_services": "Kurierdaten", "shipments": "Kurierdaten"},
        "and": "und",
        "orders_unit": "Bestellungen",
        "low_from": "erster Tag des Einbruchs {date}",
        "same_day": "am selben Tag",
        "days_after": "{n} Tag(e) danach",
        "days_before": "{n} Tag(e) davor",
        "same_band": "gleiche Gewichtsklasse",
        "band_over": "über 2 kg",
        "band_up": "bis 2 kg",
        "change": "Änderung",
        "courier": "Kurier",
        "from": "ab",
        "last": "Erst die Vorhersage, dann die Abfrage.",
        "console": {
            "wrote": "{path} geschrieben",
            "no_verdict_tables": "kein Urteil: {tables} fehlt; kein Segment beurteilt",
            "no_verdict_fresh": "keine aktuellen Daten: {missing} von {total} Tagestabellen haben für {day} keine Zeilen; kein Segment beurteilt",
            "alerts": "Alarm für {n} Segment(e): {names}",
            "none": "keines",
            "uncertain": " (unsicher)",
            "signal": "Signal an den Zeitplan: {code}",
            "not_sent": "nicht gesendet (Senden ist standardmäßig aus; gib --send an, nachdem du die Variablen aus SCHEDULING.md gesetzt hast)",
            "no_db": "keine Datenbank unter {path}: führe zuerst python3 tools/build_db.py aus",
            "not_db": "{path} ist keine Datenbank des Kits ({reason}): führe python3 tools/build_db.py aus",
            "bad_asof": "--as-of {value} ist kein Tag: schreib JJJJ-MM-TT, zum Beispiel 2026-11-04",
            "cannot_write": "{path} lässt sich nicht schreiben ({reason}): entpack das Kit in einen Ordner, in den du schreiben darfst, oder gib --outbox an",
            "asof_default": "Stichtag {day}: der Tag nach dem letzten Tag von {table}",
            "asof_outlier": "Prüf {table}: sein letzter Tag {day} liegt {n} Tage nach dem der anderen Tagestabellen ({other})",
            "no_rows": "keine Tagestabelle mit Zeilen in der Datenbank: führe zuerst python3 tools/build_db.py aus",
            "send_missing": "nicht gesendet: setz {names} (nur die Namen stehen hier, die Werte gehören nie in eine Datei)",
            "send_port": "nicht gesendet: DIGEST_SMTP_PORT ist {value}, keine ganze Zahl",
            "send_failed": "nicht gesendet: {host}:{port} nicht erreicht oder abgelehnt ({reason})",
            "sent": "gesendet an {to}",
        },
        "table": {
            "products": "Shop: Produkte", "orders": "Shop: Bestellungen", "order_lines": "Shop: Bestellzeilen", "web_funnel_daily": "Web: Trichter",
            "meta_ads_daily": "Werbung: Meta", "google_ads_daily": "Werbung: Google", "payments_hourly": "Zahlungen", "stock_daily": "Lager",
            "courier_services": "Kurier: Tarife", "shipments": "Kurier: Sendungen", "tickets": "Support: Tickets", "change_log": "Änderungsliste",
        },
    },
    "en": {
        "title": "Sivec morning report",
        "invented": "Invented practice data",
        "asof": "as of",
        "calm": "All quiet: no segment sits at or below {pct} percent of its usual for two days in a row.",
        "flagged": "Alert for {segments}: two days in a row at {pct} percent or less of the usual, together at least {short} orders short.",
        "uncertain_line": "Uncertain: without {tables} the morning check cannot see what changed nearby. Settle the data status first, then look for the cause.",
        "health_line": "Data status: {fresh} of {total} tables current.",
        "health_line_bad": "Data status: {fresh} of {total} tables current; {parts}.",
        "n_missing": "{n} missing",
        "n_missing_more": "{n} missing",
        "n_late": "{n} late",
        "n_thin": "{n} with few rows",
        "subject_calm": "Sivec morning report {date}: all quiet",
        "stale": "No current data: {missing} of {total} daily tables have no rows for yesterday. No verdict today; export current files first.",
        "no_count": ("No verdict today: {tables} is missing, and without it the morning check counts no orders.", "No verdict today: {tables} are missing, and without them the morning check counts no orders."),
        "subject_stale": "Sivec morning report {date}: no current data",
        "subject_no_count": ("Sivec morning report {date}: no verdict, {tables} missing", "Sivec morning report {date}: no verdict, {tables} missing"),
        "subject_flag": "Sivec morning report {date}: {alerts}",
        "subject_health": "Sivec morning report {date}: data status: {parts}",
        "subject_health_flag": "Sivec morning report {date}: data status: {parts}; {alerts}{unsure}",
        "alerts": ("{n} alert", "{n} alerts"),
        "segments": ("{n} segment", "{n} segments"),
        "unsure_suffix": ", uncertain",
        "h_health": "Data status",
        "h_schema": "Schema",
        "h_move": "Movement",
        "h_near": "Nearby",
        "h_next": "Announced",
        "health_note": "Each table: there or not, its last day with rows, and for the daily tables yesterday's rows against the mean of the same weekday in the four weeks before.",
        "schema_note": "Are the expected columns there?",
        "move_note": "Orders yesterday and the day before, per country and weight band, against the usual.",
        "move_none": "No movement counted: the morning check needs {tables} for it.",
        "move_no_verdict": "No movement judged today: the data status above comes first.",
        "near_note": "Changes for the same country or all countries, from {days} days before the first day of the drop to yesterday. A list, not a verdict.",
        "near_missing": "{table} is missing: changes from that table cannot show here.",
        "next_note": "Courier services that start in the next {days} days.",
        "next_missing": "courier_services is missing: announced courier services cannot show.",
        "none": "none",
        "ok": "in order",
        "status": {"ok": "in order", "late": "late", "thin": "few rows", "missing": "missing"},
        "not_in_db": "not in the database",
        "until": "until {date}",
        "no_rows": "no rows before the as-of day",
        "rows": "rows",
        "columns_missing": "columns missing: {names}",
        "yesterday": "yesterday",
        "before": "day before",
        "usual": "usual",
        "uncertain": "uncertain",
        "needs": "{what} missing ({tables})",
        "data_of": {"orders": "order data", "order_lines": "order data", "products": "product data", "change_log": "change log data", "courier_services": "courier data", "shipments": "courier data"},
        "and": "and",
        "orders_unit": "orders",
        "low_from": "first day of the drop {date}",
        "same_day": "same day",
        "days_after": "{n} day(s) after",
        "days_before": "{n} day(s) before",
        "same_band": "same weight band",
        "band_over": "over 2 kg",
        "band_up": "up to 2 kg",
        "change": "change",
        "courier": "courier",
        "from": "from",
        "last": "The prediction first, then the query.",
        "console": {
            "wrote": "wrote {path}",
            "no_verdict_tables": "no verdict: {tables} missing; no segment judged",
            "no_verdict_fresh": "no current data: {missing} of {total} daily tables have no rows for {day}; no segment judged",
            "alerts": "alert for {n} segment(s): {names}",
            "none": "none",
            "uncertain": " (uncertain)",
            "signal": "signal to the scheduler: {code}",
            "not_sent": "not sent (sending is off by default; add --send after setting the variables in SCHEDULING.md)",
            "no_db": "no database at {path}: run python3 tools/build_db.py first",
            "not_db": "{path} is not a database of this kit ({reason}): run python3 tools/build_db.py",
            "bad_asof": "--as-of {value} is not a day: write YYYY-MM-DD, for example 2026-11-04",
            "cannot_write": "cannot write {path} ({reason}): unzip the kit into a folder you can write to, or pass --outbox",
            "asof_default": "as-of day {day}: the day after the last day of {table}",
            "asof_outlier": "check {table}: its last day {day} lies {n} days after that of the other daily tables ({other})",
            "no_rows": "no daily table with rows in the database: run python3 tools/build_db.py first",
            "send_missing": "not sent: set {names} (variable names only, never put the values into a file)",
            "send_port": "not sent: DIGEST_SMTP_PORT is {value}, not a whole number",
            "send_failed": "not sent: could not reach or was refused by {host}:{port} ({reason})",
            "sent": "sent to {to}",
        },
        "table": {
            "products": "Shop: products", "orders": "Shop: orders", "order_lines": "Shop: order lines", "web_funnel_daily": "Web: funnel",
            "meta_ads_daily": "Ads: Meta", "google_ads_daily": "Ads: Google", "payments_hourly": "Payments", "stock_daily": "Stock",
            "courier_services": "Courier: services", "shipments": "Courier: shipments", "tickets": "Support: tickets", "change_log": "Change log",
        },
    },
}


def day_of(text):
    return datetime.date.fromisoformat(text[:10])


def number(value, lang):
    text = "%.1f" % value
    return text.replace(".", ",") if lang == "de" else text


def whole(value):
    return str(int(round(value)))


def load_config():
    with open(os.path.join(HERE, "digest.json"), encoding="utf-8") as handle:
        return json.load(handle)


def band_label(band, t):
    return t["band_over"] if band == "over_2kg" else t["band_up"]


def mean_of_weekday(counts, day, weeks):
    values = [counts.get(day - datetime.timedelta(days=7 * k), 0) for k in range(1, weeks + 1)]
    return sum(values) / float(len(values))


def tables_in(connection):
    return set(row[0] for row in connection.execute("SELECT name FROM sqlite_master WHERE type IN ('table', 'view')"))


def health_of(connection, config, asof, present):
    """One line per table of tools/digest.json: present or missing, last day with rows, yesterday against the usual."""
    rules = config["rules"]
    weeks = int(rules["baseline_weeks"])
    health = config["health"]
    last = asof - datetime.timedelta(days=1)
    out = []
    for table in config["tables"]:
        kind = "daily" if table in config["daily_tables"] else "event" if table in health["event_tables"] else "reference"
        item = {"table": table, "kind": kind, "present": table in present, "rows": 0, "last": None, "yesterday": None, "usual": None, "ratio": None, "status": "ok"}
        out.append(item)
        if not item["present"]:
            item["status"] = "missing"
            continue
        if kind == "reference":
            item["rows"] = connection.execute('SELECT COUNT(*) FROM "%s"' % table).fetchone()[0]
            item["status"] = "ok" if item["rows"] else "missing"
            continue
        expression = config["daily_tables"].get(table) or health["event_tables"][table]
        counts = {}
        for key, rows in connection.execute('SELECT %s AS d, COUNT(*) FROM "%s" WHERE %s < ? GROUP BY d' % (expression, table, expression), (asof.isoformat(),)):
            counts[day_of(key)] = rows
        item["rows"] = sum(counts.values())
        item["last"] = max(counts) if counts else None
        item["yesterday"] = counts.get(last, 0)
        allowed = int(health["max_age_days"].get(table, health["default_max_age_days"]))
        if item["last"] is None or item["last"] < asof - datetime.timedelta(days=allowed):
            item["status"] = "late" if counts else "missing"
            continue
        if kind == "daily":
            item["usual"] = mean_of_weekday(counts, last, weeks)
            if last - datetime.timedelta(days=7 * weeks) >= min(counts) and item["usual"] >= rules["volume_min_rows"]:
                item["ratio"] = item["yesterday"] / item["usual"]
                if item["ratio"] < 1.0 - rules["volume_pct"] / 100.0:
                    item["status"] = "thin"
    return out


def health_counts(facts):
    """{status: number of tables} plus fresh (there and not late) and total."""
    counts = {"ok": 0, "late": 0, "thin": 0, "missing": 0}
    for item in facts["health"]:
        counts[item["status"]] += 1
    counts["total"] = len(facts["health"])
    counts["fresh"] = counts["ok"] + counts["thin"]
    return counts


def troubled(facts):
    """The tables that are missing or late: the data side of the alarm."""
    return [item["table"] for item in facts["health"] if item["status"] in ("missing", "late")]


def no_verdict(facts):
    """Why there is no verdict today, or None: a table the count needs is missing, or yesterday's data is not there."""
    absent = [table for table in COUNT_TABLES if table in facts["absent"]]
    if absent:
        return {"kind": "tables", "tables": absent}
    missing = [f["table"] for f in facts["freshness"] if not f["ok"]]
    total = len(facts["freshness"])
    if "orders" in missing or 2 * len(missing) > total:
        return {"kind": "fresh", "missing": len(missing), "total": total}
    return None


def collect(connection, config, asof):
    """Everything the digest says, as plain data. Only rows before the as-of day are used."""
    rules = config["rules"]
    weeks = int(rules["baseline_weeks"])
    last = asof - datetime.timedelta(days=1)
    present = tables_in(connection)
    facts = {"asof": asof, "last": last, "health": health_of(connection, config, asof, present), "freshness": [], "schema": [], "segments": [], "nearby": [], "announced": []}
    facts["absent"] = [item["table"] for item in facts["health"] if not item["present"]]
    by_table = dict((item["table"], item) for item in facts["health"])
    for table in config["daily_tables"]:
        item = by_table[table]
        facts["freshness"].append({"table": table, "rows": item["yesterday"] or 0, "ok": bool(item["present"] and item["yesterday"])})
    for table, columns in config["tables"].items():
        if table not in present:
            continue
        have = [row[1] for row in connection.execute('PRAGMA table_info("%s")' % table)]
        missing = [name for name, _ in columns if name not in have]
        facts["schema"].append({"table": table, "missing": missing, "ok": not missing})
    reason = no_verdict(facts)
    if reason and reason["kind"] == "tables":
        return facts

    changes = []
    if "change_log" in present:
        changes = connection.execute("SELECT change_id, changed_at, source, scope, text FROM change_log ORDER BY changed_at, change_id").fetchall()
    courier = []
    if "courier_services" in present:
        courier = connection.execute(
            "SELECT service_id, country, weight_band, service_name, days_min, days_max, cost_eur, valid_from FROM courier_services ORDER BY valid_from, service_id"
        ).fetchall()
    if reason is None:
        # No verdict without yesterday's data: then there is no movement, no alert and no list of nearby changes.
        segments_of(connection, config, facts, by_table, changes, courier)
    horizon = asof + datetime.timedelta(days=int(rules["announce_days"]))
    for service_id, c_country, c_band, name, d_min, d_max, cost, valid_from in courier:
        when = day_of(valid_from)
        if asof < when <= horizon:
            facts["announced"].append({"id": service_id, "country": c_country, "band": c_band, "name": name, "days": "%s to %s" % (d_min, d_max), "cost": cost, "date": when})
    return facts


def segments_of(connection, config, facts, by_table, changes, courier):
    """Movement per country and weight band, the alerts, and the nearby changes of each segment with an alert."""
    rules = config["rules"]
    weeks = int(rules["baseline_weeks"])
    asof, last = facts["asof"], facts["last"]
    needs = config["health"]["flag_needs"]
    first_order = day_of(connection.execute("SELECT MIN(created_at) FROM orders WHERE created_at < ?", (asof.isoformat(),)).fetchone()[0])
    history_from = first_order + datetime.timedelta(days=7 * weeks)

    for country, band in SEGMENTS:
        counts = {}
        for key, orders in connection.execute("SELECT day, orders FROM v_orders_band_daily WHERE country = ? AND band = ? AND day < ?", (country, band, asof.isoformat())):
            counts[day_of(key)] = orders
        days = [asof - datetime.timedelta(days=2), last]
        if rules["flag_days"] != 2:
            raise SystemExit("this morning check is written for the two-day rule")
        usual = [mean_of_weekday(counts, d, weeks) for d in days]
        seen = [counts.get(d, 0) for d in days]
        enough = days[0] >= history_from
        low = [seen[i] <= rules["flag_day_pct"] / 100.0 * usual[i] for i in range(2)]
        short = sum(usual) - sum(seen)
        flagged = bool(enough and all(low) and short >= rules["flag_orders_short"])
        unsure = [table for table in needs if by_table[table]["status"] in ("missing", "late")] if flagged else []
        segment = {"country": country, "band": band, "days": days, "seen": seen, "usual": usual, "flagged": flagged, "short": short, "uncertain": unsure}
        facts["segments"].append(segment)
        if flagged:
            start = days[0]
            while True:
                before = start - datetime.timedelta(days=1)
                if before >= history_from and counts.get(before, 0) <= rules["low_day_pct"] / 100.0 * mean_of_weekday(counts, before, weeks):
                    start = before
                else:
                    break
            window_from = start - datetime.timedelta(days=int(rules["change_window_days"]))
            items = []
            for change_id, changed_at, source, scope, text in changes:
                when = day_of(changed_at)
                if scope in (country, "all") and window_from <= when <= last:
                    items.append({"kind": "change", "id": change_id, "date": when, "offset": (when - start).days, "label": "%s, %s" % (source, scope), "text": text, "same_band": False})
            for service_id, c_country, c_band, name, d_min, d_max, cost, valid_from in courier:
                when = day_of(valid_from)
                if c_country == country and window_from <= when <= last:
                    items.append({"kind": "courier", "id": service_id, "date": when, "offset": (when - start).days, "label": "%s, %s" % (c_country, c_band), "service": (name, d_min, d_max, cost, c_band), "text": "", "same_band": c_band == band})
            items.sort(key=lambda item: (item["date"], item["id"]))
            facts["nearby"].append({"country": country, "band": band, "first_low": start, "items": items})


def alert_code(facts):
    """The signal of --alert-exit: 3 data missing or late (or no verdict), 2 a segment flagged, 0 all quiet."""
    if no_verdict(facts) or troubled(facts):
        return EXIT_DATA
    if any(s["flagged"] for s in facts["segments"]):
        return EXIT_FLAGGED
    return EXIT_CALM


def item_text(item, t, lang):
    """The words for one nearby item; courier rows are put together here so both languages read well."""
    if item["kind"] != "courier":
        return "%s (%s)" % (item["text"], item["label"])
    name, d_min, d_max, cost, band = item["service"]
    if lang == "de":
        return "%s, %s bis %s Tage, %s EUR (%s)" % (name, d_min, d_max, money(cost, lang), band_label(band, t))
    return "%s, %s to %s days, %s EUR (%s)" % (name, d_min, d_max, money(cost, lang), band_label(band, t))


def money(value, lang):
    """A price as the edition writes it: DE 9,20, EN 9.20; an empty or odd cell stays as it is."""
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        text = "%.2f" % value
        return text.replace(".", ",") if lang == "de" else text
    return "?" if value is None else str(value)


def days_text(days, lang):
    return days.replace(" to ", " bis ") if lang == "de" else days


def offset_text(offset, t):
    if offset == 0:
        return t["same_day"]
    return t["days_after"].format(n=offset) if offset > 0 else t["days_before"].format(n=-offset)


def health_parts(facts, lang, alarm_only=False):
    """'2 fehlen, 1 spät' (and the thin tables unless alarm_only), or an empty string."""
    t = TEXTS[lang]
    counts = health_counts(facts)
    parts = []
    if counts["missing"]:
        parts.append((t["n_missing"] if counts["missing"] == 1 else t["n_missing_more"]).format(n=counts["missing"]))
    if counts["late"]:
        parts.append(t["n_late"].format(n=counts["late"]))
    if counts["thin"] and not alarm_only:
        parts.append(t["n_thin"].format(n=counts["thin"]))
    return ", ".join(parts)


def health_line(facts, lang):
    t = TEXTS[lang]
    counts = health_counts(facts)
    parts = health_parts(facts, lang)
    key = "health_line_bad" if parts else "health_line"
    return t[key].format(fresh=counts["fresh"], total=counts["total"], parts=parts)


def summary(facts, config, lang):
    """(flagged segments, the summary lines in order): data status first, then the verdict, then the doubt."""
    t = TEXTS[lang]
    rules = config["rules"]
    flagged = [s for s in facts["segments"] if s["flagged"]]
    lines = [health_line(facts, lang)]
    reason = no_verdict(facts)
    if reason and reason["kind"] == "tables":
        flagged = []
        lines.append(counted_text(t["no_count"], len(reason["tables"])).format(tables=", ".join(reason["tables"])))
    elif reason:
        flagged = []
        lines.append(t["stale"].format(missing=reason["missing"], total=reason["total"]))
    elif flagged:
        lines.append(t["flagged"].format(segments=counted(t["segments"], len(flagged)), pct=rules["flag_day_pct"], short=rules["flag_orders_short"]))
        unsure = sorted(set(table for s in flagged for table in s["uncertain"]), key=lambda name: list(config["tables"]).index(name))
        if unsure:
            lines.append(t["uncertain_line"].format(tables=", ".join(unsure)))
    else:
        lines.append(t["calm"].format(pct=rules["flag_day_pct"]))
    return flagged, lines


def subject_of(facts, config, lang):
    t = TEXTS[lang]
    date = facts["asof"].isoformat()
    reason = no_verdict(facts)
    if reason and reason["kind"] == "tables":
        return counted_text(t["subject_no_count"], len(reason["tables"])).format(date=date, tables=", ".join(reason["tables"]))
    if reason:
        return t["subject_stale"].format(date=date)
    flagged = [s for s in facts["segments"] if s["flagged"]]
    parts = health_parts(facts, lang, alarm_only=True)
    if parts and flagged:
        unsure = t["unsure_suffix"] if any(s["uncertain"] for s in flagged) else ""
        return t["subject_health_flag"].format(date=date, parts=parts, alerts=counted(t["alerts"], len(flagged)), unsure=unsure)
    if parts:
        return t["subject_health"].format(date=date, parts=parts)
    if flagged:
        return t["subject_flag"].format(date=date, alerts=counted(t["alerts"], len(flagged)))
    return t["subject_calm"].format(date=date)


def segment_name(segment, t):
    return "%s %s" % (segment["country"], band_label(segment["band"], t))


def counted_text(forms, n):
    """The singular or the plural sentence, by count."""
    return forms[0 if n == 1 else 1]


def counted(forms, n):
    """'1 Alarm' or '2 Alarme': the first form for one, the second for more."""
    return forms[0 if n == 1 else 1].format(n=n)


def needs_text(tables, t):
    """'Kurierdaten fehlen (courier_services)': the plain words for the data an uncertain alert lacks, then the tables."""
    words = []
    for table in tables:
        word = t["data_of"].get(table, table)
        if word not in words:
            words.append(word)
    return t["needs"].format(what=(" %s " % t["and"]).join(words), tables=", ".join(tables))


def health_detail(item, t, lang):
    """The middle column of a data status line."""
    if not item["present"]:
        return t["not_in_db"]
    if item["kind"] == "reference":
        return "%d %s" % (item["rows"], t["rows"])
    if item["last"] is None:
        return t["no_rows"]
    text = "%s, %s %d" % (t["until"].format(date=item["last"].isoformat()), t["yesterday"], item["yesterday"])
    if item["usual"] is not None:
        text += ", %s %s" % (t["usual"], number(item["usual"], lang))
    return text


def health_state(item, t):
    state = t["status"][item["status"]]
    if item["status"] == "thin":
        state += " (%s%%)" % whole(item["ratio"] * 100)
    return state


def move_none(facts, t):
    """Why the movement section is empty: a table the count needs is missing, or there is no verdict today."""
    reason = no_verdict(facts)
    if reason and reason["kind"] == "fresh":
        return t["move_no_verdict"]
    return t["move_none"].format(tables=", ".join(COUNT_TABLES))


def render_text(facts, config, lang):
    t = TEXTS[lang]
    rules = config["rules"]
    _flagged, lines = summary(facts, config, lang)
    out = ["%s, %s %s (%s)" % (t["title"], t["asof"], facts["asof"].isoformat(), t["invented"]), ""] + lines + [""]
    out += ["== %s ==" % t["h_health"], t["health_note"]]
    for item in facts["health"]:
        out.append("  %-22s %-44s %s" % (t["table"][item["table"]], health_detail(item, t, lang), health_state(item, t)))
    out += ["", "== %s ==" % t["h_schema"], t["schema_note"]]
    bad = [s for s in facts["schema"] if not s["ok"]]
    out.append("  " + (t["ok"] if not bad else "; ".join("%s: %s" % (s["table"], t["columns_missing"].format(names=", ".join(s["missing"]))) for s in bad)))
    out += ["", "== %s ==" % t["h_move"], t["move_note"]]
    if not facts["segments"]:
        out.append("  " + move_none(facts, t))
    for segment in facts["segments"]:
        ratios = [segment["seen"][i] / segment["usual"][i] * 100 if segment["usual"][i] else 0 for i in range(2)]
        line = "  %s %-14s %s %3d (%s%%), %s %3d (%s%%), %s %s und %s".replace("und", "/" if lang == "de" else "and") % (
            "*" if segment["flagged"] else " ", segment_name(segment, t), t["before"], segment["seen"][0], whole(ratios[0]), t["yesterday"], segment["seen"][1], whole(ratios[1]), t["usual"], number(segment["usual"][0], lang), number(segment["usual"][1], lang)
        )
        if segment["uncertain"]:
            line += "  %s: %s" % (t["uncertain"], needs_text(segment["uncertain"], t))
        out.append(line)
    out += ["", "== %s ==" % t["h_near"], t["near_note"].format(days=rules["change_window_days"])]
    for table in ("change_log", "courier_services"):
        if table in facts["absent"]:
            out.append("  " + t["near_missing"].format(table=table))
    if not facts["nearby"]:
        out.append("  " + t["none"])
    for block in facts["nearby"]:
        out.append("  %s, %s" % (segment_name(block, t), t["low_from"].format(date=block["first_low"].isoformat())))
        for item in block["items"]:
            extra = ", %s" % t["same_band"] if item["same_band"] else ""
            out.append("    %s  %s: %s%s  %s" % (item["date"].isoformat(), t["change"] if item["kind"] == "change" else t["courier"], item_text(item, t, lang), extra, offset_text(item["offset"], t)))
    out += ["", "== %s ==" % t["h_next"], t["next_note"].format(days=rules["announce_days"])]
    if "courier_services" in facts["absent"]:
        out.append("  " + t["next_missing"])
    elif not facts["announced"]:
        out.append("  " + t["none"])
    for item in facts["announced"]:
        out.append("  %s %s: %s, %s %s, %s %s, %s EUR" % (item["country"], band_label(item["band"], t), item["name"], t["from"], item["date"].isoformat(), days_text(item["days"], lang), "Tage" if lang == "de" else "days", money(item["cost"], lang)))
    out += ["", t["last"], ""]
    return "\n".join(out)


def cell(text, style=""):
    return '<td style="padding:5px 8px;border-bottom:1px solid %s;%s">%s</td>' % (RULE, style, text)


def bar(fraction, color, tint=GROUND):
    """A bar made of two table cells: works in mail clients that ignore CSS gradients."""
    width = max(2, min(100, int(round(fraction * 100))))
    return (
        '<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr>'
        '<td width="%d%%" bgcolor="%s" style="height:10px;line-height:10px;font-size:1px">&nbsp;</td>'
        '<td width="%d%%" bgcolor="%s" style="height:10px;line-height:10px;font-size:1px">&nbsp;</td></tr></table>' % (width, color, 100 - width, tint)
    )


def slot():
    """An empty dashed slot: the drawer of a table that is not in the database."""
    return (
        '<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr>'
        '<td style="height:8px;line-height:8px;font-size:1px;border:1px dashed %s">&nbsp;</td></tr></table>' % INK
    )


def health_visual(item, t):
    """The middle of a stratum: the bar of yesterday against the usual, a dashed slot for a missing table."""
    if not item["present"] or item["status"] == "missing":
        return slot()
    if item["status"] == "late":
        return bar(0.08, INK, PAPER) if item["last"] else slot()
    if item["usual"]:
        return bar(item["yesterday"] / (item["usual"] * 1.25), INK if item["status"] == "thin" else LAYER)
    return "&nbsp;"


def render_html(facts, config, lang):
    t = TEXTS[lang]
    rules = config["rules"]
    esc = html.escape
    flagged, lines = summary(facts, config, lang)
    parts = []
    add = parts.append
    add('<!DOCTYPE html>\n<html lang="%s"><head><meta charset="utf-8"><title>%s</title></head>' % (lang, esc(subject_of(facts, config, lang))))
    add('<body style="margin:0;padding:0;background:%s;color:%s;font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.45">' % (GROUND, INK))
    add('<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" bgcolor="%s"><tr><td align="center" style="padding:16px 8px">' % GROUND)
    add('<table role="presentation" width="640" cellpadding="0" cellspacing="0" style="width:100%%;max-width:640px;background:%s;border:1px solid %s;border-collapse:collapse">' % (PAPER, INK))
    add('<tr><td style="background:%s;color:%s;padding:14px 18px"><span style="font-size:11px;letter-spacing:1px;text-transform:uppercase">%s</span><br>'
        '<span style="font-size:22px;font-weight:bold">%s, %s %s</span></td></tr>' % (INK, PAPER, esc(t["invented"]), esc(t["title"]), esc(t["asof"]), facts["asof"].isoformat()))
    certain = [s for s in flagged if not s["uncertain"]]
    if certain or no_verdict(facts):
        edge = "6px solid %s" % ACCENT
    elif troubled(facts) or flagged:
        edge = "6px dashed %s" % INK
    else:
        edge = "6px solid %s" % INK
    body = "<br>".join(esc(line) for line in lines[1:])
    add('<tr><td style="padding:14px 18px;border-left:%s"><strong>%s</strong><br>%s</td></tr>' % (edge, esc(lines[0]), body))

    def section(title, note):
        add('<tr><td style="padding:14px 18px 4px"><span style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:%s;font-weight:bold">%s</span><br>'
            '<span style="color:#3d5a63;font-size:12px">%s</span></td></tr><tr><td style="padding:0 18px 6px">' % (INK, esc(title), esc(note)))

    def end():
        add("</td></tr>")

    # The strata: one layer per table, the bar is yesterday's rows against the usual, a dashed slot when it is missing.
    section(t["h_health"], t["health_note"])
    add('<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:2px solid %s">' % INK)
    for item in facts["health"]:
        bad = item["status"] != "ok"
        weight = "font-weight:bold;" if bad else ""
        detail = health_detail(item, t, lang)
        add("<tr>" + cell(esc(t["table"][item["table"]]), "width:28%") + cell(health_visual(item, t), "width:26%")
            + cell('<span style="color:#3d5a63;font-size:12px">%s</span>' % esc(detail), "width:30%") + cell(esc(health_state(item, t)), "width:16%%;text-align:right;%scolor:%s" % (weight, INK)) + "</tr>")
    add("</table>")
    bad_schema = [s for s in facts["schema"] if not s["ok"]]
    add('<p style="margin:8px 0 0"><strong>%s:</strong> %s</p>' % (esc(t["h_schema"]), esc(t["ok"] if not bad_schema else "; ".join("%s: %s" % (s["table"], t["columns_missing"].format(names=", ".join(s["missing"]))) for s in bad_schema))))
    end()

    section(t["h_move"], t["move_note"])
    if not facts["segments"]:
        add("<p style=\"margin:4px 0\">%s</p>" % esc(move_none(facts, t)))
    add('<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:2px solid %s">' % INK)
    for segment in facts["segments"]:
        flag = segment["flagged"]
        unsure = bool(segment["uncertain"])
        row_bg = ' bgcolor="%s"' % (UNSURE if unsure else TINT) if flag else ""
        ratios = [(segment["seen"][i] / segment["usual"][i]) if segment["usual"][i] else 0 for i in range(2)]
        color = ACCENT if flag and not unsure else LAYER
        name = "<strong>%s</strong>" % esc(segment_name(segment, t))
        if unsure:
            name += '<br><span style="font-size:12px">%s: %s</span>' % (esc(t["uncertain"]), esc(needs_text(segment["uncertain"], t)))
        add("<tr%s>" % row_bg + cell(name, "width:24%%;color:%s" % (ACCENT if flag and not unsure else INK))
            + cell(esc(t["before"]) + "<br>" + bar(ratios[0] / 1.25, color), "width:25%")
            + cell(esc(t["yesterday"]) + "<br>" + bar(ratios[1] / 1.25, color), "width:25%")
            + cell("%d / %d %s<br><span style=\"color:#3d5a63;font-size:12px\">%s %s %s %s</span>" % (segment["seen"][0], segment["seen"][1], esc(t["orders_unit"]), esc(t["usual"]), number(segment["usual"][0], lang), esc(t["and"]), number(segment["usual"][1], lang)), "width:26%;text-align:right") + "</tr>")
    add("</table>")
    end()

    section(t["h_near"], t["near_note"].format(days=rules["change_window_days"]))
    for table in ("change_log", "courier_services"):
        if table in facts["absent"]:
            add('<p style="margin:4px 0;font-weight:bold">%s</p>' % esc(t["near_missing"].format(table=table)))
    if not facts["nearby"]:
        add("<p style=\"margin:4px 0\">%s</p>" % esc(t["none"]))
    unsure_names = set(segment_name(s, t) for s in flagged if s["uncertain"])
    for block in facts["nearby"]:
        tone = INK if segment_name(block, t) in unsure_names else ACCENT
        add('<p style="margin:8px 0 2px;color:%s"><strong>%s</strong>, %s</p>' % (tone, esc(segment_name(block, t)), esc(t["low_from"].format(date=block["first_low"].isoformat()))))
        add('<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:1px solid %s">' % INK)
        for item in block["items"]:
            hit = item["same_band"]
            extra = " (%s)" % t["same_band"] if hit else ""
            add("<tr>" + cell(item["date"].isoformat(), "width:16%") + cell("%s: %s%s" % (esc(t["change"] if item["kind"] == "change" else t["courier"]), esc(item_text(item, t, lang)), esc(extra)), "width:56%;" + ("font-weight:bold" if hit else ""))
                + cell(esc(offset_text(item["offset"], t)), "width:28%;text-align:right") + "</tr>")
        add("</table>")
    end()

    section(t["h_next"], t["next_note"].format(days=rules["announce_days"]))
    if "courier_services" in facts["absent"]:
        add('<p style="margin:4px 0;font-weight:bold">%s</p>' % esc(t["next_missing"]))
    elif not facts["announced"]:
        add("<p style=\"margin:4px 0\">%s</p>" % esc(t["none"]))
    for item in facts["announced"]:
        add('<p style="margin:4px 0">%s %s: %s, %s %s, %s %s, %s EUR</p>' % (esc(item["country"]), esc(band_label(item["band"], t)), esc(item["name"]), esc(t["from"]), item["date"].isoformat(), esc(days_text(item["days"], lang)), "Tage" if lang == "de" else "days", esc(money(item["cost"], lang))))
    end()
    add('<tr><td style="padding:14px 18px;border-top:2px solid %s;font-weight:bold">%s</td></tr>' % (INK, esc(t["last"])))
    add("</table></td></tr></table></body></html>\n")
    return "\n".join(parts)


def build_message(facts, config, lang, text_part, html_part, sender=FROM_ADDRESS, recipient=TO_ADDRESS):
    asof = facts["asof"]
    stamp = "%s, %02d %s %d 07:15:00 +0100" % (DAY_NAMES[asof.weekday()], asof.day, MONTH_NAMES[asof.month - 1], asof.year)
    boundary = "sivec-digest-%s" % asof.isoformat()
    lines = [
        "From: %s" % sender,
        "To: %s" % recipient,
        "Subject: %s" % subject_of(facts, config, lang),
        "Date: %s" % stamp,
        "Message-ID: <digest-%s@sivec-demo.example>" % asof.isoformat(),
        "MIME-Version: 1.0",
        "X-Data: invented",
        'Content-Type: multipart/alternative; boundary="%s"' % boundary,
        "",
        "--%s" % boundary,
        'Content-Type: text/plain; charset="utf-8"',
        "Content-Transfer-Encoding: 8bit",
        "",
        text_part.rstrip("\n"),
        "",
        "--%s" % boundary,
        'Content-Type: text/html; charset="utf-8"',
        "Content-Transfer-Encoding: 8bit",
        "",
        html_part.rstrip("\n"),
        "",
        "--%s--" % boundary,
        "",
    ]
    return "\n".join(lines)


class DigestError(Exception):
    """Something the morning check cannot use (no database, a file it cannot write); one plain sentence."""


def last_days(connection, config):
    """{daily table: its last day} for the daily tables that are in the database and have rows."""
    present = tables_in(connection)
    days = {}
    for table, expression in config["daily_tables"].items():
        if table in present:
            value = connection.execute('SELECT MAX(%s) FROM "%s"' % (expression, table)).fetchone()[0]
            if value:
                days[table] = day_of(value)
    return days


def default_asof(connection, config, notes=None):
    """The day after the last day of the daily tables that are in the database.

    `notes` (a list) gets one line on which table set the day, and one more when that table runs far ahead of the
    others: a single row with a typo year would otherwise move the as-of day by a year without a word."""
    t = TEXTS.get(config.get("lang"), TEXTS["en"])["console"]
    days = last_days(connection, config)
    if not days:
        raise DigestError(t["no_rows"])
    table = max(days, key=lambda name: (days[name], name))
    if notes is not None:
        notes.append(t["asof_default"].format(day=(days[table] + datetime.timedelta(days=1)).isoformat(), table=table))
        others = sorted(day for name, day in days.items() if name != table)
        if others:
            other = others[len(others) // 2]
            gap = (days[table] - other).days
            if gap > 7:
                notes.append(t["asof_outlier"].format(table=table, day=days[table].isoformat(), n=gap, other=other.isoformat()))
    return days[table] + datetime.timedelta(days=1)


def write_digest(db_path, outbox, asof, lang, config=None, notes=None):
    """Write the .eml and the .html for one as-of day; returns (eml path, html path, facts, text part, html part)."""
    config = config or load_config()
    t = TEXTS[lang]["console"]
    try:
        connection = sqlite3.connect(db_path)
    except sqlite3.Error as error:
        raise DigestError(t["not_db"].format(path=db_path, reason=error))
    try:
        if asof is None:
            asof = default_asof(connection, config, notes)
        facts = collect(connection, config, asof)
    except sqlite3.DatabaseError as error:
        raise DigestError(t["not_db"].format(path=db_path, reason=error))
    finally:
        connection.close()
    text_part = render_text(facts, config, lang)
    html_part = render_html(facts, config, lang)
    eml_path = os.path.join(outbox, "digest-%s.eml" % asof.isoformat())
    html_path = os.path.join(outbox, "digest-%s.html" % asof.isoformat())
    try:
        os.makedirs(outbox, exist_ok=True)
        with open(eml_path, "w", encoding="utf-8", newline="\n") as handle:
            handle.write(build_message(facts, config, lang, text_part, html_part))
        with open(html_path, "w", encoding="utf-8", newline="\n") as handle:
            handle.write(html_part)
    except OSError as error:
        raise DigestError(t["cannot_write"].format(path=outbox, reason=error.strerror or error))
    return eml_path, html_path, facts, text_part, html_part


def send(facts, config, lang, text_part, html_part, environment, err=None):
    """Send the digest. Returns 0, or 1 when it was not sent (a variable missing, a bad port, a refused connection)."""
    t = TEXTS[lang]["console"]
    err = err or sys.stderr
    missing = [name for name in SEND_VARIABLES if not environment.get(name)]
    if missing:
        print(t["send_missing"].format(names=", ".join(missing)), file=err)
        return EXIT_FAILED
    host = environment["DIGEST_SMTP_HOST"]
    try:
        port = int(environment["DIGEST_SMTP_PORT"])
    except ValueError:
        print(t["send_port"].format(value=environment["DIGEST_SMTP_PORT"]), file=err)
        return EXIT_FAILED
    user = environment["DIGEST_SMTP_USER"]
    recipient = environment["DIGEST_TO"]
    message = build_message(facts, config, lang, text_part, html_part, sender=user, recipient=recipient)
    try:
        with smtplib.SMTP(host, port, timeout=20) as server:
            server.ehlo()
            if host not in ("127.0.0.1", "localhost", "::1"):
                server.starttls(context=ssl.create_default_context())
                server.ehlo()
            server.login(user, environment["DIGEST_SMTP_PASSWORD"])
            server.sendmail(user, [recipient], message.encode("utf-8"), mail_options=["BODY=8BITMIME"])
    except (OSError, smtplib.SMTPException) as error:
        print(t["send_failed"].format(host=host, port=port, reason=error), file=err)
        return EXIT_FAILED
    return EXIT_CALM


class Parser(argparse.ArgumentParser):
    """argparse, except that a wrong option exits with 1 under --alert-exit, so 2 and 3 always mean an alarm."""

    alert = False

    def error(self, message):
        self.print_usage(sys.stderr)
        self.exit(EXIT_FAILED if self.alert else 2, "%s: error: %s\n" % (self.prog, message))


def quiet_errors():
    """A path the terminal cannot print must never turn an alert into "script failed"."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(errors="backslashreplace")
            except (ValueError, OSError):
                pass


def parse_day(text):
    """--as-of as a date: exactly YYYY-MM-DD on every Python version (3.11 would also take 20261104)."""
    if not re.match(r"^\d{4}-\d{2}-\d{2}$", text or ""):
        raise ValueError(text)
    return datetime.date.fromisoformat(text)


def main(argv=None, environment=None):
    quiet_errors()
    config = load_config()
    raw = sys.argv[1:] if argv is None else argv
    parser = Parser(description="The morning check: write the morning report into the outbox folder.", allow_abbrev=False)
    # Any spelling that starts like --alert-exit (--alert, --alert-exit=yes) is a scheduler line: its mistake is a 1, never an alarm.
    parser.alert = any(arg.startswith("--alert") for arg in raw)
    parser.add_argument("--db", default=os.path.join(KIT, "sivec.db"), help="database made by tools/build_db.py")
    parser.add_argument("--as-of", dest="asof", default=None, help="YYYY-MM-DD, default the day after the last day in the database")
    parser.add_argument("--outbox", default=os.path.join(KIT, "outbox"), help="folder for the .eml and .html")
    parser.add_argument("--lang", default=config.get("lang", "en"), choices=["de", "en"])
    parser.add_argument("--send", action="store_true", help="also send the morning report (off by default)")
    parser.add_argument("--alert-exit", dest="alert_exit", action="store_true", help="signal to the scheduler: 0 all quiet, 1 script failed, 2 alert, 3 data missing")
    args = parser.parse_args(raw)
    t = TEXTS[args.lang]["console"]
    if not os.path.isfile(args.db):
        print(t["no_db"].format(path=args.db), file=sys.stderr)
        return EXIT_FAILED
    try:
        asof = parse_day(args.asof) if args.asof else None
    except ValueError:
        print(t["bad_asof"].format(value=args.asof), file=sys.stderr)
        return EXIT_FAILED
    notes = []
    try:
        eml_path, html_path, facts, text_part, html_part = write_digest(args.db, args.outbox, asof, args.lang, config, notes)
    except DigestError as error:
        print(str(error), file=sys.stderr)
        return EXIT_FAILED
    for line in notes:
        print(line)
    print(t["wrote"].format(path=eml_path))
    print(t["wrote"].format(path=html_path))
    print(health_line(facts, args.lang))
    reason = no_verdict(facts)
    flagged = [s for s in facts["segments"] if s["flagged"]]
    if reason and reason["kind"] == "tables":
        print(t["no_verdict_tables"].format(tables=", ".join(reason["tables"])))
    elif reason:
        print(t["no_verdict_fresh"].format(missing=reason["missing"], total=reason["total"], day=facts["last"].isoformat()))
    else:
        names = ["%s%s" % (segment_name(s, TEXTS[args.lang]), t["uncertain"] if s["uncertain"] else "") for s in flagged]
        print(t["alerts"].format(n=len(flagged), names=", ".join(names) or t["none"]))
    code = alert_code(facts) if args.alert_exit else EXIT_CALM
    if args.send:
        environment = os.environ if environment is None else environment
        if send(facts, config, args.lang, text_part, html_part, environment) != EXIT_CALM:
            code = EXIT_FAILED
        else:
            print(t["sent"].format(to=environment["DIGEST_TO"]))
    else:
        print(t["not_sent"])
    if args.alert_exit:
        print(t["signal"].format(code=code))
    return code


if __name__ == "__main__":
    sys.exit(main())
