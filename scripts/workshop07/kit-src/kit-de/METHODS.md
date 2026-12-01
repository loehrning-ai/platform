# Methoden

Acht Methoden, in der Reihenfolge, in der der Fall sie nutzt. Jeder Block sagt, was die Methode tut, welche Regel dieses Kit anwendet und in welchem Schritt du ihr begegnest. Die Zahlen der Regeln stehen auch in `tools/digest.json`; der Morgen-Check (`tools/daily_digest.py`) nutzt dieselben.

## 1. Problem beschreiben

Beschreib, was fällt, wo, seit wann und wie stark, und leg zuerst fest, was du misst. Hier sind es die Bestellungen je Tag, jeder Tag gegen denselben Wochentag der {{rules.baseline_weeks}} Wochen davor. Regel: Ein Tag gehört zum Einbruch, wenn er unter {{rules.low_day_pct}} % des Mittels desselben Wochentags in den {{rules.baseline_weeks}} Wochen davor liegt. Schritt 1.

## 2. Vergleichen

Stell nebeneinander, wo das Problem auftritt (betroffen) und wo es auftreten könnte, aber nicht auftritt (nicht betroffen): Deutschland gegen die Niederlande, nach Gerät, Verkehrsquelle, Produktgruppe und Tag. Die Spalte, in der sich beide unterscheiden, ist die Spur. Schritt 1. Quelle: Kepner und Tregoe, 1960er (Problemspezifikation).

## 3. Änderungen

Liste jede Änderung mit Datum, aus der Änderungsliste und aus jeder Tabelle, die ein Gültig-ab-Datum, einen Preis oder einen Vertrag hat. Eine Ursache muss vor ihrer Wirkung kommen. Regel: Schau {{rules.change_window_days}} Tage vor den ersten Tag des Einbruchs. Schritt 2. Quelle: Das US-Energieministerium führt die Änderungsanalyse in DOE-STD-1197-2024.

## 4. Ishikawa

Die Fischgräte: eine Gräte je Bereich, in dem eine Ursache sitzen könnte: Shop-Update, Werbung, Zahlung, Ware und Nachfrage, Lieferung. Eine Gräte ist ein Ort zum Suchen, noch keine Ursache. Schritt 3. Quelle: ASQ, benannt nach Kaoru Ishikawa.

## 5. Pareto

Ordne die verlorenen Bestellungen nach Land und Gewichtsklasse und schau zuerst auf den größten Balken. Regel: Das Urteil "klein" heißt höchstens {{rules.small_share_pct}} % der verlorenen Bestellungen. Die Gewichtsklassen trennen bei {{rules.weight_split_g}} g. Schritt 4. Quelle: ASQ-Glossar (Juran nannte die „vital few“); 80/20 ist eine Faustregel.

## 6. Fünf Warum

Frag Warum vom Symptom bis zu einer Ursache, die du ändern kannst. Fünf ist ein Richtwert, keine Regel. Jede Antwort nennt ihre Tabelle und Spalte. Mit den Transkripten, `prompts/meetings.md`. Quelle: lean.org-Lexikon, Taiichi Ohnos Beispiel einer stehenden Maschine (Ohno 1988, S. 17); die Zahl fünf ist nicht der Punkt.

## 7. Nur Zufall? Zwei Linien, die zusammen steigen, beweisen nichts

Zwei Dinge, die zur selben Zeit passieren, sind noch keine Ursache. Frag dreierlei: Kam die Ursache zuerst, ist der Zusammenhang zwischen Ursache und Wirkung stark, bewegt sich die Wirkung, wenn man die Ursache ändert. Eine Änderung, die dieselbe Stelle betrifft und zeitlich nah kommt, ist die übliche Falle: Prüf, ob sie vor dem ersten Tag des Einbruchs kam und ob ein Segment, das sie auch bekam, gleich blieb. Schritte 2 und 4. Quelle: Bradford Hill, 1965 (zeitliche Abfolge, Stärke, Experiment); seine Liste ist keine Checkliste.

## 8. Vorhersage zuerst

Bevor Claude abfragt, schreibt es auf, was die Daten zeigen müssen, wenn der Verdacht stimmt, und eine Zahl, die ihn ausschließen würde. Deck danach die Daten auf, die du zurückgehalten hast. Regeln für die Urteile: gestützt, wenn der Einbruch am Tag der Änderung beginnt und nur die Pakete trifft, die er treffen soll; widerlegt, wenn die Zahl erscheint, die den Verdacht ausschließen würde, und er keine der verlorenen Bestellungen erklärt; klein, wenn es die Änderung wirklich gab und sie einige Bestellungen gekostet hat, sie aber höchstens {{rules.small_share_pct}} % davon erklärt, auch wenn ihre Gegenzahl erscheint (dann ist sie als Hauptursache raus, nicht als Ursache); offen, wenn die Daten es nicht sagen können. Schritt 5.

## Die Regeln des Morgen-Checks

- Datenstand zuerst: Bevor der Morgen-Check Bewegungen zählt, prüft er jede der {{health.sources}} Tabellen: Ist sie da, ist ihr letzter Tag mit Zeilen aktuell genug (gestern; bei den Sendungen, die nur werktags rausgehen, {{health.max_age_shipments_days}} Tage), und liegen bei den Tagestabellen die Zeilen von gestern nahe am Üblichen. Zustand: in Ordnung, zu spät, wenig Zeilen oder fehlt. "Aktuell" zählt die Tabellen, die da und nicht zu spät sind.
- Unsicher: Ein Alarm heißt unsicher, wenn sein Segment eine Tabelle braucht, die fehlt oder zu spät ist ({{health.flag_needs}}). Die Betreffzeile trägt den schlimmsten Zustand. Mit `--alert-exit` gibt der Morgen-Check ein Signal an den Zeitplan: {{health.exit.calm}} alles ruhig, {{health.exit.failed}} Skript-Fehler, {{health.exit.flagged}} Alarm, {{health.exit.data}} Daten fehlen.
- Alarm: Eine Kombination aus Land und Gewichtsklasse bekommt einen Alarm, wenn jeder ihrer letzten {{rules.flag_days}} vollen Tage höchstens {{rules.flag_day_pct}} % ihres Mittels desselben Wochentags erreicht und zusammen mindestens {{rules.flag_orders_short}} Bestellungen fehlen.
- Menge: Zeilen von gestern gegen das Mittel desselben Wochentags, gemeldet ab {{rules.volume_pct}} % Abweichung; nur Tabellen mit mindestens {{rules.volume_min_rows}} Zeilen am Tag.
- Änderungen in der Nähe: für jedes Segment mit Alarm von {{rules.change_window_days}} Tagen vor seinem ersten Tag des Einbruchs bis gestern, aus `change_log` und `courier_services`.
- Angekündigt: Kurier-Tarife, die in den nächsten {{rules.announce_days}} Tagen beginnen.
- Letzte Zeile, immer: "Erst die Vorhersage, dann die Abfrage."

## Der Skill `ursachen-pruefen`

Dieselben Regeln als Skill für deinen eigenen Fall. Lade `ursachen-pruefen.zip` von loehrning.ai/skills/ursachen-pruefen.zip; er liegt nicht in diesem Kit. Liegt `known-causes.md` im Chat, im Projekt oder im Ordner, liest der Skill sie zuerst. Die Schritte folgen.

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

### Für dieses Kit

- Codeausführung: Bei Free, Pro, Max und Ultra ist sie schon an, prüf also, dass sie an ist; bei Team und Enterprise entscheidet die Organisation.
- Projektwissen: Lade nur `known-causes.md` hoch, nach jeder Änderung neu. Die CSV-Dateien gehören in einen Chat im Projekt, bis zu {{claude.chat_files}} Dateien je Chat, nicht ins Projektwissen: Bei Free muss das ganze Projektwissen in Claudes Kontextfenster passen.
- Bei Free hast du bis zu {{claude.free_projects}} Projekte.
