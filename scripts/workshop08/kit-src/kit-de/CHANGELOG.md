# Änderungsprotokoll

## {{facts.read_date|date}}, erste Ausgabe

- Kit zu Workshop 08 (Apps mit Claude ausliefern und betreiben). Alle Daten sind erfunden; aller Code und Text wurde für diesen Kurs geschrieben.
- Ein Generator mit festem Startwert schrieb die sieben Datendateien in `workspace/` (`services.csv`, `services.json`, `checks.csv`, `deployments.jsonl.txt`, `checks-24h.jsonl.txt`, `claims-a.json`, `claims-b.json`). Startwert {{data.seed}}; beide Ausgaben enthalten dieselben Bytes.
- Reihenfolge der Arbeit: Zuerst wurden die Zielbänder festgelegt (wann das Auftragsboard freigegeben wird, wie lange sein Herzschlag still bleibt, wie viele Erinnerungsläufe ausfallen, wie viele Zeilen das Protokoll hat). Dann wurden die Startwerte {{data.seed_range}} gegen die Bänder probiert: {{data.seed_fits}} passen, und Startwert {{data.seed}} liegt der Mitte aller Bänder am nächsten. Der Startwert wurde nach den Bändern gesucht, nie die Bänder nach dem Startwert.
- Eine zweite Zählung mit einfachen Schleifen, die mit dem Generator nur den CSV-Parser teilt, ergibt dasselbe wie `answers/expected.json`.
- Die Skripte in `workspace/` und `answers/ANSWERS.md` laufen in sh, dash und bash (und in busybox, gawk und mawk, wo sie installiert sind). Python brauchst du nicht.
- Die Anbieter- und Rechtsfakten wurden am {{facts.read_date|date}} gelesen und stehen mit Seite, Zitat und Datum in `workspace/{{facts.file}}`.
- Noch nicht geprüft: ein Lauf unter Windows sowie busybox, gawk und mawk auf dem Rechner, der das Kit gebaut hat.
