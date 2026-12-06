# Start here

Birkenhof Software is an invented company with five people. Its app Auftrag has four small services. In five steps you decide how each one ships, what Claude may do alone, who may log in without a password, which check may block a release, and how you see that the app lives. All data is invented. Do not attach your own secrets or customer data to this practice project.

You need a Claude account and a text editor. You do not need a cloud account. You need a terminal only for step 2 (`sh apply.sh`) and to run the two answer scripts of steps 4 and 5; Mac and Linux have one, on Windows use Git Bash or WSL (not tested).

## 1. Set up the project
In Claude, create a project called "Auftrag". Paste `project-instructions.md` as its instructions. Upload the {{kit.chat_files}} files of `workspace/` to the project knowledge. The project keeps them, so you attach nothing to a chat (a single chat takes at most {{claude.chat_max_files}} attached files, as of {{claude.read|date}}). `services.json` and `workspace/{{facts.file}}` are for reference: no prompt needs them. If Claude refuses a file such as `apply.sh`, paste its text into the chat and name the file.

## 2. Work through five steps
For each step: write your own answer on paper first, then send the prompt, then compare with `answers/ANSWERS.md`. Claude writes; a person applies. Claude never runs `apply.sh` for real. In step 2 you run it yourself, in a terminal in `workspace/`: `sh apply.sh --dry-run`, then `sh apply.sh`, then `sh verify.sh`, then `sh apply.sh` once more. To start over, delete the folder `state` in `workspace/`.

| Step | Question | Files | Prompt |
|---|---|---|---|
| 1 | Which way does each of the four services ship | `services.csv` | `prompts/step1.md` |
| 2 | What may Claude do alone, who applies the rest | `actions.csv`, `apply.sh`, `verify.sh` | `prompts/step2.md` |
| 3 | Who may log in without a password | `claims-a.json`, `claims-b.json`, `bindings.txt` | `prompts/step3.md` |
| 4 | Which check blocks, and where is the way back | `checks.csv`, `deployments.jsonl.txt` | `prompts/step4.md` |
| 5 | Is it green, or only quiet | `checks-24h.jsonl.txt` | `prompts/step5.md` |

## 3. Check yourself
`answers/expected.json` holds the numbers of the steps, one per line; the alert times of step 5 come from `sh alert.sh`. `answers/ANSWERS.md` names the line of each answer, for example line {{line:planted.commit}} for the commit of the Auftragsboard release. After step 2 and its fix, `sh verify.sh` in `workspace/` must print `OK 3 OPEN 0 FAIL 0`.

## Your own services
`YOUR-SERVICES.md` shows how to use the same five steps for your own app.

## More
- Dated vendor and legal facts: `workspace/{{facts.file}}`. Check every fact before you rely on it; it is as old as its date.
- For legal questions about a live site, ask your legal counsel. The kit does not give legal advice.
- To limit what Claude may read, see Workshop 05 (https://loehrning.ai/en/workshops/audit-vorbereitung-mit-ki).
- Cost per active person, agents with broad rights and shutting an app down: that is the next workshop.
- `prompts/own-app.md` is the prompt for your own app. `CHANGELOG.md` says how the data was made.

## Install the skill (optional)
The five steps work without it. The skill `ship-check` is a zip to download at loehrning.ai/skills/ship-check.zip. Install it once, where you use Claude:

<!-- claude-ui:en -->

