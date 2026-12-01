# Postausgang

Der Morgen-Check (`python3 tools/daily_digest.py`) schreibt seinen Morgenbericht hierher: `digest-<Datum>.eml` (Text und HTML in einer Datei) und `digest-<Datum>.html`. Öffne die `.html` im Browser oder die `.eml` in deinem Mailprogramm.

Es wird nichts gesendet. Senden braucht `--send` und fünf Variablen, beschrieben in `SCHEDULING.md`. Drei fertige Morgenberichte liegen in `samples/`, daneben zwei zum Datenstand: `digest-{{health.missing.sample}}` (zwei Exporte fehlen) und `digest-{{health.stale.sample}}` ({{health.stale.missing}} Exporte fehlen, einer ist gestoppt). Mit `--alert-exit` gibt der Morgen-Check ein Signal an den Zeitplan; was jede Zahl heißt, steht in `SCHEDULING.md`.

Der Ordner ist absichtlich leer, wenn du das Kit auspackst. Alle Daten im Morgenbericht sind erfunden.
