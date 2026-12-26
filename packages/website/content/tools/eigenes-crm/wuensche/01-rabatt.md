# Neues Feld Rabatt
> Ich will bei jedem Angebot einen Rabatt in Prozent eintragen, höchstens 15.

## Worauf es ankommt
- Das Feld kommt in eine neue Datei in `programm/schema/`, die vorhandenen Angebote behalten ihren Betrag.
- Entscheide vorher: Zeigt die Spalte den Betrag mit oder ohne Rabatt? Beides nebeneinander ist am klarsten.
- Mehr als 15 weist die App beim Speichern ab, mit einem Satz, der den Grund nennt.

## So siehst du, dass es geht
- Ein Angebot über 1.000 Euro mit 10 Prozent zeigt 900 Euro, und 20 Prozent nimmt die App nicht an.
---
# New field: discount
> I want to enter a discount in percent for every offer, 15 at most.

## What matters
- The field goes into a new file in `programm/schema/`. Existing offers keep their amount.
- Decide first whether the column shows the amount with or without the discount. Showing both is clearest.
- The app refuses anything above 15 when saving and says why.

## How to see that it works
- An offer for 1,000 euros with 10 percent shows 900 euros, and the app does not accept 20 percent.
