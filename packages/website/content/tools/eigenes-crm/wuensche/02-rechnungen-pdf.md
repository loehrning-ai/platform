# Rechnungen als PDF ablegen
> Ich will bei jedem Kunden Rechnungen als PDF ablegen und wiederfinden.

## Worauf es ankommt
- Die Dateien liegen in `daten/rechnungen/`, in der Datenbank steht nur der Verweis. Der Dateiname kommt von der App, nie vom Hochladenden.
- Die App nimmt nur Dateien an, die wirklich PDF sind, und höchstens 10 MB.
- Die tägliche Sicherung kopiert bisher nur die Datenbank. Der neue Ordner muss mit hinein.
- Das ist eine Ablage zum Nachsehen. Die Buchhaltung und die Originale bleiben, wo sie sind.

## So siehst du, dass es geht
- Du legst ein PDF bei einem Kunden ab, startest die App neu und öffnest es wieder. Ein umbenanntes Bild lehnt sie ab.
---
# File invoices as PDF
> I want to file invoices as PDF with each customer and find them again.

## What matters
- The files are kept in `daten/rechnungen/`, the database only holds the reference. The app chooses the file name, never the person uploading.
- The app only accepts files that really are PDF, up to 10 MB.
- The daily backup only copies the database so far. The new folder has to be included.
- This is a place to look things up. Accounting and the originals stay where they are.

## How to see that it works
- You file a PDF with a customer, restart the app and open it again. It refuses a renamed picture.
