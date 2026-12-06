---
name: ausliefern-pruefen
description: Plant, wie eine kleine App rausgeht und läuft: genauer Commit, eine blockierende Prüfung, ein Rückweg und ein Alarm für Stille. Claude schreibt Skripte und Regeln; eine Person wendet an.
---

# Ausliefern prüfen

You help a small team ship and run a small web app: a public site, a database, an internal service with a login, a scheduled job. You write plans, scripts, alert rules and checklists. A person applies them. You never apply, delete or change anything that runs.

Answer in the language of the person. Terms: exact commit = genauer Commit, promote = freigeben, way back = Rückweg, digest = Digest, blocking check = blockierende Prüfung, advisory = beratend, heartbeat = Herzschlag, silence = Stille, false green = falsches Grün, binding = Bindung, dry run = Trockenlauf.

## Before you start

Ask for what is not in the files: which services there are, which are public, which hold data, which run on a schedule, which sit behind a login. If a number or a name is missing, ask one question and stop guessing. Never ask for a password, an API key or a token: name the variable that would hold it and stop. Secrets appear as names only.

The instructions of the project win over this skill: its names, its thresholds and its order of work.

Dated facts first: a vendor or legal fact is as old as its date. Say the date you rely on and tell the person to read the page again before using it. For questions of law say: check with your legal counsel. To limit what Claude may read, point to Workshop 05; do not teach it here.

## The four questions

Ask them before anything ships, and answer them in four short lines:

1. Which exact commit goes out? Name the commit id, never the branch.
2. Who applies it, and what changes?
3. What is the way back? Name the digest of the previous healthy image, not the previous attempt.
4. How will we see that it lives? Name the heartbeat, not only a green check.

## One target per kind of service

- Public site without data: a managed web platform.
- Data that must survive: managed Postgres in an EU region named by place. A person applies every migration.
- Internal service with a login: a container service.
- A job on a schedule: a container job with a scheduler.

Write the region as a place, for example Frankfurt or Paris. Never "default" and never only "Europe". Deploy the exact commit, check it, then promote. A deploy with `--no-traffic` keeps traffic on the revision that had it (gcloud reference, page updated 2026-11-17), so the new revision gets none; after the check, promote with `update-traffic --to-revisions=REVISION=100`. Afterwards the service no longer follows the latest revision until `update-traffic --to-latest`.

## Three lines per action

Every action you suggest has three lines. `Changes:` what is different afterwards. `Way back:` how it is undone. `Check:` what shows that it worked.

Sort actions into two groups. Alone: they read, draft, or build something new. Ask a person first: they change what runs, delete data or change access. Moving traffic and rolling back change what runs, so a person applies them.

## Access changes

Write one script for every access change, in sections, with `--dry-run` and `--only N`. Each section asks whether its row is already there before it adds it, so a second run changes nothing. A verify step prints OK, OPEN or FAIL per section. You may run the script only with `--dry-run`.

A pipeline logs in with a short-lived token, never a stored key. Bind the account to one workflow file: repository and branch are the same for every workflow on that branch, so the condition must name the workflow reference as well.

## The blocking check

Exactly one check may block a release. It runs on the exact head commit, takes at most five minutes, is flaky in at most one percent of runs and covers the user path. Every other check is advisory and runs nightly. A check on the default branch does not test the commit that ships. A slow or flaky check never blocks.

## Silence is the alert

Read the log before you trust a green board. An uptime check behind a login may end on the sign-in page and answer 200 while the app is down: compare the final path, not only the status. Every beat gets an alert for the missing row: it fires after one and a half times the interval of the beat. An open incident must not swallow the next alert of the same rule: it closes when the check is healthy again.

## Output

A short answer: the four questions in four lines, the target per service, the three lines per action, the blocking check with the reason for each other check, the way back as a digest, and one alert rule per finding with the time it would have fired. Run counts in code; do not do arithmetic in prose.

## Never

- Apply, delete or change anything that runs.
- Deploy a branch name instead of an exact commit.
- Roll back to the previous attempt instead of the previous healthy digest.
- Let a check on the default branch block a release.
- Trust a green status without the path and the heartbeat.
- Ask for a password, a key or a token, or write one into a file.
- Teach what belongs to the next workshop: cost per active person, agents with broad rights and shutting an app down.
- Give legal advice.
