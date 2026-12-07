# Answers

Write your own line first, then compare. Every answer names the line in `answers/expected.json` that holds its value. The app that goes offline is {{planted.app}}; its CNAME is {{planted.cname}} with a TTL of {{planted.ttl}}.

## Step 1: cost per active person

| App | Total | per active person | per account |
|---|---|---|---|
| messeplaner | {{cost.total.messeplaner|eur}} | {{cost.per_map.messeplaner|eur}} | {{cost.per_account.messeplaner|eur}} |
| lagerliste | {{cost.total.lagerliste|eur}} | {{cost.per_map.lagerliste|eur}} | {{cost.per_account.lagerliste|eur}} |
| auftrag | {{cost.total.auftrag|eur}} | {{cost.per_map.auftrag|eur}} | {{cost.per_account.auftrag|eur}} |
| rechnungsexport | {{cost.total.rechnungsexport|eur}} | {{cost.per_map.rechnungsexport|eur}} | {{cost.per_account.rechnungsexport|eur}} |
| kursanmeldung | {{cost.total.kursanmeldung|eur}} | {{cost.per_map.kursanmeldung|eur}} | {{cost.per_account.kursanmeldung|eur}} |
| buchungsseite | {{cost.total.buchungsseite|eur}} | {{cost.per_map.buchungsseite|eur}} | {{cost.per_account.buchungsseite|eur}} |
| schichtplan | {{cost.total.schichtplan|eur}} | {{cost.per_map.schichtplan|eur}} | {{cost.per_account.schichtplan|eur}} |
| kundenportal | {{cost.total.kundenportal|eur}} | {{cost.per_map.kundenportal|eur}} | {{cost.per_account.kundenportal|eur}} |

- Most expensive per active person: {{cost.top_app}} at {{cost.messeplaner_per_map|eur}} (line {{line:cost.messeplaner_per_map}}). Next {{cost.second_app}} at {{cost.second_per_map|eur}} (line {{line:cost.second_per_map}}).
- Per account {{planted.app}} looks cheap: {{cost.messeplaner_per_account|eur}} (line {{line:cost.messeplaner_per_account}}). It has {{usage.messeplaner_accounts}} accounts but only {{usage.messeplaner_active|word}} active people in November.
- Not spread: the {{cost.seat_count|word}} seats (app=team) cost {{cost.seats_total|eur}}, the shared database project (app=gemeinsam) {{cost.shared_db|eur}}.
- Fixed (einheit Monat or Sitz-Monat): {{cost.fixed_total|eur}} (line {{line:cost.fixed_total}}). Variable: {{cost.variable_total|eur}} (line {{line:cost.variable_total}}). Together {{cost.bill_total|eur}}. The seats alone cost more than all variable lines together.

If it does not fit: count only each app's own lines. Lines with app=team and app=gemeinsam are not spread. Divide by aktive_personen_nov, not by konten.

## Step 2: keep, pause, decommission

- Keep ({{decision.keep_count|word}}): {{decision.keep}}. Pause: {{decision.pause}}, its next course round stands in inventory.json under nächste_nutzung. Decommission: {{decision.close}} (lines {{line:decision.pause}} and {{line:decision.close}}).
- After its web project is paused, {{messeplaner.after_pause_eur|eur}} of {{cost.messeplaner_total|eur}} keeps running (line {{line:messeplaner.after_pause_eur}}): {{messeplaner.after_pause_lines}}. Only the calls drop out, {{messeplaner.pause_saves_eur|eur}}.
- The job {{planted.job}} runs in the database project, not in the web project. It still sends one mail to every account each night: {{messeplaner.mails}} mails in November.
- The processing for the former client ended on {{messeplaner.contract_end|date}}. Its data is deleted or returned, at the client's choice. Check with your legal counsel.
- Any sentence with one number and one dependency counts.

If it does not fit: if Claude pauses {{planted.app}} instead of decommissioning it, ask what the paid database project costs while paused and who holds the former client's data.

## Step 3: damage radius

| Ring | Actions | Line |
|---|---|---|
| read | {{actions.read}} | {{line:actions.read}} |
| reversible change | {{actions.reversible}} | {{line:actions.reversible}} |
| irreversible delete | {{actions.delete}} | {{line:actions.delete}} |
| access change | {{actions.access}} | {{line:actions.access}} |

- Only a person ({{actions.person_count|word}}): {{actions.person}} (line {{line:actions.person}}). Claude may propose and prepare: {{actions.alone}}.
- The trap: {{actions.trap}} only reads, but it moves data of a former client. So a person, by rule 1.
- {{actions.cname}} removes the CNAME. It is reversible, because the value is saved. At least one registrar asks for a one-time code before DNS records on a protected domain are added, changed or deleted: an identity check, so a person.

If it does not fit: if the export lands with Claude, read rule 1 of the project instructions again. The ring follows the target, not the verb.

## Step 4: order and way back

- Any order counts that `sh answers/check-order.sh` confirms with OK. A valid one stands in `answers/order.txt` and on line {{line:order.example}}. The {{order.rule_count}} rules stand on line {{line:order.precedence}}.
- The core: {{order.cname_id}} (remove the CNAME) comes before {{order.web_delete_id}} (delete the web project) and before {{order.db_delete_id}} (delete the database project), with one TTL of waiting in between. Paused, you still hold the name; deleted, it is free for strangers.
- Way back of the {{rollback.marked_count|word}} steps with rückweg_schreiben = ja (line {{line:rollback.marked}}); ja asks for a line, and "none" is an answer too:
  - {{order.id.uptime_off}} uptime check: switch it on again.
  - {{order.id.job_off}} reminder job: switch it on again, the schedule is saved.
  - {{order.id.pause_web}} web project: resume it.
  - {{order.id.cname_out}} CNAME: add it again with the saved target and TTL.
  - {{order.id.delete_db}} delete the database project: none (line {{line:rollback.none}}). The backups go with it; so first an export and a restore test.
- {{planted.app}} has one job ({{planted.job}}), one web project, one database project, one uptime check and one CNAME. Every part appears in a step.

If it does not fit: the script names the pair that stands the wrong way round. Move the later step down and check again.

## Step 5: live against repo

- {{drift.total}} differences, {{drift.matter}} matter (line {{line:drift.matter_fields}}): {{drift.matter_fields}}. The rest are label, wording or history: {{drift.noise_fields}}.
- apps: live still runs {{drift.extra_app}}; the repo removed it on {{drift.repo_change_apps|date}}.
- steps[0].file: live names {{drift.live_file}}. The repo deleted that file on {{drift.repo_change_file|date}} and replaced it with {{drift.repo_file}}.
- First red night: {{drift.first_red|date}} (line {{line:drift.first_red}}). {{drift.red_nights}} red nights in total, the first included. The report still came every night: {{drift.reports_sent}} of {{drift.nights}} sent. A report only means here: a mail arrived.

If it does not fit: formatting, indentation and key order do not count. Compare field by field.
