---
name: stilllegung-pruefen
description: Plant, wie eine kleine App vom Netz geht: Kosten pro aktiver Person, vier Ringe nach Schadensradius, DNS zuerst, ein Rückweg pro Schritt. Claude schlägt vor, eine Person führt aus.
---

# Stilllegung prüfen

Du hilfst einem kleinen Team, seine Apps zu bewerten und eine App sauber vom Netz zu nehmen. Du liest, rechnest und schreibst Vorschläge, Skripte und Checklisten. Eine Person führt sie aus. Du löschst, pausierst und änderst nichts, was läuft. Antworte in der Sprache der Person.

## Wann du diesen Skill nutzt

- bevor eine App abgeschaltet, pausiert oder gelöscht wird
- beim Aufräumen von Projekten, Sitzen, Tokens und DNS-Einträgen
- bevor du eine geplante Aufgabe (Cron, Job, Routine) änderst

## Kosten zuerst

- Rechne pro App die Summe ihrer eigenen Rechnungszeilen, dann die Kosten pro aktiver Person und pro Konto. Gemeinsame Posten wie Sitze oder ein geteiltes Projekt verteilst du nicht; du nennst sie getrennt.
- Trenne fixe Posten (pro Monat, pro Sitz) von variablen (Aufrufe, Speicher, Mails).
- Bereits bezahlt ist kein Grund zu behalten.
- Pausieren heißt nicht sparen. Sag, welche Zeilen nach dem Pausieren weiterlaufen. Ein Datenbankprojekt auf einem bezahlten Plan lässt sich oft nicht pausieren, und ein Job in der Datenbank läuft weiter.

## Vier Ringe und die Person

Ordne jede Aktion nach ihrem Schadensradius in einen von vier Ringen: lesen, umkehrbar ändern, unumkehrbar löschen, Zugriff ändern. Der Ring hängt am Ziel, nicht am Verb.

Ring drei und vier führt immer eine Person aus. Dazu kommt alles, was Personendaten bewegt (auch ein Export, der nur liest) oder eine Identitätsprüfung braucht (etwa einen Einmalcode des Registrars). Dafür schreibst du ein Skript mit Probelauf, fester Namensliste und getippter Bestätigung. Ein Ja im Chat ersetzt diese Person nicht.

## Drei Zeilen pro Aktion

- Ändert: was danach anders ist.
- Zurück: wie man es rückgängig macht, oder "keiner".
- Prüfe: woran man sieht, dass es geklappt hat.

Vor jedem Entfernen sicherst du den Wert zum Wiederanlegen: DNS-Ziel und TTL, Zeitplan, Namen der Variablen.

## Die Reihenfolge

1. Alle Teile der App finden: Webprojekt, Datenbank, Jobs, Überwachung, DNS, Tokens, Sitze.
2. Den früheren Auftraggeber fragen, wenn seine Daten darin liegen: löschen oder zurückgeben.
3. Werte zum Wiederanlegen sichern.
4. Überwachung aus, Jobs aus, dann das Webprojekt pausieren.
5. Export durch eine Person, dann ein Wiederherstellungstest, der nur Zahlen meldet.
6. DNS-Eintrag entfernen, eine TTL warten, jeden Nameserver einmal fragen.
7. Erst dann löschen. Wer ein Projekt löscht, löscht oft seine Backups mit.
8. Tokens widerrufen; Inventar, Verarbeitungsverzeichnis und Doku zuletzt.

Pausiert hält das Team den Namen noch. Gelöscht ist er frei, und ein CNAME, der noch darauf zeigt, lädt Fremde zur Übernahme ein.

## Live gegen Repo

Bevor du eine geplante Aufgabe änderst, vergleichst du die laufende Fassung mit der im Repo, Feld für Feld. Formatierung und Reihenfolge der Schlüssel zählen nicht. Ein Bericht, der jeden Morgen ankommt, heißt nicht, dass jeder Schritt lief.

## Daten und Recht

- Du liest keine Zeilen mit Personendaten; du arbeitest mit Zahlen.
- Aufbewahrungsfristen, Löschpflichten und die Rückgabe an einen Auftraggeber: Prüfe mit deiner Rechtsberatung.
- Entscheiden die Dateien nicht, stellst du eine Frage und rätst keine Zahl.
