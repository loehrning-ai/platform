# Ursachenbogen

Ein A4 für den Raum. Schreib darauf, bevor Claude antwortet; prüf danach an der Zeile von `answers/expected.json`, die das Feld nennt. Prüf die Zahl, nicht den Wortlaut.

## Feld 0, vor dem Fall

Mein erster Verdacht: Die Ursache liegt in ______ (eine Quelle).

Prüfung am Ende: `cause.source`, answers/expected.json, Zeile {{line:cause.source}}.

## Feld 1, nach Schritt 3

Quelle der Ursache: ______

Diese Zahl würde mich widerlegen: ______

Prüfung nach Schritt 4: `cause.source`, Zeile {{line:cause.source}}.

## Streifen S1 bis S4, je ein Wort, bevor Claude antwortet

| Streifen | Das schreibst du | Prüfung |
| --- | --- | --- |
| S1, Schritt 1 | erster tiefer Tag: ______ | `problem.first_low_day`, Zeile {{line:problem.first_low_day}} |
| S2, Schritt 2 | erste danach eingetragene Änderung: ______ | `log.first_after`, Zeile {{line:log.first_after}} |
| S3, Schritt 3 | dieser Verdacht hält: ______ | `test.supported`, Zeile {{line:test.supported}} |
| S4, Schritt 4 | größter Verlust im Pareto: ______ | `pareto.top_segment`, Zeile {{line:pareto.top_segment}} |

## Feld 2, vor Schritt 5

Österreich fällt ab ______ (Tag).

Die Niederlande fallen: ja / nein

Prüfung: `prediction.at_first_low_day`, Zeile {{line:prediction.at_first_low_day}}; `prediction.nl_falls`, Zeile {{line:prediction.nl_falls}}.
