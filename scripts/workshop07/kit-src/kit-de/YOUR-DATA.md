# Für deine Daten

Was du am Montag in etwa einer Viertelstunde einrichtest, in jedem Claude-Plan (Produktfakten gelesen am {{claude.read|date}}). Nimm Exporte ohne Namen, Mailadressen oder Telefonnummern: Zahlen je Tag reichen.

1. Eine Zahl, eine Frage. Zum Beispiel Bestellungen je Tag und „Warum sind sie seit dem 3. März gefallen?“.
2. Exportier 2 bis 4 Quellen als CSV, jede mit einer Spalte für den Tag, für die Tage des Einbruchs und die {{rules.baseline_weeks}} Wochen davor: deine Bestellungen (Tag, Land oder Kanal, Produkt), deine Änderungsliste (Datum und was sich änderte; führst du keine, fang jetzt eine in einer Tabelle an) und jede Liefer- oder Preistabelle mit einem Gültig-ab-Datum. Bis zu {{claude.chat_files}} Dateien passen in einen Chat.
3. Leg ein neues Projekt an und füg diese vier Regeln als Anweisungen ein. Es ist `project-instructions.md` aus diesem Kit ohne die Teile, die zum Fall Sivec gehören, dazu die Zählregel für deine eigenen Tage:

   1. Nutze nur die Dateien in diesem Chat und im Projektwissen. Fehlt eine Datei, sag, welche.
   2. Vorhersage zuerst: Schreib vor jeder Abfrage, die einen Verdacht prüft, was die Daten zeigen müssen, wenn er stimmt, und eine Zahl, die ihn ausschließen würde.
   3. Gib zu jedem Befund über die Daten Tabelle, Abfrage, Zahl und ein Urteil an: gestützt, widerlegt, klein oder offen. Ein Transkript zeigt eine Entscheidung, keine Ursache.
   4. Miss jeden Tag an seinem Üblichen, dem Mittel desselben Wochentags in den {{rules.baseline_weeks}} Wochen davor. Erster Tag des Einbruchs ist der erste Tag unter {{rules.low_day_pct}} % seines Üblichen.

   Dann schalte den Skill `ursachen-pruefen` ein (Schritte in `METHODS.md`). Der Skill hält die Methode: zuerst das Problem, dann die Änderungen, Verdächtige mit je einer Vorhersage, die Tests und den Beweis an zurückgehaltenen Daten.
4. Häng deine Dateien an einen Chat im Projekt und füg ein:

   Meine Kennzahl „<Name>“ fällt seit <Tag>. Nutze den Skill ursachen-pruefen. Beschreib zuerst das Problem aus den angehängten Dateien und liste jede Änderung mit Datum, dann die Verdächtigen, jeden mit Vorhersage und der Zahl, die ihn ausschließen würde. Hör dann auf und warte auf mich, bevor du testest.

5. Dein Morgen-Check: Häng in einem neuen Chat `METHODS.md` an und füg `prompts/own-morning-check.md` ein. Claude stellt fünf Fragen zu deinen Quellen, nur in Worten, und schreibt die Prüfungen für jeden Morgen. Damit er jeden Morgen läuft: ein Zeitplan in Claude Desktop ab Pro, der nur läuft, solange die App offen und der Rechner wach ist; sonst cron oder launchd für den Morgen-Check allein (`SCHEDULING.md`).
6. Kopier `known-causes.md` ins Projektwissen des neuen Projekts, behalte Regeln und Format und lass „Einträge“ leer. Trag eine Ursache erst ein, wenn ein Mensch sie bestätigt hat.
