# Jeden Morgen nach Zeitplan

Stand 30.11.2026. Seiten der Anbieter ändern sich; die datierten Fakten stehen in `sources-2026-11-30.md`.

Der Morgen-Check `tools/daily_digest.py` liest `sivec.db` und schreibt den Morgenbericht als `outbox/digest-<Datum>.eml` und `.html`. Er sendet nichts, solange du nicht `--send` angibst. Der Stichtag ist nie die Uhr deines Rechners: Ohne `--as-of` ist es der Tag nach dem letzten Tag in der Datenbank. Bei eigenen Daten gibst du den Tag selbst an, wie in den Zeilen unten. Die Zeilen unten sind für deine eigenen aktuellen Exporte: Auf den Kit-Daten ergibt ein späterer Tag, etwa heute, „keine aktuellen Daten“. Häng nie deinen eigenen Kundenexport an Claude an; der Morgen-Check liest ihn nur auf deinem Rechner.

Zeitpläne in Claude gibt es ab Pro; bei Free plant Claude nichts (claude.com/pricing, gelesen 30.11.2026). Der kostenlose Weg sind cron oder launchd unten: Sie starten den Morgen-Check, der reines Python ist und keinen Claude-Plan braucht. Einen Alarm an Claude übergeben (der letzte Abschnitt) braucht Claude Code und einen API-Key aus der Claude Console in der Variable `ANTHROPIC_API_KEY`: Der Modus für Skripte `--bare` liest nie die Anmeldung deines Claude-Plans (code.claude.com/docs/en/headless, gelesen 30.11.2026).

## Bevor du einen Zeitplan einrichtest

Im Terminal in diesem Ordner (Mac: `cd ` tippen, den Ordner ins Fenster ziehen, Enter). Unter Windows schreib `py` statt `python3` (nicht getestet).

1. `python3 tools/build_db.py` baut `sivec.db` aus `data/`. Bei eigenen Daten exportier vorher aktuelle Dateien.
2. `python3 tools/daily_digest.py --as-of {{digest.de_first_flag_asof}}` einmal von Hand; öffne die `.html` in `outbox/`.
3. `python3 tools/check_kit.py` läuft durch.

## Senden (standardmäßig aus)

`--send` liest nur diese Variablennamen: `DIGEST_SMTP_HOST`, `DIGEST_SMTP_PORT`, `DIGEST_SMTP_USER`, `DIGEST_SMTP_PASSWORD` und `DIGEST_TO`. Es verweigert den Dienst, solange nicht alle fünf gesetzt sind, und nutzt STARTTLS, außer der Host liegt auf deinem eigenen Rechner. Kann es nicht senden (eine Variable fehlt, der Port ist keine Zahl, der Server ist nicht erreichbar), schreibt es eine Zeile, und das Signal ist {{health.exit.failed}}, mit oder ohne `--alert-exit`. Die Werte gehören in deine eigene Umgebung, nie in eine Datei dieses Kits.

## cron (macOS und Linux)

Starte `crontab -e` und füg eine Zeile ein. Schreib den vollen Pfad dieses Ordners zwischen die Anführungszeichen und lass sie stehen: Sie halten einen Ordnernamen mit Leerzeichen zusammen. In einer Crontab muss ein Prozentzeichen als `\%` stehen. Beide Werkzeuge schreiben, was sie ausgeben, nach `outbox/cron.log`.

```
15 7 * * 1-5 cd "/path/to/this/kit" && /usr/bin/python3 -I tools/build_db.py >> outbox/cron.log 2>&1 && /usr/bin/python3 -I tools/daily_digest.py --as-of "$(date +\%F)" >> outbox/cron.log 2>&1
```

cron überspringt einen Lauf, wenn der Rechner schläft (`man launchd.plist`, macOS, 29.11.2026); launchd startet ihn beim nächsten Aufwachen. Auf macOS am 01.12.2026 getestet: Diese Zeile schreibt, mit einer leeren Umgebung ausgeführt, wie cron sie mitgibt, in einem Ordner mit Leerzeichen und Umlaut im Namen, den Morgenbericht und das Protokoll. Nicht geprüft: der cron-Dienst selbst auf macOS (er braucht Vollzugriff auf die Festplatte) und auf Linux.

## launchd (macOS)

Speichere als `~/Library/LaunchAgents/com.example.sivec-digest.plist`, mit dem vollen Pfad dieses Ordners an seinen drei Stellen, und lade sie mit `launchctl load ~/Library/LaunchAgents/com.example.sivec-digest.plist` (`man launchctl` nennt `load` einen veralteten Unterbefehl; er funktioniert noch). Zum Anhalten: `launchctl unload` mit demselben Pfad. Was die Werkzeuge ausgeben, landet in `outbox/cron.log`.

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
    <string>/usr/bin/python3 -I tools/build_db.py &amp;&amp; /usr/bin/python3 -I tools/daily_digest.py --as-of "$(date +%F)"</string>
  </array>
  <key>StandardOutPath</key><string>/path/to/this/kit/outbox/cron.log</string>
  <key>StandardErrorPath</key><string>/path/to/this/kit/outbox/cron.log</string>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>7</integer><key>Minute</key><integer>15</integer></dict>
</dict>
</plist>
```

Auf macOS am 29.11.2026 geprüft: `plutil -lint` akzeptiert die Datei; am 01.12.2026 liest sie sich als Property-Liste, und ihr Befehl läuft. Nicht geprüft: dass launchd sie um 07:15 gestartet hat.

## Windows

Aufgabenplanung mit `py tools\build_db.py` und `py tools\daily_digest.py --as-of <Datum>`, gestartet in diesem Ordner: nicht getestet.

## Zeitplan in Claude Desktop

Claude Code hat in der Desktop-App Zeitpläne, dort „geplante Aufgaben“ genannt. Sie liegen im Code-Tab und brauchen deshalb einen bezahlten Plan, ab Pro (code.claude.com/docs/en/setup und claude.com/pricing, gelesen 30.11.2026). Die Dokumentation sagt am 30.11.2026, eine lokale Aufgabe laufe nur, solange die App offen und der Rechner wach ist ("only fires while the app is open and your computer is awake"); ein Lauf entfällt, wenn der Rechner die Zeit verschläft. Startet die App oder wacht der Rechner auf, schaut Desktop sieben Tage zurück und startet einen Nachholauf für die zuletzt verpasste Zeit. Eine Aufgabe läuft auf deinem Rechner, kann also die beiden Befehle oben in diesem Ordner ausführen. Lokale Aufgaben brauchen Claude Desktop {{claude.desktop_min}} oder neuer (code.claude.com/docs/en/desktop-scheduled-tasks, gelesen 30.11.2026).

## Cloud-Zeitplan in Claude Code und Zeitpläne in Cowork

Stand 30.11.2026 ist der Cloud-Zeitplan in Claude Code (dort „geplante Aufgaben“) eine Research Preview, ab Pro, und läuft höchstens einmal pro Stunde (code.claude.com/docs/en/routines, gelesen 30.11.2026). Er läuft auf der Infrastruktur von Anthropic mit einer neuen Kopie eines Repositorys, sieht also keine Datei auf deinem Rechner: Er kann dein `sivec.db` nicht lesen, solange die Daten nicht auf anderem Weg dorthin kommen. Für eine Firmendatenbank, die eine direkte Verbindung erreicht (`CONNECT.md`, Abschnitt 2), kann auch ein Alarm eine solche Aufgabe starten: per HTTP-POST an den eigenen Endpunkt der Aufgabe mit einem Bearer-Token, wie es die Dokumentation für Alarmsysteme vorschlägt (dieselbe Seite). Dieser Endpunkt läuft unter einem experimentellen Beta-Header, und seine Formate können sich während der Research Preview ändern. Owner in den Plänen Team und Enterprise können geplante Aufgaben für alle Mitglieder abschalten.

Auch Cowork hat geplante Aufgaben, in jedem bezahlten Plan. Sie laufen in der Cloud, auch wenn dein Rechner schläft, mit deinen Connectoren und den Dateien, die in claude.ai liegen; eine Aufgabe mit einem Ordner auf deinem Rechner läuft nur, solange der Rechner wach und Claude Desktop offen ist (support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork, gelesen 30.11.2026). Auch eine Aufgabe in der Cloud erreicht kein `sivec.db` auf deinem Rechner.

Nimm für dieses Kit cron, launchd oder den Zeitplan in Claude Desktop.

## Der Alarm: Signal an den Zeitplan und Betreffzeile

Mit `--alert-exit` gibt `tools/daily_digest.py` dem Zeitplan ein Signal (technisch: seinen Exit-Code), damit jeder Zeitplaner weiß, ob er jemanden wecken soll:

| Signal an den Zeitplan | Bedeutung |
|---|---|
| {{health.exit.calm}} | alles ruhig: jede Tabelle da und aktuell, kein Alarm |
| {{health.exit.failed}} | Skript-Fehler: Der Morgenbericht konnte nicht geschrieben oder gesendet werden (keine Datenbank, ein falsches `--as-of`, eine falsche Option, `--send`, das nicht senden konnte) |
| {{health.exit.flagged}} | Alarm: mindestens ein Segment liegt deutlich unter seinem Üblichen, und die Daten sind in Ordnung |
| {{health.exit.data}} | Daten fehlen: Eine Tabelle fehlt oder ist zu spät, oder es gibt heute kein Urteil; das geht vor {{health.exit.flagged}} |

Ohne `--alert-exit` bleibt das Signal {{health.exit.calm}}, sobald der Morgenbericht geschrieben (und, mit `--send`, gesendet) ist. Die Betreffzeile trägt den schlimmsten Zustand, den Datenstand zuerst: `samples/digest-{{health.stale.sample}}.eml.txt` nennt {{health.stale.missing}} fehlende und {{health.stale.late}} zu späte Tabelle vor dem Alarm und den Alarm als unsicher. Unsicher ist ein Alarm, wenn sein Segment eine Tabelle braucht, die fehlt oder zu spät ist ({{health.flag_needs}}).

## Bei Alarm an Claude übergeben

Zusammengesetzt aus der Dokumentation von Claude Code und von DBHub (beide gelesen 30.11.2026). Auf macOS am 30.11.2026 geprüft: DBHub {{claude.dbhub_version}} mit `tools/dbhub.toml` startet, beantwortet ein SELECT und verweigert ein INSERT. Auf macOS am 01.12.2026 getestet: Das Skript unten fragt, mit einem Platzhalter für `claude`, Claude bei einem Alarm und nur dann, behält die Antwort nur, wenn Claude Erfolg hatte, hört ohne `ANTHROPIC_API_KEY` mit {{health.exit.failed}} auf und nimmt einen Tag als Argument. Nicht ausgeführt: der echte Aufruf `claude -p`; lass ihn einmal von Hand laufen, bevor du ihn planst, am Alarmtag des Kits: `sh alarm.sh {{digest.de_first_flag_asof}}`. Speichere es als `alarm.sh` in diesem Ordner, mit dem vollen Pfad dieses Ordners zwischen den Anführungszeichen:

```
cd "/path/to/this/kit" || exit 1
PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:/usr/bin:/bin"
day="${1:-$(date +%F)}"
/usr/bin/python3 -I tools/build_db.py >> outbox/cron.log 2>&1 || exit 1
/usr/bin/python3 -I tools/daily_digest.py --as-of "$day" --alert-exit >> outbox/cron.log 2>&1
code=$?
if [ "$code" -eq 1 ]; then exit 1; fi
if [ "$code" -ge 2 ]; then
  if [ -z "$ANTHROPIC_API_KEY" ]; then echo "$day: Signal $code, ANTHROPIC_API_KEY ist nicht gesetzt, Claude wurde nicht gefragt" >> outbox/cron.log; exit 1; fi
  { cat prompts/on-alert.md; cat known-causes.md; sed '/^Content-Type: text\/html/,$d' "outbox/digest-$day.eml"; cat notes/*.txt; } | claude -p --bare --mcp-config sivec-mcp.json --allowedTools "mcp__sivec__execute_sql,mcp__sivec__search_objects" --permission-prompts none > "outbox/answer-$day.part" 2>> outbox/cron.log || { echo "$day: claude ist gescheitert, seine Ausgabe steht in outbox/answer-$day.part" >> outbox/cron.log; exit 1; }
  mv "outbox/answer-$day.part" "outbox/answer-$day.md"
fi
exit "$code"
```

und daneben `sivec-mcp.json`, mit dem vollen Pfad dieses Ordners:

```
{
  "mcpServers": {
    "sivec": {
      "command": "npx",
      "args": ["-y", "@bytebase/dbhub@{{claude.dbhub_version}}", "--transport", "stdio", "--config", "/path/to/this/kit/tools/dbhub.toml"]
    }
  }
}
```

Dann eine zweite cron-Zeile, statt der ersten (die Anführungszeichen halten wieder einen Ordnernamen mit Leerzeichen zusammen):

```
15 7 * * 1-5 /bin/sh "/path/to/this/kit/alarm.sh"
```

cron startet mit einem kleinen `PATH`, darum setzt `alarm.sh` einen eigenen: die üblichen Ordner von `claude` und von Node.js, das `npx` zum Start von DBHub braucht. Zeigt `command -v claude` oder `command -v npx` einen Ordner, der nicht in dieser Zeile steht, ergänz ihn dort. Der API-Key: Exportier `ANTHROPIC_API_KEY` in der Umgebung, die cron dem Skript gibt, nie in einer Datei dieses Kits; auf dem Mac kannst du ihn im Schlüsselbund halten und `alarm.sh` nach der `PATH`-Zeile `ANTHROPIC_API_KEY` mit dem Wert exportieren lassen, den `security find-generic-password -s anthropic-api-key -w` ausgibt (nicht getestet).

Was die Teile tun, wie die Hersteller es schreiben (gelesen 30.11.2026):

- `claude -p` lässt Claude Code ohne Dialog laufen, liest stdin und endet bei Erfolg mit 0 ([headless](https://code.claude.com/docs/en/headless)).
- `--bare` ist der dokumentierte Modus für Skripte: Nur Server aus `--mcp-config` verbinden sich, keine Skills und keine Hooks laden, die Anmeldung deines Claude-Plans und der Schlüsselbund werden nie gelesen, darum muss die Variable `ANTHROPIC_API_KEY` in der Umgebung des Skripts gesetzt sein, nie in einer Datei dieses Kits; ohne sie fragt `alarm.sh` nichts und hört auf ([headless](https://code.claude.com/docs/en/headless)).
- Weil kein Skill lädt, trägt die Pipe die Reihenfolge der Arbeit (`prompts/on-alert.md`), die Liste der bestätigten Ursachen (`known-causes.md`), den Textteil des Morgenberichts (das `sed` lässt seine HTML-Kopie weg) und die Transkripte in `notes/` mit. Claude liest die Liste zuerst und schlägt am Ende einen Eintrag vor; ein Mensch bestätigt die Ursache und trägt sie ein.
- `--allowedTools` lässt die zwei Werkzeuge von DBHub ohne Rückfrage laufen; `--permission-prompts none` verweigert alles andere, das fragen würde, für einen Lauf, bei dem niemand zuschaut. Es braucht Claude Code `v2.1.259` oder neuer ([headless](https://code.claude.com/docs/en/headless)).
- DBHub {{claude.dbhub_version}} braucht Node.js {{claude.node_min}} oder neuer. `tools/dbhub.toml` setzt `readonly = true` und nennt `../sivec.db`, gezählt ab dem Ordner der TOML-Datei; fehlt die Datei, hält DBHub beim Start an, statt eine leere Datenbank anzulegen ([DBHub](https://dbhub.ai/config/toml)). Starte es nie mit `--dsn` allein: Diese Verbindung kann auch schreiben.
- Die Datenbank wird jeden Morgen neu aus `data/` gebaut, Claude liest also immer nur eine Kopie. Ein DBHub, das schon läuft, sieht die neuen Tabellen bei seiner nächsten Abfrage.

Dieser Weg braucht deinen Rechner: cron, launchd oder einen Zeitplan in Claude Desktop. Ein Zeitplan in der Cloud erreicht kein `sivec.db` auf deinem Rechner (siehe oben).
