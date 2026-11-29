#!/usr/bin/env python3
"""Write the daily root cause digest for the invented shop Sivec Outdoor.

Python 3.9 or newer, standard library only. The digest reads sivec.db (python3 tools/build_db.py makes it),
looks at what moved and writes one e-mail into the outbox folder: outbox/digest-<as-of>.eml (text and HTML)
and outbox/digest-<as-of>.html. It never names a cause. Sending is off by default.

    python3 tools/daily_digest.py                      as-of is the day after the last day in the database
    python3 tools/daily_digest.py --as-of 2026-11-04   the digest as it would have been written that morning
    python3 tools/daily_digest.py --lang en            English instead of the language in tools/digest.json
    python3 tools/daily_digest.py --send               also send it (off by default, see below)

The as-of day is never the clock of your computer, so the same command always writes the same bytes.

Sections, in this order: freshness (did every daily table get rows for yesterday), volume (yesterday's rows
against the mean of the same weekday in the four weeks before), schema (are the expected columns there),
movement per country and weight band (two days in a row at 70 percent or less of their usual, and at least 8
orders short), nearby changes for each flagged segment (from change_log and courier_services, with their offset
in days), announced courier changes in the next 14 days, and one fixed last line.

--send reads only these variable names: DIGEST_SMTP_HOST, DIGEST_SMTP_PORT, DIGEST_SMTP_USER,
DIGEST_SMTP_PASSWORD, DIGEST_TO. It refuses unless all five are set. It uses STARTTLS, except for a host on
this computer (localhost), and sends from DIGEST_SMTP_USER to DIGEST_TO.
"""
import argparse
import datetime
import html
import json
import os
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

INK = "#14323c"
GROUND = "#d3e0e4"
PAPER = "#fffcf5"
ACCENT = "#9a2f14"
TINT = "#f3dcd3"
RULE = "#b4c6cb"
LAYER = "#8fa7ae"

TEXTS = {
    "de": {
        "title": "Sivec Digest",
        "invented": "Erfundene Übungsdaten",
        "asof": "Stand",
        "calm": "Alles ruhig: kein Segment liegt zwei Tage in Folge bei höchstens {pct} Prozent seines Üblichen.",
        "flagged": "{n} Segment(e) mit Abweichung: zwei Tage in Folge höchstens {pct} Prozent des Üblichen, zusammen mindestens {short} Bestellungen zu wenig.",
        "sources": "Quellen: {ok} von {total} Prüfungen in Ordnung.",
        "subject_calm": "Sivec Digest {date}: alles ruhig",
        "stale": "Keine frischen Daten: {missing} von {total} Tagestabellen haben für gestern keine Zeilen. Heute kein Urteil; exportiere zuerst frische Dateien.",
        "subject_stale": "Sivec Digest {date}: keine frischen Daten",
        "subject_flag": "Sivec Digest {date}: {n} Segment(e) auffällig",
        "h_fresh": "Frische",
        "h_volume": "Menge",
        "h_schema": "Schema",
        "h_move": "Bewegung",
        "h_near": "In der Nähe",
        "h_next": "Angekündigt",
        "fresh_note": "Hat jede Tagestabelle Zeilen für gestern?",
        "volume_note": "Zeilen gestern gegen das Mittel desselben Wochentags der vier Wochen davor.",
        "schema_note": "Sind die erwarteten Spalten da?",
        "move_note": "Bestellungen gestern und vorgestern, je Land und Gewichtsklasse, gegen das Übliche.",
        "near_note": "Änderungen für dasselbe Land oder alle Länder, bis {days} Tage vor dem ersten tiefen Tag. Das ist eine Liste, kein Urteil.",
        "next_note": "Kurierdienste, die in den nächsten {days} Tagen gelten.",
        "none": "keine",
        "ok": "in Ordnung",
        "missing": "fehlt",
        "off": "Abweichung",
        "small": "zu wenig Zeilen für einen Vergleich",
        "rows": "Zeilen",
        "columns_missing": "Spalten fehlen: {names}",
        "yesterday": "gestern",
        "before": "vorgestern",
        "usual": "üblich",
        "low_from": "erster tiefer Tag {date}",
        "same_day": "am selben Tag",
        "days_after": "{n} Tag(e) danach",
        "days_before": "{n} Tag(e) davor",
        "same_band": "gleiche Gewichtsklasse",
        "band_over": "über 2 kg",
        "band_up": "bis 2 kg",
        "change": "Änderung",
        "courier": "Kurier",
        "from": "ab",
        "last": "Schreib eine Vorhersage auf, bevor du abfragst.",
        "table": {"orders": "Shop: Bestellungen", "web_funnel_daily": "Web: Trichter", "meta_ads_daily": "Werbung: Meta", "google_ads_daily": "Werbung: Google", "payments_hourly": "Zahlungen", "stock_daily": "Lager"},
    },
    "en": {
        "title": "Sivec Digest",
        "invented": "Invented practice data",
        "asof": "as of",
        "calm": "All quiet: no segment sits at or below {pct} percent of its usual for two days in a row.",
        "flagged": "{n} segment(s) moved: two days in a row at {pct} percent or less of the usual, together at least {short} orders short.",
        "sources": "Sources: {ok} of {total} checks in order.",
        "subject_calm": "Sivec Digest {date}: all quiet",
        "stale": "No fresh data: {missing} of {total} daily tables have no rows for yesterday. No verdict today; export fresh files first.",
        "subject_stale": "Sivec Digest {date}: no fresh data",
        "subject_flag": "Sivec Digest {date}: {n} segment(s) flagged",
        "h_fresh": "Freshness",
        "h_volume": "Volume",
        "h_schema": "Schema",
        "h_move": "Movement",
        "h_near": "Nearby",
        "h_next": "Announced",
        "fresh_note": "Does every daily table have rows for yesterday?",
        "volume_note": "Rows yesterday against the mean of the same weekday in the four weeks before.",
        "schema_note": "Are the expected columns there?",
        "move_note": "Orders yesterday and the day before, per country and weight band, against the usual.",
        "near_note": "Changes for the same country or all countries, up to {days} days before the first low day. A list, not a verdict.",
        "next_note": "Courier services that start in the next {days} days.",
        "none": "none",
        "ok": "in order",
        "missing": "missing",
        "off": "off",
        "small": "too few rows to compare",
        "rows": "rows",
        "columns_missing": "columns missing: {names}",
        "yesterday": "yesterday",
        "before": "day before",
        "usual": "usual",
        "low_from": "first low day {date}",
        "same_day": "same day",
        "days_after": "{n} day(s) after",
        "days_before": "{n} day(s) before",
        "same_band": "same weight band",
        "band_over": "over 2 kg",
        "band_up": "up to 2 kg",
        "change": "change",
        "courier": "courier",
        "from": "from",
        "last": "Write a prediction down before you query.",
        "table": {"orders": "Shop: orders", "web_funnel_daily": "Web: funnel", "meta_ads_daily": "Ads: Meta", "google_ads_daily": "Ads: Google", "payments_hourly": "Payments", "stock_daily": "Stock"},
    },
}


def day_of(text):
    return datetime.date.fromisoformat(text[:10])


def stale_of(facts):
    """(missing, total) when yesterday's data is not there: no orders, or most daily tables without rows; else None."""
    missing = [f["table"] for f in facts["freshness"] if not f["ok"]]
    total = len(facts["freshness"])
    if "orders" in missing or 2 * len(missing) > total:
        return len(missing), total
    return None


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


def collect(connection, config, asof):
    """Everything the digest says, as plain data. Only rows before the as-of day are used."""
    rules = config["rules"]
    weeks = int(rules["baseline_weeks"])
    last = asof - datetime.timedelta(days=1)
    facts = {"asof": asof, "last": last, "freshness": [], "volume": [], "schema": [], "segments": [], "nearby": [], "announced": []}

    first_order = day_of(connection.execute("SELECT MIN(created_at) FROM orders").fetchone()[0])
    history_from = first_order + datetime.timedelta(days=7 * weeks)

    for table, expression in config["daily_tables"].items():
        counts = {}
        for key, rows in connection.execute('SELECT %s AS d, COUNT(*) FROM "%s" WHERE %s < ? GROUP BY d' % (expression, table, expression), (asof.isoformat(),)):
            counts[day_of(key)] = rows
        yesterday = counts.get(last, 0)
        facts["freshness"].append({"table": table, "rows": yesterday, "ok": yesterday > 0})
        usual = mean_of_weekday(counts, last, weeks)
        if last - datetime.timedelta(days=7 * weeks) < first_order or usual < rules["volume_min_rows"]:
            status = "small"
            ratio = None
        else:
            ratio = yesterday / usual
            status = "ok" if abs(ratio - 1.0) <= rules["volume_pct"] / 100.0 else "off"
        facts["volume"].append({"table": table, "rows": yesterday, "usual": usual, "ratio": ratio, "status": status})
    for table, columns in config["tables"].items():
        have = [row[1] for row in connection.execute('PRAGMA table_info("%s")' % table)]
        missing = [name for name, _ in columns if name not in have]
        facts["schema"].append({"table": table, "missing": missing, "ok": not missing})

    changes = connection.execute("SELECT change_id, changed_at, source, scope, text FROM change_log ORDER BY changed_at, change_id").fetchall()
    courier = connection.execute(
        "SELECT service_id, country, weight_band, service_name, days_min, days_max, cost_eur, valid_from FROM courier_services ORDER BY valid_from, service_id"
    ).fetchall()

    for country, band in SEGMENTS:
        counts = {}
        for key, orders in connection.execute("SELECT day, orders FROM v_orders_band_daily WHERE country = ? AND band = ?", (country, band)):
            counts[day_of(key)] = orders
        days = [asof - datetime.timedelta(days=2), last]
        if rules["flag_days"] != 2:
            raise SystemExit("this digest is written for the two-day rule")
        usual = [mean_of_weekday(counts, d, weeks) for d in days]
        seen = [counts.get(d, 0) for d in days]
        enough = days[0] >= history_from
        low = [seen[i] <= rules["flag_day_pct"] / 100.0 * usual[i] for i in range(2)]
        short = sum(usual) - sum(seen)
        flagged = bool(enough and all(low) and short >= rules["flag_orders_short"])
        segment = {"country": country, "band": band, "days": days, "seen": seen, "usual": usual, "flagged": flagged, "short": short}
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

    horizon = asof + datetime.timedelta(days=int(rules["announce_days"]))
    for service_id, c_country, c_band, name, d_min, d_max, cost, valid_from in courier:
        when = day_of(valid_from)
        if asof < when <= horizon:
            facts["announced"].append({"id": service_id, "country": c_country, "band": c_band, "name": name, "days": "%s to %s" % (d_min, d_max), "cost": "%.2f" % cost, "date": when})
    return facts


def item_text(item, t, lang):
    """The words for one nearby item; courier rows are put together here so both languages read well."""
    if item["kind"] != "courier":
        return "%s (%s)" % (item["text"], item["label"])
    name, d_min, d_max, cost, band = item["service"]
    if lang == "de":
        return "%s, %s bis %s Tage, %s EUR (%s)" % (name, d_min, d_max, ("%.2f" % cost).replace(".", ","), band_label(band, t))
    return "%s, %s to %s days, %.2f EUR (%s)" % (name, d_min, d_max, cost, band_label(band, t))


def days_text(days, lang):
    return days.replace(" to ", " bis ") if lang == "de" else days


def offset_text(offset, t):
    if offset == 0:
        return t["same_day"]
    return t["days_after"].format(n=offset) if offset > 0 else t["days_before"].format(n=-offset)


def summary(facts, config, lang):
    t = TEXTS[lang]
    rules = config["rules"]
    flagged = [s for s in facts["segments"] if s["flagged"]]
    checks = len(facts["freshness"]) + len(facts["schema"]) + len([v for v in facts["volume"] if v["status"] != "small"])
    good = (
        len([f for f in facts["freshness"] if f["ok"]])
        + len([s for s in facts["schema"] if s["ok"]])
        + len([v for v in facts["volume"] if v["status"] == "ok"])
    )
    stale = stale_of(facts)
    if stale:
        flagged = []
        line1 = t["stale"].format(missing=stale[0], total=stale[1])
    elif flagged:
        short = sum(s["short"] for s in flagged)
        line1 = t["flagged"].format(n=len(flagged), pct=rules["flag_day_pct"], short=rules["flag_orders_short"])
        del short
    else:
        line1 = t["calm"].format(pct=rules["flag_day_pct"])
    line2 = t["sources"].format(ok=good, total=checks)
    return flagged, line1, line2


def subject_of(facts, config, lang):
    t = TEXTS[lang]
    flagged = [s for s in facts["segments"] if s["flagged"]]
    key = "subject_stale" if stale_of(facts) else "subject_flag" if flagged else "subject_calm"
    return t[key].format(date=facts["asof"].isoformat(), n=len(flagged))


def segment_name(segment, t):
    return "%s %s" % (segment["country"], band_label(segment["band"], t))


def render_text(facts, config, lang):
    t = TEXTS[lang]
    rules = config["rules"]
    flagged, line1, line2 = summary(facts, config, lang)
    out = ["%s, %s %s (%s)" % (t["title"], t["asof"], facts["asof"].isoformat(), t["invented"]), "", line1, line2, ""]
    out += ["== %s ==" % t["h_fresh"], t["fresh_note"]]
    for item in facts["freshness"]:
        out.append("  %-22s %5d %s  %s" % (t["table"][item["table"]], item["rows"], t["rows"], t["ok"] if item["ok"] else t["missing"]))
    out += ["", "== %s ==" % t["h_volume"], t["volume_note"]]
    for item in facts["volume"]:
        if item["status"] == "small":
            state = t["small"]
        else:
            state = "%s%%  %s" % (whole(item["ratio"] * 100), t["ok"] if item["status"] == "ok" else t["off"])
        out.append("  %-22s %5d %s, %s %s  %s" % (t["table"][item["table"]], item["rows"], t["rows"], t["usual"], number(item["usual"], lang), state))
    out += ["", "== %s ==" % t["h_schema"], t["schema_note"]]
    bad = [s for s in facts["schema"] if not s["ok"]]
    out.append("  " + (t["ok"] if not bad else "; ".join("%s: %s" % (s["table"], t["columns_missing"].format(names=", ".join(s["missing"]))) for s in bad)))
    out += ["", "== %s ==" % t["h_move"], t["move_note"]]
    for segment in facts["segments"]:
        ratios = [segment["seen"][i] / segment["usual"][i] * 100 if segment["usual"][i] else 0 for i in range(2)]
        out.append(
            "  %s %-14s %s %3d (%s%%), %s %3d (%s%%), %s %s und %s".replace("und", "/" if lang == "de" else "and")
            % ("*" if segment["flagged"] else " ", segment_name(segment, t), t["before"], segment["seen"][0], whole(ratios[0]), t["yesterday"], segment["seen"][1], whole(ratios[1]), t["usual"], number(segment["usual"][0], lang), number(segment["usual"][1], lang))
        )
    out += ["", "== %s ==" % t["h_near"], t["near_note"].format(days=rules["change_window_days"])]
    if not facts["nearby"]:
        out.append("  " + t["none"])
    for block in facts["nearby"]:
        out.append("  %s, %s" % (segment_name(block, t), t["low_from"].format(date=block["first_low"].isoformat())))
        for item in block["items"]:
            extra = ", %s" % t["same_band"] if item["same_band"] else ""
            out.append("    %s  %s: %s%s  %s" % (item["date"].isoformat(), t["change"] if item["kind"] == "change" else t["courier"], item_text(item, t, lang), extra, offset_text(item["offset"], t)))
    out += ["", "== %s ==" % t["h_next"], t["next_note"].format(days=rules["announce_days"])]
    if not facts["announced"]:
        out.append("  " + t["none"])
    for item in facts["announced"]:
        out.append("  %s %s: %s, %s %s, %s %s, %s EUR" % (item["country"], band_label(item["band"], t), item["name"], t["from"], item["date"].isoformat(), days_text(item["days"], lang), "Tage" if lang == "de" else "days", item["cost"]))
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


def render_html(facts, config, lang):
    t = TEXTS[lang]
    rules = config["rules"]
    esc = html.escape
    flagged, line1, line2 = summary(facts, config, lang)
    parts = []
    add = parts.append
    add('<!DOCTYPE html>\n<html lang="%s"><head><meta charset="utf-8"><title>%s</title></head>' % (lang, esc(subject_of(facts, config, lang))))
    add('<body style="margin:0;padding:0;background:%s;color:%s;font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.45">' % (GROUND, INK))
    add('<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" bgcolor="%s"><tr><td align="center" style="padding:16px 8px">' % GROUND)
    add('<table role="presentation" width="640" cellpadding="0" cellspacing="0" style="width:100%%;max-width:640px;background:%s;border:1px solid %s;border-collapse:collapse">' % (PAPER, INK))
    add('<tr><td style="background:%s;color:%s;padding:14px 18px"><span style="font-size:11px;letter-spacing:1px;text-transform:uppercase">%s</span><br>'
        '<span style="font-size:22px;font-weight:bold">%s, %s %s</span></td></tr>' % (INK, PAPER, esc(t["invented"]), esc(t["title"]), esc(t["asof"]), facts["asof"].isoformat()))
    accent_line = ' style="padding:14px 18px;border-left:6px solid %s"' % ACCENT if flagged or stale_of(facts) else ' style="padding:14px 18px;border-left:6px solid %s"' % INK
    add("<tr><td%s><strong>%s</strong><br>%s</td></tr>" % (accent_line, esc(line1), esc(line2)))

    def section(title, note):
        add('<tr><td style="padding:14px 18px 4px"><span style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:%s;font-weight:bold">%s</span><br>'
            '<span style="color:#3d5a63;font-size:12px">%s</span></td></tr><tr><td style="padding:0 18px 6px">' % (INK, esc(title), esc(note)))

    def end():
        add("</td></tr>")

    # The strata: one layer per daily table, the bar is yesterday's rows against the usual.
    section(t["h_fresh"] + " / " + t["h_volume"], t["fresh_note"] + " " + t["volume_note"])
    add('<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:2px solid %s">' % INK)
    for fresh, vol in zip(facts["freshness"], facts["volume"]):
        off = vol["status"] == "off" or not fresh["ok"]
        color = ACCENT if off else LAYER
        fraction = (vol["rows"] / (vol["usual"] * 1.25)) if vol["usual"] else 0
        state = t["small"] if vol["status"] == "small" else ("%s%%" % whole(vol["ratio"] * 100))
        add("<tr>" + cell(esc(t["table"][fresh["table"]]), "width:34%") + cell(bar(fraction, color), "width:36%") + cell("%d %s" % (vol["rows"], esc(t["rows"])), "width:14%;text-align:right") + cell(esc(state), "width:16%%;text-align:right;color:%s" % (ACCENT if off else INK)) + "</tr>")
    add("</table>")
    bad = [s for s in facts["schema"] if not s["ok"]]
    add('<p style="margin:8px 0 0"><strong>%s:</strong> %s</p>' % (esc(t["h_schema"]), esc(t["ok"] if not bad else "; ".join("%s: %s" % (s["table"], t["columns_missing"].format(names=", ".join(s["missing"]))) for s in bad))))
    end()

    section(t["h_move"], t["move_note"])
    add('<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:2px solid %s">' % INK)
    for segment in facts["segments"]:
        flag = segment["flagged"]
        row_bg = ' bgcolor="%s"' % TINT if flag else ""
        ratios = [(segment["seen"][i] / segment["usual"][i]) if segment["usual"][i] else 0 for i in range(2)]
        color = ACCENT if flag else LAYER
        add("<tr%s>" % row_bg + cell("<strong>%s</strong>" % esc(segment_name(segment, t)), "width:24%%;color:%s" % (ACCENT if flag else INK))
            + cell(esc(t["before"]) + "<br>" + bar(ratios[0] / 1.25, color), "width:25%")
            + cell(esc(t["yesterday"]) + "<br>" + bar(ratios[1] / 1.25, color), "width:25%")
            + cell("%d / %d<br><span style=\"color:#3d5a63;font-size:12px\">%s %s, %s</span>" % (segment["seen"][1], segment["seen"][0], esc(t["usual"]), number(segment["usual"][1], lang), number(segment["usual"][0], lang)), "width:26%;text-align:right") + "</tr>")
    add("</table>")
    end()

    section(t["h_near"], t["near_note"].format(days=rules["change_window_days"]))
    if not facts["nearby"]:
        add("<p style=\"margin:4px 0\">%s</p>" % esc(t["none"]))
    for block in facts["nearby"]:
        add('<p style="margin:8px 0 2px;color:%s"><strong>%s</strong>, %s</p>' % (ACCENT, esc(segment_name(block, t)), esc(t["low_from"].format(date=block["first_low"].isoformat()))))
        add('<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:1px solid %s">' % INK)
        for item in block["items"]:
            hit = item["same_band"]
            extra = " (%s)" % t["same_band"] if hit else ""
            add("<tr>" + cell(item["date"].isoformat(), "width:16%") + cell("%s: %s%s" % (esc(t["change"] if item["kind"] == "change" else t["courier"]), esc(item_text(item, t, lang)), esc(extra)), "width:56%;" + ("font-weight:bold" if hit else ""))
                + cell(esc(offset_text(item["offset"], t)), "width:28%;text-align:right") + "</tr>")
        add("</table>")
    end()

    section(t["h_next"], t["next_note"].format(days=rules["announce_days"]))
    if not facts["announced"]:
        add("<p style=\"margin:4px 0\">%s</p>" % esc(t["none"]))
    for item in facts["announced"]:
        add('<p style="margin:4px 0">%s %s: %s, %s %s, %s %s, %s EUR</p>' % (esc(item["country"]), esc(band_label(item["band"], t)), esc(item["name"]), esc(t["from"]), item["date"].isoformat(), esc(days_text(item["days"], lang)), "Tage" if lang == "de" else "days", esc(item["cost"])))
    end()
    add('<tr><td style="padding:14px 18px;border-top:2px solid %s;font-weight:bold">%s</td></tr>' % (INK, esc(t["last"])))
    add("</table></td></tr></table></body></html>\n")
    return "\n".join(parts)


def build_message(facts, config, lang, text_part, html_part, sender=FROM_ADDRESS, recipient=TO_ADDRESS):
    asof = facts["asof"]
    stamp = "%s, %02d %s %d 07:00:00 +0100" % (DAY_NAMES[asof.weekday()], asof.day, MONTH_NAMES[asof.month - 1], asof.year)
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


def write_digest(db_path, outbox, asof, lang, config=None):
    """Write the .eml and the .html for one as-of day; returns (eml path, html path, facts)."""
    config = config or load_config()
    connection = sqlite3.connect(db_path)
    try:
        if asof is None:
            asof = day_of(connection.execute("SELECT MAX(date) FROM web_funnel_daily").fetchone()[0]) + datetime.timedelta(days=1)
        facts = collect(connection, config, asof)
    finally:
        connection.close()
    text_part = render_text(facts, config, lang)
    html_part = render_html(facts, config, lang)
    os.makedirs(outbox, exist_ok=True)
    eml_path = os.path.join(outbox, "digest-%s.eml" % asof.isoformat())
    html_path = os.path.join(outbox, "digest-%s.html" % asof.isoformat())
    with open(eml_path, "w", encoding="utf-8", newline="\n") as handle:
        handle.write(build_message(facts, config, lang, text_part, html_part))
    with open(html_path, "w", encoding="utf-8", newline="\n") as handle:
        handle.write(html_part)
    return eml_path, html_path, facts, text_part, html_part


def send(facts, config, lang, text_part, html_part, environment):
    """Send the digest. Returns 0, or 2 when a variable is missing."""
    missing = [name for name in SEND_VARIABLES if not environment.get(name)]
    if missing:
        print("not sent: set %s (variable names only, never put the values into a file)" % ", ".join(missing), file=sys.stderr)
        return 2
    host = environment["DIGEST_SMTP_HOST"]
    port = int(environment["DIGEST_SMTP_PORT"])
    user = environment["DIGEST_SMTP_USER"]
    recipient = environment["DIGEST_TO"]
    message = build_message(facts, config, lang, text_part, html_part, sender=user, recipient=recipient)
    with smtplib.SMTP(host, port, timeout=20) as server:
        server.ehlo()
        if host not in ("127.0.0.1", "localhost", "::1"):
            server.starttls(context=ssl.create_default_context())
            server.ehlo()
        server.login(user, environment["DIGEST_SMTP_PASSWORD"])
        server.sendmail(user, [recipient], message.encode("utf-8"), mail_options=["BODY=8BITMIME"])
    print("sent to %s" % recipient)
    return 0


def main(argv=None, environment=None):
    config = load_config()
    parser = argparse.ArgumentParser(description="Write the daily root cause digest into the outbox folder.")
    parser.add_argument("--db", default=os.path.join(KIT, "sivec.db"), help="database made by tools/build_db.py")
    parser.add_argument("--as-of", dest="asof", default=None, help="YYYY-MM-DD, default the day after the last day in the database")
    parser.add_argument("--outbox", default=os.path.join(KIT, "outbox"), help="folder for the .eml and .html")
    parser.add_argument("--lang", default=config.get("lang", "en"), choices=["de", "en"])
    parser.add_argument("--send", action="store_true", help="also send the digest (off by default)")
    args = parser.parse_args(argv)
    if not os.path.exists(args.db):
        print("no database at %s: run python3 tools/build_db.py first" % args.db, file=sys.stderr)
        return 1
    try:
        asof = day_of(args.asof) if args.asof else None
    except ValueError:
        print("--as-of %s is not a day: use YYYY-MM-DD" % args.asof, file=sys.stderr)
        return 2
    eml_path, html_path, facts, text_part, html_part = write_digest(args.db, args.outbox, asof, args.lang, config)
    print("wrote %s" % eml_path)
    print("wrote %s" % html_path)
    flagged = [s for s in facts["segments"] if s["flagged"]]
    stale = stale_of(facts)
    if stale:
        print("no fresh data: %d of %d daily tables have no rows for %s; no segment judged" % (stale[0], stale[1], facts["last"].isoformat()))
        flagged = None
    if flagged is not None:
        print("%d segment(s) flagged: %s" % (len(flagged), ", ".join(segment_name(s, TEXTS["en"]) for s in flagged) or "none"))
    if args.send:
        return send(facts, config, args.lang, text_part, html_part, os.environ if environment is None else environment)
    print("not sent (sending is off by default; add --send after setting the variables in SCHEDULING.md)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
