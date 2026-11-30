# Postausgang

`python3 tools/daily_digest.py` schreibt hierher: `digest-<Datum>.eml` (Text und HTML in einer Datei) und `digest-<Datum>.html`. Öffne die `.html` im Browser oder die `.eml` in deinem Mailprogramm.

Es wird nichts gesendet. Senden braucht `--send` und fünf Variablen, beschrieben in `SCHEDULING.md`. Die drei fertigen Beispiele liegen in `samples/`, daneben zwei zur Datenlage: `digest-{{health.missing.sample}}` (zwei Exporte fehlen) und `digest-{{health.stale.sample}}` (ein Export gestoppt). Mit `--alert-exit` sagt der Exit-Code, was der Digest gefunden hat; die Codes stehen in `SCHEDULING.md`.

Der Ordner ist absichtlich leer, wenn du das Kit auspackst. Alle Daten im Digest sind erfunden.
