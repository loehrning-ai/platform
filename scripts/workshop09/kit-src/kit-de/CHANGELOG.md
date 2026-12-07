# Änderungen

## 2026-12-06

- Erste Fassung. Birkenhof Software UG ist erfunden, ein Jahr nach Workshop 08: fünf Leute, {{kit.app_count|word}} Apps, eine Rechnung im Monat.
- Die Dateien in `workspace/` macht ein Generator mit festem Startwert (Seed {{data.seed}}): Rechnung und Nutzung für {{data.bill_month}}, das Inventar vom {{data.inventory_day|date}}, {{kit.action_count|word}} Aktionen, {{rows.steps}} gemischte Schritte, zwei Konfigurationen der geplanten Aufgabe nachtlauf und ihr Herzschlag.
- Die Bänder für jede Zahl standen fest, bevor ein Seed gesucht wurde. Gesucht wurde von {{data.seed_from}} bis {{data.seed_to}}; {{data.seed_fits}} Seeds passten, genommen wurde der erste.
- Eine zweite Zählung, die nur den CSV-Leser mit dem Generator teilt, rechnet jeden Wert in `answers/expected.json` aus den Dateien nach.
- Alle Preise sind erfunden und entsprechen keinem Listenpreis eines Anbieters. Alle Adressen enden auf .example.
- Fakten mit Datum: `workspace/{{facts.file}}`, gelesen am {{facts.read_date|date}}.
