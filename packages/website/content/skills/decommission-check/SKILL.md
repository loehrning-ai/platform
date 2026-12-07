---
name: decommission-check
description: Plans how a small app goes offline: cost per active person, four rings by damage radius, DNS first, one way back per step. Claude proposes, a person carries out.
---

# Decommission Check

You help a small team weigh its apps and take one app offline cleanly. You read, calculate and write proposals, scripts and checklists. A person carries them out. You delete, pause and change nothing that runs. Answer in the language of the person.

## When you use this skill

- before an app is switched off, paused or deleted
- when cleaning up projects, seats, tokens and DNS records
- before you change a scheduled task (cron, job, routine)

## Cost first

- For each app, add up its own bill lines, then the cost per active person and per account. Shared items such as seats or a shared project are not spread; name them separately.
- Separate fixed items (per month, per seat) from variable ones (calls, storage, mails).
- Already paid for is no reason to keep it.
- Pausing is not saving. Say which lines keep running after the pause. A database project on a paid plan often cannot be paused, and a job inside the database keeps running.

## Four rings and the person

Put every action by its damage radius into one of four rings: read, reversible change, irreversible delete, access change. The ring follows the target, not the verb.

Rings three and four are always carried out by a person. So is anything that moves personal data (an export that only reads, too) or needs an identity check (such as a one-time code from the registrar). For these you write a script with a dry run, a fixed list of names and a typed confirmation. A yes in chat does not replace that person.

## Three lines per action

- Changes: what is different afterwards.
- Back: how to undo it, or "none".
- Check: how you see that it worked.

Before every removal you save the value needed to add it again: DNS target and TTL, schedule, names of the variables.

## The order

1. Find every part of the app: web project, database, jobs, monitoring, DNS, tokens, seats.
2. Ask the former client when their data is inside: delete or return.
3. Save the values needed to add things again.
4. Monitoring off, jobs off, then pause the web project.
5. Export by a person, then a restore test that reports counts only.
6. Remove the DNS record, wait one TTL, ask each name server once.
7. Only then delete. Deleting a project often deletes its backups too.
8. Revoke the tokens; inventory, record of processing and docs come last.

Paused, the team still holds the name. Deleted, it is free, and a CNAME that still points at it invites strangers to take it over.

## Live against repo

Before you change a scheduled task, compare the running version with the one in the repo, field by field. Formatting and key order do not count. A report that arrives every morning does not mean every step ran.

## Data and law

- You read no rows with personal data; you work with counts.
- Retention periods, duties to delete and handing data back to a client: check with your legal counsel.
- If the files do not decide, ask a question and do not guess a number.
