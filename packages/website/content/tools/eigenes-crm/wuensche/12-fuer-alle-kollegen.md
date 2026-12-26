# Für alle Kollegen, auf Google Cloud
> Stell das CRM auf Google Cloud Run, sodass alle Kollegen es mit ihrem Firmenkonto öffnen können und sonst niemand.

## Worauf es ankommt
- Cloud Run hat keine bleibende Festplatte: Was die App dort speichert, ist beim nächsten Neustart weg. Die Datenbank zieht deshalb nach Cloud SQL für PostgreSQL um.
- Die Abfragen sind für SQLite geschrieben, Datumsangaben wie `julianday` heißen in PostgreSQL anders. Erst übersetzen, dann beide Datenbanken dieselben Fragen beantworten lassen und die Antworten vergleichen.
- Hinein kommt nur, wer sich mit dem Firmenkonto anmeldet: Identity-Aware Proxy einschalten und `--no-allow-unauthenticated` setzen. Freigegeben wird eine Gruppe, keine Liste einzelner Leute.
- Cloud Run, Cloud SQL und die Sicherungen liegen in derselben Region in der EU, zum Beispiel Frankfurt (`europe-west3`).
- In der Cloud hört die App auf `0.0.0.0` und dem Port aus `PORT`, und statt `localhost` gilt die neue Adresse. Diese beiden Prüfungen in `programm/server.mjs` werden angepasst, nicht gelöscht.
- Passwörter liegen im Secret Manager. Cloud SQL kostet jeden Monat Geld, auch wenn niemand die App benutzt. Lass dir die Kosten vorher ausrechnen.

## So siehst du, dass es geht
- Mit dem Firmenkonto öffnet sich die App. In einem privaten Fenster mit einem fremden Konto nicht.
- Du änderst einen Kunden, stellst die App neu bereit, und die Änderung ist noch da.

## Nachlesen
- [Dateien auf Cloud Run](https://docs.cloud.google.com/run/docs/container-contract#filesystem), [Cloud Run mit Cloud SQL verbinden](https://docs.cloud.google.com/sql/docs/postgres/connect-run), [Identity-Aware Proxy für Cloud Run](https://docs.cloud.google.com/run/docs/securing/identity-aware-proxy-cloud-run) und [Secrets auf Cloud Run](https://docs.cloud.google.com/run/docs/configuring/services/secrets), geprüft am 26. Dezember 2026
---
# For all colleagues, on Google Cloud
> Put the CRM on Google Cloud Run so that all colleagues can open it with their company account and nobody else can.

## What matters
- Cloud Run has no lasting disk: whatever the app saves there is gone after the next restart. The database therefore moves to Cloud SQL for PostgreSQL.
- The queries are written for SQLite, and dates such as `julianday` work differently in PostgreSQL. Translate them first, then let both databases answer the same questions and compare the answers.
- Only people who sign in with the company account get in: turn on Identity-Aware Proxy and set `--no-allow-unauthenticated`. Give access to a group, not to a list of people.
- Cloud Run, Cloud SQL and the backups are in the same region in the EU, for example Frankfurt (`europe-west3`).
- In the cloud the app listens on `0.0.0.0` and the port from `PORT`, and the new address replaces `localhost`. These two checks in `programm/server.mjs` are adapted, not removed.
- Passwords are kept in Secret Manager. Cloud SQL costs money every month, even if nobody uses the app. Have the cost worked out first.

## How to see that it works
- The app opens with the company account. In a private window with another account it does not.
- You change a customer, deploy the app again, and the change is still there.

## Read more
- [Files on Cloud Run](https://docs.cloud.google.com/run/docs/container-contract#filesystem), [Connect Cloud Run to Cloud SQL](https://docs.cloud.google.com/sql/docs/postgres/connect-run), [Identity-Aware Proxy for Cloud Run](https://docs.cloud.google.com/run/docs/securing/identity-aware-proxy-cloud-run) and [Secrets on Cloud Run](https://docs.cloud.google.com/run/docs/configuring/services/secrets), checked on 26 December 2026
