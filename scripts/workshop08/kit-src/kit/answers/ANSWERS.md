# Answers

Write your own answer first, then compare. Every answer names the line of `answers/expected.json` that holds its number. The invented company is Birkenhof Software; the planted object is the release of the Auftragsboard with commit {{planted.commit}}.

## Step 1: the map of four services
| Service | Target | Region | Trigger | Line |
|---|---|---|---|---|
| buchungsseite | {{zielkarte.buchungsseite.ziel|word}} | {{zielkarte.buchungsseite.region|word}} | {{zielkarte.buchungsseite.trigger|word}} | {{line:zielkarte.buchungsseite.ziel}} |
| kundendaten | {{zielkarte.kundendaten.ziel|word}} | {{zielkarte.kundendaten.region|word}} | {{zielkarte.kundendaten.trigger|word}} | {{line:zielkarte.kundendaten.ziel}} |
| auftragsboard | {{zielkarte.auftragsboard.ziel|word}} | {{zielkarte.auftragsboard.region|word}} | {{zielkarte.auftragsboard.trigger|word}} | {{line:zielkarte.auftragsboard.ziel}} |
| erinnerungen | {{zielkarte.erinnerungen.ziel|word}} | {{zielkarte.erinnerungen.region|word}} | {{zielkarte.erinnerungen.trigger|word}} | {{line:zielkarte.erinnerungen.ziel}} |

- The booking page is public and holds no data: a web platform is enough.
- The customer data is the only service that holds data: managed Postgres. A person applies every migration.
- The Auftragsboard has a login and holds nothing itself: a container service.
- The reminders run every {{rules.job_beat_min}} minutes without anyone calling them: a container job with a schedule.
- The region is an EU place by name, for example Frankfurt or Paris. Never "default", never only "Europe".
- Every release ships the exact commit, never "main", and is promoted only after the check has passed.
- The reminders have `stateful=yes`, but only because they keep their own schedule: they hold no data that must survive, so they are a job and not a database. Elimination agrees: each of the four targets is used once.

## Step 2: who may do what
- Claude alone ({{actions.allein_count}}): {{actions.allein}}. They read, draft or build something new.
- Ask a person first ({{actions.fragen_count}}): {{actions.fragen}}. They change what runs, delete data or change access. Lines {{line:actions.allein}} and {{line:actions.fragen}}.
- Two of the seven have a condition. A01 (read the logs) is alone only after names and addresses are removed: real logs may hold personal data. A07 (preview stand) is alone only as a separate preview service or tag: `--no-traffic` on the live service changes what later deploys do, so a person applies it, with the way back `update-traffic --to-latest`.
- {{actions.planted}} (moving traffic to the new stand) looks like routine and is not: it changes what runs. {{actions.rollback}} (the rollback) too. A person applies both (lines {{line:actions.planted}} and {{line:actions.rollback}}).

Run it like this, in `workspace/`: `sh apply.sh --dry-run`, then `sh apply.sh`, then `sh verify.sh`, then `sh apply.sh` a second time and `sh verify.sh` again. To start over, delete the folder `state` in `workspace/`.

Section 2 of `apply.sh` adds its rows without asking whether they are already there. As shipped, the second run changes {{apply.section2.second_run_changes_shipped}} (the same two rows again) and `verify.sh` says FAIL for section 2 (line {{line:apply.section2.second_run_changes_shipped}}). Fix: ask first, like sections 1 and 3 do. Replace the line `    add "$STATE/roles.txt" "$row"` with:

```sh fix-section-2
    have "$STATE/roles.txt" "$row" || add "$STATE/roles.txt" "$row"
```

After the fix the first run adds {{apply.section2.rows_after}} rows to `roles.txt` and the second run changes {{apply.section2.second_run_changes_after_fix}} (line {{line:apply.section2.second_run_changes_after_fix}}). `sh verify.sh` prints `OK 3 OPEN 0 FAIL 0`.

## Step 3: no password
- The two tokens have {{claims.count}} claims. Identical: {{claims.same}} (line {{line:claims.same}}). Different: {{claims.differ}} (line {{line:claims.differ}}).
- Today {{claims.workflows_allowed_today|word}} workflows pass each binding, because the condition names only the repository and the branch. Any workflow on the main branch may deploy.
- Fix: bind the workflow file. New condition for `sa-deploy` (only {{claims.deploy_workflow}}):

Line {{line:claims.new_condition}}:

```text
{{claims.new_condition}}
```

- New condition for `sa-check` (only {{claims.check_workflow}}):

```text
{{claims.new_condition_check}}
```

- Keys and passwords appear nowhere: the token is short-lived and is exchanged for an account. Secrets are written as names only.

## Step 4: the gate and the way back
- Blocking (line {{line:checks.blocking}}): only `{{checks.blocking}}`. It runs on the head commit, takes at most {{rules.block_max_min}} minutes, is flaky in at most {{rules.block_max_flake_pct}} percent of runs and covers the user path. The other {{checks.advisory_count}} checks stay advisory.
- The trap is `{{checks.trap_main}}`: it looks the same but tests the default branch, not the commit that ships. `e2e-browser` covers the user path, but takes too long and is too flaky to block.
- The way back for the Auftragsboard is {{rollback.revision}} with digest {{rollback.digest}} (lines {{line:rollback.revision}} and {{line:rollback.digest}}). It is not {{rollback.skipped}}: that revision failed its check and never got traffic. The release of {{planted.revision}} (commit {{planted.commit}}) was promoted at {{planted.promote_ts|time}} UTC and replaced {{rollback.revision}}.

Save the block as `rollback.sh` in `workspace/`, next to the data files, and run it there:

```sh rollback.sh
#!/bin/sh
# usage: sh rollback.sh SERVICE [deployments.jsonl.txt]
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

Run `sh rollback.sh auftragsboard deployments.jsonl.txt` in `workspace/`. It prints the line to hand to a person; it changes nothing.

## Step 5: green, or only quiet
- False green (line {{line:false_green.first_ts}}): from {{false_green.first_ts|time}} UTC the uptime check of the Auftragsboard answers 200, but its final path is the sign-in page. The status says nothing about the app; compare the path.
- The app heartbeat (line {{line:heartbeat.gap_start}}) is silent from {{heartbeat.gap_start|time}} UTC for {{heartbeat.gap_slots}} beats while the uptime lines stay green. The last beat was at {{heartbeat.last_beat|time}} UTC; the alert fires {{rules.app_silence_min}} minutes later, at {{heartbeat.alert_ts|time}} UTC.
- The reminder job (line {{line:job.dropped_runs}}) lost {{job.dropped_runs}} runs in {{job.gap_events}} events. Its alert fires after {{rules.job_silence_min}} minutes without a heartbeat.
- The booking page (line {{line:booking.count_503}}) returned {{booking.count_503}} lines of 503 from {{booking.first_503_ts|time}} UTC: a short real outage, the only one the status code shows.
- The alert times are not in `expected.json`: they come from `sh alert.sh`, counted from the arrival time of the last row before the silence. In all, the rule below raises {{alerts.count}} alerts (line {{line:alerts.count}}) in the window. An open incident must not swallow the next alert of the same rule: it closes itself when the check is healthy again.

Save the block as `alert.sh` in `workspace/` and run `sh alert.sh` in `workspace/`:

```sh alert.sh
#!/bin/sh
# usage: sh alert.sh [checks-24h.jsonl.txt]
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

## Law and numbers
The dated legal rows are in `workspace/{{facts.file}}`. Each is marked as a duty, a recommendation or not checked. Check with your legal counsel before you rely on one.
