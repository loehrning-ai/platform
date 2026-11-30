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

Stand 29.11.2026 sind geplante Cloud-Aufgaben eine Research Preview. Sie laufen auf der Infrastruktur von Anthropic mit einer frischen Kopie eines Repositorys, sehen also keine Datei auf deinem Rechner: Eine Cloud-Aufgabe kann dein `sivec.db` nicht lesen, solange die Daten nicht auf anderem Weg zu ihr kommen. Nimm für dieses Kit cron, launchd oder die Desktop-Aufgabe. Für eine Firmendatenbank, die ein Connector erreicht, kann auch ein Alarm eine Cloud-Aufgabe starten: per HTTP-POST an den eigenen Endpunkt der Aufgabe mit einem Bearer-Token, wie es die Dokumentation für ein Monitoring-Werkzeug vorschlägt (code.claude.com/docs/en/routines, gelesen 29.11.2026). Dieser Endpunkt läuft unter einem experimentellen Beta-Header, und seine Formate können sich während der Research Preview ändern. Owner von Team und Enterprise können Cloud-Aufgaben für alle abschalten.

## Der Alarm: Exit-Code und Betreffzeile

Mit `--alert-exit` sagt der Exit-Code von `tools/daily_digest.py`, was der Digest gefunden hat, damit jeder Zeitplaner ihn weiterleiten kann:

| Exit-Code | Bedeutung |
|---|---|
| {{health.exit.calm}} | alles ruhig: jede Quelle frisch, kein Segment auffällig |
| {{health.exit.flagged}} | mindestens ein Segment auffällig, die Daten in Ordnung |
| {{health.exit.data}} | eine Quelle fehlt oder ist spät, oder es gibt heute kein Urteil; das geht vor {{health.exit.flagged}} |
| {{health.exit.failed}} | der Digest konnte nicht geschrieben oder gesendet werden (keine Datenbank, ein falsches `--as-of`, eine falsche Option, `--send` ohne die fünf Variablen) |

Ohne `--alert-exit` bleibt der Exit-Code {{health.exit.calm}}, sobald der Digest geschrieben ist. Die Betreffzeile trägt den schlimmsten Zustand, die Datenlage zuerst: `samples/digest-{{health.stale.sample}}.eml.txt` nennt {{health.stale.missing}} fehlende und {{health.stale.late}} späte Quelle vor der Abweichung und die Abweichung als unsicher. Unsicher ist eine Abweichung, wenn ihr Segment eine Quelle braucht, die fehlt oder spät ist ({{health.flag_needs}}).

## Bei Alarm an Claude übergeben

Zusammengesetzt aus der Dokumentation von Claude Code und von DBHub (beide gelesen 29.11.2026) und von uns nicht ausgeführt: Lass es einmal von Hand laufen, bevor du es planst. Speichere es als `alarm.sh` in diesem Ordner:

```
cd /path/to/this/kit || exit 1
day="$(date +%F)"
/usr/bin/python3 -I tools/build_db.py > /dev/null || exit 1
/usr/bin/python3 -I tools/daily_digest.py --as-of "$day" --alert-exit >> outbox/cron.log 2>&1
code=$?
if [ "$code" -ge 2 ]; then
  { cat prompts/on-alert.md; cat "outbox/digest-$day.eml"; } | claude -p --bare --mcp-config sivec-mcp.json --permission-prompts none > "outbox/answer-$day.md"
fi
```

und daneben `sivec-mcp.json`:

```
{
  "mcpServers": {
    "sivec": {
      "command": "npx",
      "args": ["-y", "@bytebase/dbhub", "--dsn", "sqlite:///./sivec.db"]
    }
  }
}
```

Dann eine zweite cron-Zeile, statt der ersten:

```
15 7 * * 1-5 /bin/sh /path/to/this/kit/alarm.sh
```

Was die Teile tun, wie die Hersteller es schreiben (gelesen 29.11.2026):

- `claude -p` lässt Claude Code ohne Dialog laufen, liest stdin und endet bei Erfolg mit 0 ([headless](https://code.claude.com/docs/en/headless)).
- `--bare` ist der dokumentierte Modus für Skripte: Nur Server aus `--mcp-config` verbinden sich, die Anmeldung deines Abos wird nicht gelesen, und die Variable `ANTHROPIC_API_KEY` muss in deiner Umgebung gesetzt sein, nie in einer Datei dieses Kits ([headless](https://code.claude.com/docs/en/headless)).
- `--permission-prompts none` ist für einen Lauf, bei dem niemand zuschaut; es braucht Claude Code `v2.1.259` oder neuer ([headless](https://code.claude.com/docs/en/headless)).
- DBHub liest SQLite. Schreib den Pfad als `sqlite:///./sivec.db`, drei Schrägstriche und `./`: `sqlite:///sivec.db` meint eine Datei im Wurzelverzeichnis deiner Platte, und ein Pfad, der ins Leere zeigt, legt still eine neue, leere Datenbank an ([DBHub](https://dbhub.ai/config/command-line)). Ein Digest auf einer leeren Datenbank meldete dann jede Quelle als fehlend.
- Die Datenbank wird jeden Morgen neu aus `data/` gebaut, Claude liest also immer nur eine Kopie.

Dieser Weg braucht deinen Rechner: cron, launchd oder eine Desktop-Aufgabe. Eine Cloud-Aufgabe erreicht kein `sivec.db` auf deinem Rechner (siehe oben).
