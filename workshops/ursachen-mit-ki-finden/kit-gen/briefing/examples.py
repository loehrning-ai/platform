"""Write one example morning briefing of the kit (examples/briefing-<day>.md), every number counted from the database.

    python3 -I examples.py <tools folder holding daily_digest.py and digest.json> <database> <YYYY-MM-DD>

It follows the "Morning briefing" section of project-instructions.md: data status first, then the alert, then known
causes, the changes of the last days and the courier services about to start, and the offer to dig in. Internal to
the repository: the kit ships the finished examples, not this file.
"""
import datetime
import sqlite3
import sys

MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
LONG = {
    "en": ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    "de": ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
}
TEXTS = {
    "en": {
        "label": "Example: what a morning briefing can look like. Numbers counted from the practice data; Claude's wording differs.",
        "title": "# Morning briefing as of {day}",
        "health_ok": "Data status: all {total} tables there and current.",
        "health_bad": "Data status: {fresh} of {total} tables current. {parts}.",
        "missing": "Missing: {names}",
        "late": "Late: {names}",
        "thin": "Few rows: {names}",
        "calm": "All quiet: no country and weight band at {pct} % of usual or less on both of the last two days.",
        "alert": "Alert: {segment}, {first} orders on {first_day} and {second} on {second_day}, usual about {first_usual} and {second_usual}.",
        "uncertain": "The alert is uncertain: {names} missing.",
        "known": "Known causes: none saved yet.",
        "nearby": "Changed in the last {days} days (this country or all):",
        "no_nearby": "Changed in the last {days} days (this country or all): nothing listed.",
        "change": "- {day}, change log: {text} ({source}, {scope})",
        "courier": "- {day}, courier service {segment}: {name}, {low} to {high} days, {cost} EUR",
        "next": "Starts in the next {days} days: {day}, courier service {segment}: {name}, {low} to {high} days, {cost} EUR.",
        "no_next": "Starts in the next {days} days: nothing listed.",
        "next_missing": "Courier services about to start: cannot show, courier_services is missing.",
        "close": "A list, not a cause. Want me to dig in?",
        "over_2kg": "over 2 kg",
        "up_to_2kg": "up to 2 kg",
        "and": " and ",
    },
    "de": {
        "label": "Beispiel: So kann ein Morgenbriefing aussehen. Die Zahlen sind aus den Übungsdaten gezählt; Claude formuliert anders.",
        "title": "# Morgenbriefing, Stand {day}",
        "health_ok": "Datenstand: alle {total} Tabellen da und aktuell.",
        "health_bad": "Datenstand: {fresh} von {total} Tabellen aktuell. {parts}.",
        "missing": "Es fehlen: {names}",
        "late": "Zu spät: {names}",
        "thin": "Wenig Zeilen: {names}",
        "calm": "Alles ruhig: kein Land und keine Gewichtsklasse an beiden letzten Tagen bei höchstens {pct} % des Üblichen.",
        "alert": "Alarm: {segment}, {first} Bestellungen am {first_day} und {second} am {second_day}, üblich etwa {first_usual} und {second_usual}.",
        "uncertain": "Der Alarm ist unsicher: {names} fehlt.",
        "known": "Bekannte Ursachen: noch keine gespeichert.",
        "nearby": "Geändert in den letzten {days} Tagen (dieses Land oder alle):",
        "no_nearby": "Geändert in den letzten {days} Tagen (dieses Land oder alle): nichts eingetragen.",
        "change": "- {day}, Änderungsliste: {text} ({source}, {scope})",
        "courier": "- {day}, Kurier-Tarif {segment}: {name}, {low} bis {high} Tage, {cost} EUR",
        "next": "Startet in den nächsten {days} Tagen: {day}, Kurier-Tarif {segment}: {name}, {low} bis {high} Tage, {cost} EUR.",
        "no_next": "Startet in den nächsten {days} Tagen: nichts eingetragen.",
        "next_missing": "Kurier-Tarife, die bald starten: nicht zu sehen, courier_services fehlt.",
        "close": "Das ist eine Liste, keine Ursache. Soll ich dem nachgehen?",
        "over_2kg": "über 2 kg",
        "up_to_2kg": "bis 2 kg",
        "and": " und ",
    },
}


def short(day, lang):
    return "%d.%d." % (day.day, day.month) if lang == "de" else "%d %s" % (day.day, MONTHS[day.month - 1])


def long(day, lang):
    return ("%d. %s %d" if lang == "de" else "%d %s %d") % (day.day, LONG[lang][day.month - 1], day.year)


def money(value, lang):
    text = "%.2f" % float(value)
    return text.replace(".", ",") if lang == "de" else text


def lines_of(digest, connection, config, asof):
    lang = config["lang"]
    t = TEXTS[lang]
    rules = config["rules"]
    facts = digest.collect(connection, config, asof)
    if digest.no_verdict(facts):
        raise SystemExit("examples.py: no example is written for a morning without a verdict")
    total = len(facts["health"])
    by_status = dict((status, [item["table"] for item in facts["health"] if item["status"] == status]) for status in ("missing", "late", "thin"))
    bad = [t[status].format(names=", ".join(names)) for status, names in by_status.items() if names]
    fresh = total - len(by_status["missing"]) - len(by_status["late"])
    out = [t["health_bad"].format(fresh=fresh, total=total, parts=". ".join(bad)) if bad else t["health_ok"].format(total=total)]
    flagged = [segment for segment in facts["segments"] if segment["flagged"]]
    if not flagged:
        return out + [t["calm"].format(pct=rules["flag_day_pct"])]
    for segment in flagged:
        out.append(t["alert"].format(
            segment="%s %s" % (segment["country"], t[segment["band"]]), first=segment["seen"][0], second=segment["seen"][1],
            first_day=short(segment["days"][0], lang), second_day=short(segment["days"][1], lang),
            first_usual="%.0f" % segment["usual"][0], second_usual="%.0f" % segment["usual"][1]))
    absent = sorted(set(table for segment in flagged for table in segment["uncertain"]))
    if absent:
        out.append(t["uncertain"].format(names=t["and"].join(absent)))
    out.append(t["known"])
    countries = set(segment["country"] for segment in flagged)
    window_from = asof - datetime.timedelta(days=int(rules["change_window_days"]))
    horizon = asof + datetime.timedelta(days=int(rules["announce_days"]))
    nearby, coming = [], []
    if "change_log" not in facts["absent"]:
        for when, source, scope, text in connection.execute("SELECT changed_at, source, scope, text FROM change_log ORDER BY changed_at, change_id"):
            day = digest.day_of(when)
            if window_from <= day < asof and (scope == "all" or scope in countries):
                nearby.append((day, t["change"].format(day=short(day, lang), text=text, source=source, scope=scope)))
    if "courier_services" not in facts["absent"]:
        rows = connection.execute("SELECT country, weight_band, service_name, days_min, days_max, cost_eur, valid_from FROM courier_services ORDER BY valid_from, service_id")
        for country, band, name, low, high, cost, valid_from in rows:
            day = digest.day_of(valid_from)
            values = dict(day=short(day, lang), segment="%s %s" % (country, t[band]), name=name, low=low, high=high, cost=money(cost, lang))
            if window_from <= day < asof and country in countries:
                nearby.append((day, t["courier"].format(**values)))
            if asof < day <= horizon:
                coming.append(t["next"].format(days=rules["announce_days"], **values))
    if nearby:
        out.append(t["nearby"].format(days=rules["change_window_days"]))
        out += [line for _day, line in sorted(nearby, key=lambda pair: pair[0])]
    else:
        out.append(t["no_nearby"].format(days=rules["change_window_days"]))
    if "courier_services" in facts["absent"]:
        out.append(t["next_missing"])
    else:
        out += coming if coming else [t["no_next"].format(days=rules["announce_days"])]
    out.append(t["close"])
    return out


def main(argv):
    tools, database, day = argv
    sys.path.insert(0, tools)
    import daily_digest as digest

    config = digest.load_config()
    asof = datetime.date.fromisoformat(day)
    connection = sqlite3.connect(database)
    try:
        lines = lines_of(digest, connection, config, asof)
    finally:
        connection.close()
    limit = int(config["rules"]["briefing_max_lines"])
    if len(lines) > limit:
        raise SystemExit("examples.py: %d lines, a briefing holds at most %d" % (len(lines), limit))
    t = TEXTS[config["lang"]]
    body = [t["label"], "", t["title"].format(day=long(asof, config["lang"])), ""] + lines
    sys.stdout.buffer.write(("\n".join(body) + "\n").encode("utf-8"))


if __name__ == "__main__":
    main(sys.argv[1:])
