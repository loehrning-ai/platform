# Ursachenbogen

Ein Blatt für heute. Schreib jede Antwort auf, bevor Claude antwortet. Danach schaust du in der Lösung (answers/expected.json) in der Zeile nach, die beim Feld steht. Es zählt die Zahl, der Wortlaut ist egal.

## Dein erster Verdacht, vor dem Fall

Ich vermute die Ursache in dieser Quelle: ______

Lösung am Ende: Zeile {{line:cause.source}}.

## Schritt 1: Problem beschreiben

Erster Tag des Einbruchs: ______

Lösung: Zeile {{line:problem.first_low_day}}.

## Schritt 2: Änderungen

Erste Änderung danach in der Änderungsliste: ______

Lösung: Zeile {{line:log.first_after}}.

## Schritt 3: Dein Verdächtiger

Diese Quelle verdächtige ich: ______

Diese Zahl würde ihn ausschließen: ______

Lösung nach Schritt 4: Zeile {{line:cause.source}}.

## Schritt 4: Test

Dieser Verdacht hält dem Test stand: ______ (Lösung: Zeile {{line:test.supported}})

Hier liegt der größte Verlust (Pareto): ______ (Lösung: Zeile {{line:pareto.top_segment}})

## Schritt 5: Deine Vorhersage

Österreich fällt ab ______ (Tag).

Die Niederlande fallen auch: ja / nein

Lösung: Zeile {{line:prediction.at_first_low_day}} (Österreich), Zeile {{line:prediction.nl_falls}} (Niederlande).

## Tag der Entscheidung, nach den Transkripten

Die Besprechung hat den günstigeren Kurier-Tarif beschlossen am: ______

Lösung: Zeile {{line:notes.decision_date}}.
