# Bekannte Ursachen

Claude liest diese Datei bei jedem Alarm zuerst (`prompts/on-alert.md` und der Skill `ursachen-pruefen`). Ein Eintrag ist eine Ursache, die ein Mensch mit Daten bestätigt hat. Beim nächsten Alarm ist sie der erste Verdacht, den Claude prüft, nie schon das Urteil.

Regeln:
- Ein Eintrag kommt erst hinein, wenn ein Mensch die Ursache bestätigt hat. Claude schlägt den Eintrag vor; der Mensch speichert ihn, oder er sagt mit Claude Code Ja, und erst dann speichert Claude ihn.
- Rollen statt Namen. Keine Kundendaten und keine einzelnen Bestellungen: nur Segmente, Tage und Zahlen.
- Ein Eintrag je bestätigter Ursache. Kommt eine Ursache wieder, an einem neuen Tag oder in einem neuen Segment, ergänze in ihrem Eintrag eine Zeile `- Wieder am: <erster Tag des Einbruchs> · <Segment>`.
- In einem Claude-Projekt: Lade die Datei nach jeder Änderung neu ins Projektwissen. Chats eines Projekts teilen nur, was im Projektwissen liegt.

Format eines Eintrags:

```
## <erster Tag des Einbruchs> · <Segment> · <Ursache in einem Satz>
- Quelle der Ursache: <Tabelle und die Zeile oder Einstellung, die sich geändert hat>
- Beleg: <Abfrage und Zahl, wie in Claudes Befund>
- Woran du sie wiedererkennst: <Segment, Gewichtsklasse, eine Änderung an einem bekannten Tag>
- Bestätigt von: <Rolle>, am <Tag>
- Änderungsliste: <die Zeile in change_log, oder „fehlte, nachgetragen am <Tag>“>
```

## Einträge

Noch keine. Der erste Eintrag von Sivec folgt auf den Alarm vom {{digest.de_first_flag_asof|day}}, sobald ein Mensch die Ursache bestätigt hat.
