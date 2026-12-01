# Outbox

The morning check (`python3 tools/daily_digest.py`) writes its morning report here: `digest-<date>.eml` (text and HTML in one file) and `digest-<date>.html`. Open the `.html` in a browser, or the `.eml` in your mail program.

Nothing is sent. Sending needs `--send` and five variables, described in `SCHEDULING.md`. Three finished morning reports are in `samples/`, next to two about the data status: `digest-{{health.missing.sample}}` (two exports missing) and `digest-{{health.stale.sample}}` ({{health.stale.missing}} exports missing and one stopped). With `--alert-exit` the morning check hands a signal to the scheduler; `SCHEDULING.md` says what each number means.

The folder is empty on purpose when you unpack the kit. All data in the morning report is invented.
