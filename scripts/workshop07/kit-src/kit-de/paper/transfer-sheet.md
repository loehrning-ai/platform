# Übertragungsbogen

Ein A4 für deinen eigenen Fall. Nimm einen erfundenen oder anonymisierten Fall und nur Zahlen: keine Namen, keine Bestellzeilen. Das Sivec-Beispiel steht neben jedem Feld.

## Eine Zahl, die sich bewegt hat

Deine: ______

Sivec: Die deutschen Bestellungen je Tag fielen von {{problem.de_per_day_base}} auf {{problem.de_per_day_after}} (`problem.de_per_day_base`, Zeile {{line:problem.de_per_day_base}}).

## Die zwei Quellen, die du zuerst verbinden würdest

Deine: ______ und ______

Sivec: die Bestellungen und die Kurierdienste, verbunden über Land, Gewichtsklasse und Datum.

## Eine Änderung, die du ab jetzt eintragen würdest

Deine: ______

Sivec: jede Änderung bei Kurier oder Vertrag, mit ihrem Gültig-ab-Datum, im Änderungsprotokoll (`log.courier_rows` war {{log.courier_rows}}).

## Dein Satz

Wenn ______ die Ursache ist, muss ______ ab ______ um ______ fallen, und ______ darf sich nicht bewegen.

Sivec: Wenn der Kurierwechsel die Ursache ist, müssen die deutschen Bestellungen über 2 kg ab {{courier.de_heavy_valid_from}} um etwa {{join.de_heavy_change_pct}} % fallen, und die deutschen Bestellungen bis 2 kg dürfen sich nicht bewegen.
