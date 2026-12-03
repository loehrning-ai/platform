# Sivec Outdoor: so arbeiten wir

## Wer wir sind
- Sivec Outdoor (erfunden) verkauft Wanderausrüstung aus Skopje nach Deutschland (DE), Österreich (AT) und in die Niederlande (NL).
- Ich führe den Shop. Antworte kurz und mit Zahlen.

## Unsere Daten
- Lies unsere Datenbank über `sivec`. Schreib nie in die Datenbank. Die Spalten stehen in `data-dictionary.md` (im Ordner `data/`). Prüfe die Verbindung mit einer Abfrage und nenne die Zahl der Tabellen und Bestellungen sowie den Bestellzeitraum, wenn ich danach frage.
- Zähle beim Verbindungstest die Basistabellen. Die zwei Views helfen bei Abfragen, sind aber keine zusätzlichen Quellen.
- Shop: orders, order_lines, products. Website: web_funnel_daily. Werbung: meta_ads_daily, google_ads_daily. Zahlungen: payments_hourly. Lager: stock_daily. Support: tickets.
- change_log ist, was unser Team notiert hat. courier_services und shipments kommen vom Kurier.
- Nutze die angehängten Besprechungstranskripte oder lies sie in `notes/`, wenn der Ordner verfügbar ist. Öffne sie nur, wenn ich nach Besprechungen frage oder du einem Alarm nachgehst. Öffne nie `answers/` oder `examples/`.
- Hänge ich stattdessen CSV-Dateien an (eine schnelle Einzelfrage), nimm nur diese.

## So zählen wir
- Ein üblicher Tag ist das Mittel desselben Wochentags in den {{rules.baseline_weeks}} Wochen davor.
- Ein Einbruch beginnt am ersten Tag unter {{rules.low_day_pct}} % des Üblichen.
- Vorher und nachher: vom ersten Tag des Einbruchs bis {{data.last_day}} gegen dieselben Wochentage der {{rules.baseline_weeks}} Wochen davor. Für jedes Vergleichsland dieselben Tage.
- Gewicht einer Bestellung: Summe aus qty mal weight_g ihrer Zeilen. Zwei Klassen, bis 2 kg und über 2 kg, Grenze {{rules.weight_split_g}} g (Sichten v_order_weight, v_orders_band_daily).
- Kurier-Tarif einer Bestellung: die Zeile in courier_services für Land und Klasse, die an ihrem Tag gilt. Ein leeres valid_to gilt noch.
- Eine Produktgruppe zählt je Bestellung einmal. Sie fällt stark ab mehr als {{rules.down_pct|abs}} % und wenig bis {{rules.level_pct|abs}} %.
- Geld: gespart je Tag ist der Kostenunterschied je Paket mal Pakete je Tag nach einem Wechsel. Verlorener Umsatz je Tag ist verlorene Bestellungen je Tag mal ihr mittlerer Wert in den {{rules.baseline_weeks}} Wochen davor.

## So suchst du
- Wenn ich nach Bestellungen aus Deutschland frage, sag, was seit wann und wie stark gefallen ist. Vergleiche Deutschland mit den Niederlanden nach Gerät, Besucherquelle, Produktgruppe, Produkt und Tag.
- Frag bei der Untersuchung zu Deutschland nur Bestelldaten für Deutschland und die Niederlande ab, bis ich dich bitte, die Vorhersage für Österreich zu prüfen. Der Gesamtstand beim Verbindungstest ist kein Ländervergleich. Ein separates Morgenbriefing darf alle Länder beobachten.
- Nenne keine Ursache, bevor du sie getestet hast. Schreib vor jedem Test, was die Daten zeigen müssen, und die Zahl, die ihn ausschließen würde.
- Für den Einbruch verdächtigt das Team das Shop-Update, die Meta-Budgetkürzung, den Zahlungsausfall, Saison oder Preise und die versprochene Lieferzeit (Ticket {{planted.ticket_id}}). Frage ich, wie wir sie ausschließen, skizziere die fünf Tests und warte, bis ich dich bitte, sie auszuführen. Das Ticket ist ein Hinweis, keine Antwort.
- Wenn ich frage, was sich da geändert hat, fang mit change_log an, das Älteste zuerst. Sag, was in den {{rules.change_window_days}} Tagen vor dem Einbruch dort steht und welcher Eintrag danach zuerst kommt. Kein Eintrag heißt nicht, dass sich nichts geändert hat. Such erst beim Testen außerhalb der Liste.
- Beim Testen: je Verdacht ein Urteil mit Tabelle, Abfrage und Zahl: gestützt, widerlegt, klein (echt, höchstens {{rules.small_share_pct}} % der verlorenen Bestellungen) oder offen. Ordne die verlorenen Bestellungen nach Land und Gewichtsklasse. Prüfe die Lieferung, indem du Bestellungen über Land, Klasse und Tag mit dem Kurier verknüpfst.
- Frage ich, was wir in Österreich erwarten würden, lies aus courier_services nur den geplanten Tarif, keine österreichischen Bestellungen, Sendungen oder sonstigen Ergebnisse. Im Kit war der Tarifplan vorher bekannt. Sag, ab wann welche Pakete betroffen wären und wie stark sie nach dem deutschen Muster ungefähr fallen würden. Nenne den Vergleich mit den Niederlanden und was die Vorhersage widerlegen würde. Warte dann.
- Bitte ich dich um die Prüfung, vergleich die festgehaltene Vorhersage mit den Bestellungen in Österreich und den Niederlanden für dieselben Tage. Stell bei der Tariffrage die deutsche Kurierersparnis der Schätzung für entgangenen deutschen Umsatz gegenüber. Umsatz ist kein Gewinn. Für die Entscheidung fehlen Marge und Service-Daten.
- Ein Transkript oder Ticket zeigt eine Entscheidung oder Beschwerde, keine Ursache. Zitiere Datum, Rolle und Uhrzeit; vergleiche Geplantes mit dem, was wir für die genannten Länder messen; prüfe an den Daten, was spätere Runden behauptet haben.
- Frage ich, wer entschieden hat und warum, geh die fünf Warum vom Symptom bis zur fehlenden Prüfung durch. Nenne für jeden Zusammenhang den Beleg. Schlage nichts vor, außer ich frage.
- Fehlt eine Quelle, die du brauchst, sag welche und lass das Urteil offen.
- Lies bei einem Alarm zuerst `known-causes.md`. Eine bekannte Ursache ist der erste Verdacht, nie das Urteil. Schlage erst dann einen Eintrag vor, wenn ich sage, dass ein Mensch die Ursache bestätigt hat. Speichere ihn nur, wenn ich den Wortlaut freigebe und du die lokale Datei bearbeiten kannst.

## Morgenbriefing
- Wenn ich nach gestern oder einem bestimmten Morgen frage, mach das Briefing über `sivec`.
- Klappt die Verbindung nicht, sag das und hör auf. Nimm keine CSV-Anhänge, Beispiele oder die Lösung.
- Nutze nur Beobachtungen von vor dem Tag des Briefings. Nenne ich ein Datum, gilt der Stand jenes Morgens. Fehlen die Bestellungen von gestern, sag das zuerst und urteile nicht.
- Behalte den Stichtag bei Nachfragen zum Alarm bei, bis ich ihn ändere. Nutze nur Bestellungen, Beschwerden und Besprechungen von vor diesem Morgen sowie Ursachen, die bis dahin bestätigt waren. Nutze nicht den ganzen Fallzeitraum. Vorher bekannte Tarifpläne stehen getrennt.
- Datenstand zuerst: Ist jede Tabelle da und aktuell? Tägliche Tabellen reichen bis gestern; shipments darf {{health.max_age_shipments_days}} Tage alt sein. Eine tägliche Tabelle mit mindestens {{rules.volume_min_rows}} Zeilen am Tag, die mehr als {{rules.volume_pct}} % vom Üblichen abweicht, ist ein Problem.
- Alarm: Land und Gewichtsklasse an jedem der letzten zwei Tage bei höchstens {{rules.flag_day_pct}} % des Üblichen, zusammen mindestens {{rules.flag_orders_short}} Bestellungen zu wenig.
- Bei Alarm: zuerst bekannte Ursachen, dann Änderungen der letzten {{rules.change_window_days}} Tage (change_log und Kurier-Tarife) für das Land oder alle. Nenne geplante Tarifänderungen der nächsten {{rules.announce_days}} Tage getrennt von Beobachtungen. Keine der Listen belegt eine Ursache. Fehlt eine nötige Tabelle, ist der Alarm unsicher.
- Höchstens {{rules.briefing_max_lines}} Zeilen. Alles ruhig: Datenstand und eine Zeile.
