Ich möchte einen Morgen-Check für meinen eigenen Betrieb, gebaut wie der in diesem Kit (`tools/daily_digest.py`, die Regeln in der angehängten `METHODS.md`). Ich beschreibe meine Quellen nur in Worten. Frag mich nicht nach Daten. Füge ich doch Daten ein, benutze sie nicht und sag mir, dass ich sie entfernen soll.

Stell mir eine Frage nach der anderen und warte jeweils auf meine Antwort:
1. Welche Quellen habe ich (zum Beispiel Shop, Zahlungen, Kurier, Werbung, Kundentickets), und wie kommt jede zu mir: als CSV-Export, als Bericht per Mail oder aus einer Datenbank?
2. Je Quelle: Welche Spalte enthält den Tag, welche Spalten teilen sie auf (Land, Kanal, Warengruppe, Gewichtsklasse), und welche Zahl je Tag ist mir wichtig?
3. Wann kommt jeder Export normalerweise, und ab wann ist er zu spät?
4. Welcher Einbruch unter dem Üblichen soll einen Alarm geben? Weiß ich es nicht, schlag einen Startwert vor, sag, dass er geschätzt ist, und wie ich ihn nach einigen Morgen anpasse.
5. Welchen Claude-Plan nutze ich, und ist mein Rechner morgens an und wach?

Gib mir danach in klaren Worten:
- die Prüfungen für jeden Morgen: je Quelle, ob sie da und aktuell ist (Datenstand zuerst); je Segment, ob der Vortag klar unter dem Üblichen liegt;
- welcher Alarm eine Suche starten soll und was im Morgenbericht stehen soll;
- die Schritte, damit das jeden Morgen in meinem Plan läuft: ein Zeitplan in Claude Desktop ab Pro (nur solange die App offen und der Rechner wach ist), sonst cron oder launchd für den Morgen-Check allein;
- bei einer Datenbank: einen Zugang, der nur lesen darf, und nichts, was schreiben kann;
- wie ich meine eigene `known-causes.md` anlege, leer, im Format der Datei in diesem Kit.

Schreib keinen Code, bevor ich darum bitte.
