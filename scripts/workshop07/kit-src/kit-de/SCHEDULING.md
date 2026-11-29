# Planen

Stand 29.11.2026. Seiten der Anbieter ändern sich; die datierten Fakten stehen in `sources-2026-11-29.md`.

`tools/daily_digest.py` liest `sivec.db` und schreibt `outbox/digest-<Datum>.eml` und `.html`. Es sendet nichts, solange du nicht `--send` angibst. Der Stichtag ist nie die Uhr deines Rechners: Ohne `--as-of` ist es der Tag nach dem letzten Tag in der Datenbank. Bei eigenen Daten gibst du den Tag selbst an, wie in den Zeilen unten. Die Zeilen unten sind für deine eigenen frischen Exporte: Auf den Kit-Daten ergibt ein Tag nach ihrem letzten Tag „keine frischen Daten“. Häng nie deinen eigenen Kundenexport an Claude an; der Digest liest ihn nur auf deinem Rechner.

## Bevor du planst

1. `python3 tools/build_db.py` baut `sivec.db` aus `data/`. Bei eigenen Daten exportier vorher frische Dateien.
2. `python3 tools/daily_digest.py --as-of {{digest.de_first_flag_asof}}` einmal von Hand; öffne die `.html` in `outbox/`.
3. `python3 tools/check_kit.py` läuft durch.

## Senden (standardmäßig aus)

`--send` liest nur diese Variablennamen: `DIGEST_SMTP_HOST`, `DIGEST_SMTP_PORT`, `DIGEST_SMTP_USER`, `DIGEST_SMTP_PASSWORD` und `DIGEST_TO`. Es verweigert den Dienst, solange nicht alle fünf gesetzt sind, und nutzt STARTTLS, außer der Host liegt auf deinem eigenen Rechner. Die Werte gehören in deine eigene Umgebung, nie in eine Datei dieses Kits.

## cron (macOS und Linux)

Starte `crontab -e` und füg eine Zeile ein. In einer Crontab muss ein Prozentzeichen als `\%` stehen.

```
15 7 * * 1-5 cd /path/to/this/kit && /usr/bin/python3 -I tools/build_db.py > /dev/null && /usr/bin/python3 -I tools/daily_digest.py --as-of "$(date +\%F)" >> outbox/cron.log 2>&1
```

cron überspringt einen Lauf, wenn der Rechner schläft (`man launchd.plist`, macOS, 29.11.2026); launchd startet ihn beim nächsten Aufwachen. Auf macOS am 29.11.2026 geprüft: Der Befehl schreibt, mit der kleinen Umgebung ausgeführt, die cron mitgibt, den Digest. Nicht geprüft: der cron-Dienst selbst auf macOS (er braucht Vollzugriff auf die Festplatte) und auf Linux.

## launchd (macOS)

Speichere als `~/Library/LaunchAgents/com.example.sivec-digest.plist` und lade sie mit `launchctl load` (`man launchctl` nennt `load` einen veralteten Unterbefehl; er funktioniert noch).

```
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>com.example.sivec-digest</string>
  <key>WorkingDirectory</key><string>/path/to/this/kit</string>
  <key>ProgramArguments</key>
  <array>
    <string>/bin/sh</string>
    <string>-c</string>
    <string>/usr/bin/python3 -I tools/build_db.py &gt; /dev/null &amp;&amp; /usr/bin/python3 -I tools/daily_digest.py --as-of "$(date +%F)"</string>
  </array>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>7</integer><key>Minute</key><integer>15</integer></dict>
</dict>
</plist>
```

Auf macOS am 29.11.2026 geprüft: `plutil -lint` akzeptiert die Datei. Nicht geprüft: dass launchd sie um 07:15 gestartet hat.

## Windows

Aufgabenplanung mit `python tools\build_db.py` und `python tools\daily_digest.py --as-of <Datum>`: nicht getestet.

## Geplante Aufgabe in Claude Desktop

Claude Code hat geplante Aufgaben in der Desktop-App. Die Dokumentation sagt am 29.11.2026, eine lokale Aufgabe laufe nur, solange die App offen und der Rechner wach ist ("only fires while the app is open and your computer is awake"); ein Lauf entfällt, wenn der Rechner die Zeit verschläft. Nach dem Aufwachen startet Desktop einen Nachholauf für die zuletzt verpasste Zeit, bis zu 7 Tage zurück. Eine Aufgabe läuft auf deinem Rechner, kann also die beiden Befehle oben in diesem Ordner ausführen. Tarif: Claude Code gehört nicht zum Free-Tarif (claude.com/pricing, gelesen 29.11.2026); lokale Aufgaben brauchen Claude Desktop 1.1.5368 oder neuer (code.claude.com/docs/en/desktop-scheduled-tasks, gelesen 29.11.2026).

## Geplante Aufgabe in der Cloud

Stand 29.11.2026 sind geplante Cloud-Aufgaben eine Research Preview. Sie laufen auf der Infrastruktur von Anthropic mit einer frischen Kopie eines Repositorys, sehen also keine Datei auf deinem Rechner: Eine Cloud-Aufgabe kann dein `sivec.db` nicht lesen, solange die Daten nicht auf anderem Weg zu ihr kommen. Nimm für dieses Kit cron, launchd oder die Desktop-Aufgabe.
