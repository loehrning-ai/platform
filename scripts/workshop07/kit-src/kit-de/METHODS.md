# Methoden

Acht Werkzeuge, in der Reihenfolge, in der der Fall sie nutzt. Jeder Block sagt, was das Werkzeug tut, welche Regel dieses Kit anwendet und wo du ihm begegnest. Die Zahlen der Regeln stehen auch in `tools/digest.json`; der Digest nutzt dieselben.

## 1. Vier Angaben

Schreib das Problem als was, wo, seit wann und wie viel, und leg zuerst das Maß fest. Hier ist das Maß Bestellungen je Tag, gezählt je Tag gegen denselben Wochentag der {{rules.baseline_weeks}} Wochen davor. Regel: Ein tiefer Tag liegt unter {{rules.low_day_pct}} % des Mittels desselben Wochentags in den {{rules.baseline_weeks}} Wochen davor. Schritt 1.

## 2. Ist, ist nicht

Eine Tabelle, wo das Problem auftritt und wo es auftreten könnte und nicht auftritt: Deutschland gegen die Niederlande, nach Gerät, Verkehrsquelle, Produktgruppe und Tag. Die Spalte, die sich unterscheidet, ist die Spur. Schritt 1. Quelle: Kepner und Tregoe, 1960er (Problemspezifikation).

## 3. Änderungen

Liste jede Änderung mit Datum, aus dem Änderungsprotokoll und aus jeder Tabelle, die ein Gültig-ab-Datum, einen Preis oder einen Vertrag hat. Eine Ursache muss vor ihrer Wirkung kommen. Regel: Schau {{rules.change_window_days}} Tage vor den ersten tiefen Tag. Schritt 2. Quelle: Das US-Energieministerium führt die Änderungsanalyse in DOE-STD-1197-2024.

## 4. Ishikawa

Eine Gräte je Bereich, in dem eine Ursache sitzen könnte: Webseite, Werbung, Zahlung, Ware und Nachfrage, Lieferung. Eine Gräte ist ein Ort zum Suchen, keine Ursache. Schritt 3. Quelle: ASQ, benannt nach Kaoru Ishikawa.

## 5. Pareto

Ordne die verlorenen Bestellungen nach Land und Gewichtsklasse und schau zuerst auf den größten Balken. Regel: Das Urteil "klein" heißt höchstens {{rules.small_share_pct}} % der verlorenen Bestellungen. Die Gewichtsklassen trennen bei {{rules.weight_split_g}} g. Schritt 4. Quelle: ASQ-Glossar (Juran nannte die „vital few“); 80/20 ist eine Faustregel.

## 6. Fünf Warum

Frag Warum vom Symptom bis zu einer Ursache, die du ändern kannst. Fünf ist ein Richtwert, keine Regel. Jede Antwort nennt ihre Tabelle und Spalte. Schritt 5. Quelle: lean.org-Lexikon, Taiichi Ohnos Beispiel einer stehenden Maschine (Ohno 1988, S. 17); die Zahl fünf ist nicht der Punkt.

## 7. Korrelation ist keine Ursache

Zwei Dinge zur selben Zeit sind noch keine Ursache. Frag dreierlei: Kam die Ursache zuerst, ist der Zusammenhang zwischen Ursache und Wirkung stark, bewegt sich die Wirkung, wenn man die Ursache ändert. Der Deploy sitzt auf demselben Schritt und zeitlich nah, kam aber nach dem Einbruch, und die Niederlande bekamen ihn auch. Schritte 2 und 4. Quelle: Bradford Hill, 1965 (zeitliche Abfolge, Stärke, Experiment); seine Liste ist keine Checkliste.

## 8. Vorhersage zuerst

Schreib vor der Abfrage auf, was die Daten zeigen müssen, wenn der Verdacht stimmt, und eine Zahl, die ihn widerlegen würde. Öffne danach Daten, die du zurückgehalten hast. Regeln für die Urteile: widerlegt, wenn die Zahl erscheint, die den Verdacht widerlegen würde; gestützt, wenn der Einbruch am Tag der Änderung beginnt und nur die Pakete trifft, die er treffen soll; klein, wenn der Verdacht höchstens {{rules.small_share_pct}} % der verlorenen Bestellungen erklärt; offen, wenn die Daten es nicht sagen können. Schritt 5.

## Die Regeln des Digest

- Datenlage zuerst: Vor jeder Bewegung prüft der Digest jede der {{health.sources}} Tabellen: Ist sie da, ist ihr letzter Tag mit Zeilen jung genug (gestern; bei den Sendungen, die nur werktags rausgehen, {{health.max_age_shipments_days}} Tage), und liegen bei den Tagestabellen die Zeilen von gestern nahe am Üblichen. Zustand: in Ordnung, spät, dünn oder fehlt. "Frisch" zählt die Tabellen, die da und nicht spät sind.
- Unsicher: Eine Markierung heißt unsicher, wenn ihr Segment eine Tabelle braucht, die fehlt oder spät ist ({{health.flag_needs}}). Die Betreffzeile trägt den schlimmsten Zustand; mit `--alert-exit` ist der Exit-Code {{health.exit.calm}} alles ruhig, {{health.exit.flagged}} markiert, {{health.exit.data}} Daten fehlen oder spät, {{health.exit.failed}} fehlgeschlagen.
- Markierung: Eine Kombination aus Land und Gewichtsklasse wird markiert, wenn jeder ihrer letzten {{rules.flag_days}} vollen Tage höchstens {{rules.flag_day_pct}} % ihres Mittels desselben Wochentags erreicht und zusammen mindestens {{rules.flag_orders_short}} Bestellungen fehlen.
- Menge: Zeilen von gestern gegen das Mittel desselben Wochentags, markiert ab {{rules.volume_pct}} % Abweichung; nur Tabellen mit mindestens {{rules.volume_min_rows}} Zeilen am Tag.
- Änderungen in der Nähe: für jedes markierte Segment von {{rules.change_window_days}} Tagen vor seinem ersten tiefen Tag bis gestern, aus `change_log` und `courier_services`.
- Angekündigt: Kurierdienste, die in den nächsten {{rules.announce_days}} Tagen beginnen.
- Letzte Zeile, immer: "Schreib eine Vorhersage auf, bevor du abfragst."

## Der Skill `ursachen-pruefen`

Dieselben Regeln als Skill für deinen eigenen Fall. Lade `ursachen-pruefen.zip` von loehrning.ai/skills/ursachen-pruefen.zip; er liegt nicht in diesem Kit. Die Schritte folgen.

### claude.ai und Desktop-App

1. Unter „Settings“, „Capabilities“ den Schalter „Code execution and file creation“ einschalten (im neuen Layout „Create and edit files“).
2. claude.ai/customize/skills öffnen.
3. „+“, dann „Create skill“, dann „Upload a skill“ und die ZIP-Datei wählen.
4. Den Skill einschalten.

Auf Team und Enterprise kann dein Admin eigene Skills abschalten.

### Claude Code

Für alle Projekte: `unzip ursachen-pruefen.zip -d ~/.claude/skills/`

Nur für dieses Repository: `unzip ursachen-pruefen.zip -d .claude/skills/`

Danach liegt SKILL.md in skills/ursachen-pruefen/, global oder im Repository. Tippe /ursachen-pruefen oder frag einfach.

Mit demselben claude.ai-Login lädt Claude Code (ab v2.1.273) deine in claude.ai eingeschalteten Skills selbst; dort nicht ein zweites Mal entpacken. Mit API-Key oder Bedrock: per unzip.

### Projektanweisungen

1. claude.ai/projects öffnen, „New Project“ wählen.
2. Rechts „Set project instructions“ öffnen, den Text einfügen, „Save instructions“.
3. Die Kit-Dateien über „+“ ins Projektwissen laden.

Projekte gibt es auf jedem Plan, auf Free bis zu fünf.
