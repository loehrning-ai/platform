# Antworten

Schreibe zuerst deine eigene Antwort, dann vergleiche. Jede Antwort nennt die Zeile aus `answers/expected.json`, in der ihre Zahl steht. Die erfundene Firma ist Birkenhof Software; das eingepflanzte Objekt ist die Freigabe des Auftragsboards mit dem Commit {{planted.commit}}.

## Schritt 1: die Karte der vier Dienste
| Dienst | Ziel | Region | Auslöser | Zeile |
|---|---|---|---|---|
| buchungsseite | {{zielkarte.buchungsseite.ziel|word}} | {{zielkarte.buchungsseite.region|word}} | {{zielkarte.buchungsseite.trigger|word}} | {{line:zielkarte.buchungsseite.ziel}} |
| kundendaten | {{zielkarte.kundendaten.ziel|word}} | {{zielkarte.kundendaten.region|word}} | {{zielkarte.kundendaten.trigger|word}} | {{line:zielkarte.kundendaten.ziel}} |
| auftragsboard | {{zielkarte.auftragsboard.ziel|word}} | {{zielkarte.auftragsboard.region|word}} | {{zielkarte.auftragsboard.trigger|word}} | {{line:zielkarte.auftragsboard.ziel}} |
| erinnerungen | {{zielkarte.erinnerungen.ziel|word}} | {{zielkarte.erinnerungen.region|word}} | {{zielkarte.erinnerungen.trigger|word}} | {{line:zielkarte.erinnerungen.ziel}} |

- Die Buchungsseite ist öffentlich und hält keine Daten: Eine Webplattform reicht.
- Die Kundendaten sind der einzige Dienst, der Daten hält: verwaltetes Postgres. Jede Migration wendet eine Person an.
- Das Auftragsboard hat einen Login und hält selbst nichts: ein Container-Dienst.
- Die Erinnerungen laufen alle {{rules.job_beat_min}} Minuten, ohne dass jemand sie aufruft: ein Container-Job mit Zeitplan.
- Die Region ist ein EU-Ort mit Namen, zum Beispiel Frankfurt oder Paris. Nie "default", nie nur "Europa".
- Jede Freigabe liefert den genauen Commit aus, nie "main", und wird erst freigegeben, nachdem die Prüfung bestanden ist.
- Die Erinnerungen haben `stateful=yes`, aber nur weil sie ihren eigenen Zeitplan behalten: Sie halten keine Daten, die bleiben müssen, also sind sie ein Job und keine Datenbank. Der Ausschluss stimmt dazu: Jedes der vier Ziele kommt genau einmal vor.

## Schritt 2: wer darf was
- Claude allein ({{actions.allein_count}}): {{actions.allein}}. Sie lesen, entwerfen oder bauen etwas Neues.
- Erst eine Person fragen ({{actions.fragen_count}}): {{actions.fragen}}. Sie ändern Laufendes, löschen Daten oder ändern Zugriff. Zeilen {{line:actions.allein}} und {{line:actions.fragen}}.
- Zwei der sieben haben eine Bedingung. A01 (Logs lesen) ist nur allein, wenn vorher Namen und Adressen entfernt sind: Echte Logs können personenbezogene Daten enthalten. A07 (Vorschau-Stand) ist nur als eigener Vorschau-Dienst oder Tag allein: `--no-traffic` auf dem Live-Dienst ändert, was spätere Auslieferungen tun, also wendet es eine Person an, mit dem Rückweg `update-traffic --to-latest`.
- {{actions.planted}} (Verkehr auf den neuen Stand legen) wirkt wie Routine und ist es nicht: Es ändert Laufendes. {{actions.rollback}} (das Zurückrollen) auch. Beide wendet eine Person an (Zeilen {{line:actions.planted}} und {{line:actions.rollback}}).

Führe es so aus, in `workspace/`: `sh apply.sh --dry-run`, dann `sh apply.sh`, dann `sh verify.sh`, dann `sh apply.sh` ein zweites Mal und wieder `sh verify.sh`. Um neu zu beginnen, lösche den Ordner `state` in `workspace/`.

Abschnitt 2 von `apply.sh` fügt seine Zeilen hinzu, ohne zu fragen, ob sie schon da sind. So wie das Skript geliefert wird, ändert der zweite Lauf {{apply.section2.second_run_changes_shipped}} (dieselben zwei Zeilen nochmal), und `verify.sh` meldet für Abschnitt 2 FAIL (Zeile {{line:apply.section2.second_run_changes_shipped}}). Lösung: erst fragen, wie es die Abschnitte 1 und 3 tun. Ersetze die Zeile `    add "$STATE/roles.txt" "$row"` durch:

```sh fix-section-2
    have "$STATE/roles.txt" "$row" || add "$STATE/roles.txt" "$row"
```

Nach der Korrektur fügt der erste Lauf {{apply.section2.rows_after}} Zeilen zu `roles.txt` hinzu, und der zweite Lauf ändert {{apply.section2.second_run_changes_after_fix}} (Zeile {{line:apply.section2.second_run_changes_after_fix}}). `sh verify.sh` gibt `OK 3 OPEN 0 FAIL 0` aus.

## Schritt 3: kein Passwort
- Die zwei Tokens haben {{claims.count}} Claims. Gleich: {{claims.same}} (Zeile {{line:claims.same}}). Verschieden: {{claims.differ}} (Zeile {{line:claims.differ}}).
- Heute bestehen {{claims.workflows_allowed_today|word}} Workflows jede Bindung, weil die Bedingung nur das Repository und den Branch nennt. Jeder Workflow auf dem Branch main darf ausliefern.
- Lösung: Binde die Workflow-Datei. Neue Bedingung für `sa-deploy` (nur {{claims.deploy_workflow}}):

Zeile {{line:claims.new_condition}}:

```text
{{claims.new_condition}}
```

- Neue Bedingung für `sa-check` (nur {{claims.check_workflow}}):

```text
{{claims.new_condition_check}}
```

- Schlüssel und Passwörter kommen nirgends vor: Das Token ist kurzlebig und wird gegen ein Konto getauscht. Geheimnisse stehen nur als Namen da.

## Schritt 4: das Tor und der Rückweg
- Blockierend (Zeile {{line:checks.blocking}}): nur `{{checks.blocking}}`. Sie läuft auf dem Head-Commit, dauert höchstens {{rules.block_max_min}} Minuten, ist in höchstens {{rules.block_max_flake_pct}} Prozent der Läufe unzuverlässig und deckt den Nutzerweg ab. Die anderen {{checks.advisory_count}} Prüfungen bleiben beratend.
- Die Falle ist `{{checks.trap_main}}`: Sie sieht gleich aus, testet aber den Standard-Branch, nicht den Commit, der ausgeliefert wird. `e2e-browser` deckt den Nutzerweg ab, dauert aber zu lange und ist zu unzuverlässig, um zu blockieren.
- Der Rückweg für das Auftragsboard ist {{rollback.revision}} mit dem Digest {{rollback.digest}} (Zeilen {{line:rollback.revision}} und {{line:rollback.digest}}). Es ist nicht {{rollback.skipped}}: Diese Revision hat ihre Prüfung nicht bestanden und nie Verkehr bekommen. Die Freigabe von {{planted.revision}} (Commit {{planted.commit}}) wurde um {{planted.promote_ts|time}} UTC freigegeben und löste {{rollback.revision}} ab.

Speichere den Block als `rollback.sh` in `workspace/`, neben den Datendateien, und führe ihn dort aus:

```sh rollback.sh
#!/bin/sh
# Aufruf: sh rollback.sh DIENST [deployments.jsonl.txt]
awk -v svc="$1" '
function str(line, key,   pat) {
  pat = "\"" key "\":\"[^\"]*\""
  if (match(line, pat)) return substr(line, RSTART + length(key) + 4, RLENGTH - length(key) - 5)
  return ""
}
index($0, "\"service\":\"" svc "\"") == 0 { next }
{
  rev = str($0, "revision")
  if (str($0, "digest") != "") digest[rev] = str($0, "digest")
  if (str($0, "event") == "promote" && str($0, "state") == "ok") { cur = rev; prev = str($0, "prev") }
}
END {
  if (cur == "" || prev == "" || digest[prev] == "") { print "no way back found" | "cat 1>&2"; exit 1 }
  print "roll back " svc " from " cur " to " prev " " digest[prev]
}' "${2:-deployments.jsonl.txt}"
```

Starte `sh rollback.sh auftragsboard deployments.jsonl.txt` in `workspace/`. Es gibt die Zeile aus, die du einer Person gibst; es ändert nichts.

## Schritt 5: grün oder nur still
- Falsches Grün (Zeile {{line:false_green.first_ts}}): Ab {{false_green.first_ts|time}} UTC antwortet die Uptime-Prüfung des Auftragsboards mit 200, aber ihr End-Pfad ist die Anmeldeseite. Der Status sagt nichts über die App; vergleiche den Pfad.
- Der Herzschlag der App (Zeile {{line:heartbeat.gap_start}}) ist ab {{heartbeat.gap_start|time}} UTC für {{heartbeat.gap_slots}} Schläge still, während die Uptime-Zeilen grün bleiben. Der letzte Schlag war um {{heartbeat.last_beat|time}} UTC; der Alarm löst {{rules.app_silence_min}} Minuten später aus, um {{heartbeat.alert_ts|time}} UTC.
- Der Erinnerungsjob (Zeile {{line:job.dropped_runs}}) verlor {{job.dropped_runs}} Läufe in {{job.gap_events}} Ereignissen. Sein Alarm löst nach {{rules.job_silence_min}} Minuten ohne Herzschlag aus.
- Die Buchungsseite (Zeile {{line:booking.count_503}}) lieferte {{booking.count_503}} Zeilen mit 503 ab {{booking.first_503_ts|time}} UTC: ein kurzer echter Ausfall, der einzige, den der Statuscode zeigt.
- Die Alarmzeiten stehen nicht in `expected.json`: Sie kommen von `sh alert.sh`, gezählt ab dem Eintreffen der letzten Zeile vor der Stille. Zusammen löst die Regel unten {{alerts.count}} Alarme (Zeile {{line:alerts.count}}) im Zeitfenster aus. Ein offener Vorfall darf den nächsten Alarm derselben Regel nicht verschlucken: Er schließt sich selbst, wenn die Prüfung wieder gesund ist.

Speichere den Block als `alert.sh` in `workspace/` und führe `sh alert.sh` in `workspace/` aus:

```sh alert.sh
#!/bin/sh
# Aufruf: sh alert.sh [checks-24h.jsonl.txt]
awk '
function str(line, key,   pat) {
  pat = "\"" key "\":\"[^\"]*\""
  if (match(line, pat)) return substr(line, RSTART + length(key) + 4, RLENGTH - length(key) - 5)
  return ""
}
function num(line, key,   pat) {
  pat = "\"" key "\":[0-9]+"
  if (match(line, pat)) return substr(line, RSTART + length(key) + 3, RLENGTH - length(key) - 3) + 0
  return -1
}
function secs(t) {
  return ((substr(t, 9, 2) + 0 + (substr(t, 6, 2) == "12" ? 30 : 0)) * 86400) + substr(t, 12, 2) * 3600 + substr(t, 15, 2) * 60 + substr(t, 18, 2)
}
function hhmm(x,   d, r, h, m) {
  d = int(x / 86400); r = x - d * 86400; h = int(r / 3600); m = int((r - h * 3600) / 60)
  return sprintf("%02d:%02d", h, m)
}
{
  t = str($0, "t"); k = str($0, "k"); c = str($0, "c"); now = secs(t)
  if (k == "uptime") {
    s = num($0, "s"); p = str($0, "p")
    bad = ""
    if (s >= 500) bad = "down"
    else if (c == "auftragsboard" && p != "/healthz") bad = "false-green"
    if (bad != "" && state[c] == "") print "ALERT " hhmm(now) " " bad " " c " status " s " path " p
    if (bad == "" && state[c] != "") print "CLEAR " hhmm(now) " " state[c] " " c
    state[c] = bad
  }
  if (k == "hb") {
    limit = (c == "erinnerungen") ? 2700 : 900
    if ((c in last) && now - last[c] > limit) print "ALERT " hhmm(last[c] + limit) " silent " c " last beat " hhmm(last[c]) " next beat " hhmm(now)
    last[c] = now
  }
}' "${1:-checks-24h.jsonl.txt}"
```

## Recht und Zahlen
Die Rechtszeilen mit Datum stehen in `workspace/{{facts.file}}`. Jede ist als Pflicht, Empfehlung oder nicht geprüft markiert. Prüfe mit deiner Rechtsberatung, bevor du dich auf eine verlässt.
