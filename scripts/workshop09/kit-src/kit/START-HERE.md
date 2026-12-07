# Start here

Birkenhof Software is invented: five people, eight small apps, one bill a month. One app is to go offline.

1. Create a project "Birkenhof decommissioning" in Claude and paste `project-instructions.md` as its instructions.
2. Add the {{kit.chat_files}} files of `workspace/` to the project knowledge. Never upload `answers/`.
3. Before each step write one line on paper, then send the prompt from `prompts/` and check against `answers/ANSWERS.md`.

## The five steps

Run them in one chat of the project, about 15 minutes each.

| Step | Question | Files | Prompt |
|---|---|---|---|
| 1 | Cost per active person | `bill.csv`, `usage.csv` | `prompts/step1.md` |
| 2 | Keep, pause or decommission | `inventory.json` and the table from step 1 | `prompts/step2.md` |
| 3 | Damage radius | `actions.csv` | `prompts/step3.md` |
| 4 | Order and way back | `steps-shuffled.txt`, `inventory.json` | `prompts/step4.md` |
| 5 | Does what runs match the repo | `live-config.json`, `repo-config.json`, `heartbeat.csv` | `prompts/step5.md` |

## Check yourself

`answers/expected.json` holds one key per line. Example: the cost per active person of the most expensive app stands on line {{line:cost.messeplaner_per_map}}.
Step 4 has a check for the terminal, in the kit folder: `sh answers/check-order.sh answers/order.txt` reports OK for a valid order. Put your own order in a text file, one id per line, and check it the same way. If it does not fit, the script names the first pair that stands the wrong way round. On Windows run it in Git Bash or WSL.

## Your own apps

`YOUR-APPS.md` is a sheet for paper, `prompts/own-apps.md` the prompt that goes with it. Both take counts only, never rows with personal data.

## More

- Vendor and legal facts with source and read date: `workspace/{{facts.file}}`. A fact is as old as its date. For every legal row: check with your legal counsel.
- `CHANGELOG.md` says how the data was made.
- Shipping and monitoring was Workshop 08.
- On Free you have at most {{claude.free_projects|word}} projects. A chat takes up to {{claude.chat_max_files}} files.
- Claude Code keeps session transcripts in plain text on your computer, {{claude.transcript_days}} days by default; sessions started or last continued in Claude Desktop are exempt from that limit by default. Local therefore means: on disk, possibly for longer.

## German words in the data

The company works in German, so the data keeps its German names. `konten` accounts, `aktive_personen_nov` active people in November, `zeile` line, `posten` item, `einheit` unit, `menge` quantity, `betrag_eur` amount in EUR, `Monat` month, `Sitz-Monat` seat month, `Aufrufe` calls, `Speicher` storage, `Datenbankprojekt` database project, `gemeinsam` shared, `aktion` action, `ziel` target, `schritt` step, `rückweg_schreiben` write a way back (`ja` yes, `nein` no; "none" is an answer too), `nacht` night, `bericht_gesendet` report sent, `datenklasse` data class (`dritte` data a client supplied, `eigene` the firm's own, `personenbezogen` personal data). In `inventory.json`: `zweck` purpose, `verantwortlich` owner, `zeitplan` schedule, `läuft_in` runs in, `gebraucht_von` used by, `überwachung` monitoring, `nächste_nutzung` next use, `auftragsverarbeitung_endete` processing for a client ended, and "Der Registrar verlangt bei jeder Änderung einen Einmalcode": the registrar asks for a one-time code on every change.

## Install the skill (optional)

The five steps work without it. The skill `decommission-check` is a zip file to download from loehrning.ai/skills/decommission-check.zip. Install it once where you use Claude:

<!-- claude-ui:en -->
