# Outbox

`python3 tools/daily_digest.py` writes here: `digest-<date>.eml` (text and HTML in one file) and `digest-<date>.html`. Open the `.html` in a browser, or the `.eml` in your mail program.

Nothing is sent. Sending needs `--send` and five variables, described in `SCHEDULING.md`. The three finished examples are in `samples/`, next to two about data health: `digest-{{health.missing.sample}}` (two exports missing) and `digest-{{health.stale.sample}}` (one export stopped). With `--alert-exit` the exit code says what the digest found; `SCHEDULING.md` has the codes.

The folder is empty on purpose when you unpack the kit. All data in the digest is invented.
