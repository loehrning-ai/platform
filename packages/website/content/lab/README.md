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

- `verdict` ist `richtig`, `falsch` oder `nicht möglich`. Das letzte gilt, wenn die App die Aufgabe nicht angenommen hat, etwa wegen eines Limits. Solche Durchgänge werden gezeigt, aber nicht gezählt.
- `reason` ist ein Satz und Pflicht bei allem, was nicht `richtig` ist.
- Eine Datei, der ein Feld fehlt, bricht den Build ab.

Das Material zeichnet `scripts/lab-materials`. Ändert sich dort eine Zahl, ändert sich die Lösung in `src/features/lab/lib/tasks.ts` im selben Commit.
