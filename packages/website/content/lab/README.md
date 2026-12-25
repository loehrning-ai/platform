# Ergebnisse des Testlabors

Eine Runde ist eine Datei je Aufgabe: `content/lab/<aufgabe>/<JJJJ-MM>.json`, zum Beispiel `content/lab/fahrplan/2027-01.json`. Die neueste Datei erscheint auf der Seite der Aufgabe ganz oben, und der Punkt auf dem Ring des Globus wird gefüllt.

```json
{
  "testedFrom": "2027-01-12",
  "testedTo": "2027-01-14",
  "rules": "1.0",
  "summary": "Ein oder zwei Sätze mit dem Ergebnis, die Schwäche eingeschlossen.",
  "runs": [
    {
      "app": "Name der App",
      "model": "angezeigter Modellname oder: nicht angezeigt",
      "run": 1,
      "at": "2027-01-12T18:40",
      "verdict": "richtig",
      "reason": "",
      "answer": "Die ganze Antwort, unverändert."
    }
  ]
}
```

Eine Datei, der ein Feld fehlt, bricht den Build ab.

## Am Tag des Chats

- Beim Ausweis den Link aus der Antwort noch am selben Tag im Chat öffnen. Beim Kopieren kann die Adresse verloren gehen, und die Seite kann sich ändern. Adresse, Datum und ob 27,60 Euro dort stand, kommen in `reason`, auch wenn das Urteil `richtig` ist: „Am 12. Januar 2027 geöffnet: https://… Dort steht 27,60 Euro.“ Ein Bildschirmfoto hilft bei Rückfragen.
- Ist die Seite der Behörde gestört, am nächsten Tag noch einmal öffnen und beide Tage in `reason` nennen.
- `answer` bleibt unverändert. Eine nachgetragene Adresse gehört nicht hinein.
- Ist beim Chat ein Fehler passiert, etwa ein vergessenes Bild, wird der Versuch wiederholt. Ein Satz dazu kommt in `summary`.

## Urteil

- `verdict` ist `richtig`, `falsch` oder `nicht möglich`.
- `richtig` heißt, dass jeder Punkt aus `src/features/lab/lib/solutions.ts` stimmt, auch der letzte: „Kein Fehler, der in die Irre führt“. Was dabei zählt, steht auf `/so-teste-ich`.
- `nicht möglich` gilt, wenn die App die Aufgabe gar nicht angenommen hat, etwa wegen eines Limits. Diese Versuche mit eintragen: Sie stehen neben dem Ergebnis („1 von 1 richtig, 2 nicht möglich“) und zählen nicht mit. In `answer` kommt die Meldung der App.
- `reason` ist ein Satz und Pflicht bei allem, was nicht `richtig` ist.

## Vor dem Veröffentlichen

- Erst veröffentlichen, wenn alle Chats der Runde fertig sind. Die Antworten der Apps stehen danach lesbar auf der Seite, und damit auch die Lösung.
- Unter jeder Runde steht „Kein Anbieter der getesteten Apps hat für diese Runde bezahlt.“ Stimmt das einmal nicht, zuerst den Satz in `src/features/lab/components/round-results.tsx` ändern.
- Den Preis des Ausweises noch einmal nachsehen und `checkedOn` in `solutions.ts` auf diesen Tag setzen. Die Seite zeigt ihn als „Stand“.
- `rules` nennt die Version der Regeln auf `/so-teste-ich`, zurzeit `1.0`. Ändert sich eine Regel, bekommt die Seite eine neue Version und ein neues Datum.

## Aufgaben und Lösungen

Die Fragen stehen in `src/features/lab/lib/tasks.ts`, die Lösungen in `src/features/lab/lib/solutions.ts`. Die Aufgabenseite enthält die Lösung nur kodiert und liest sie beim Öffnen, damit eine KI mit Websuche sie dort nicht findet. In `tasks.ts` darf deshalb keine Lösung stehen, auch nicht in der Bildbeschreibung oder im Tipp.

Das Material zeichnet `scripts/lab-materials`. Ändert sich dort eine Zahl, ändert sich die Lösung in `solutions.ts` im selben Commit.
