# Methoden

Acht Methoden, in der Reihenfolge, in der der Fall sie nutzt. Jeder Block sagt, was die Methode tut, welche Regel dieses Kit anwendet und in welchem Schritt du ihr begegnest. Dieselben Zahlen stehen in `project-instructions.md`.

## 1. Problem beschreiben

Beschreib, was fällt, wo, seit wann und wie stark, und leg zuerst fest, was du misst. Hier sind es die Bestellungen je Tag, jeder Tag gegen denselben Wochentag der {{rules.baseline_weeks}} Wochen davor. Regel: Ein Tag gehört zum Einbruch, wenn er unter {{rules.low_day_pct}} % des Mittels desselben Wochentags in den {{rules.baseline_weeks}} Wochen davor liegt. Schritt 1.

## 2. Vergleichen

Stell nebeneinander, wo das Problem auftritt (betroffen) und wo es auftreten könnte, aber nicht auftritt (nicht betroffen): Deutschland gegen die Niederlande, nach Gerät, Verkehrsquelle, Produktgruppe und Tag. Die Spalte, in der sich beide unterscheiden, ist die Spur. Schritt 1. Quelle: Kepner und Tregoe, 1960er (Problemspezifikation).

## 3. Änderungen

Starte mit der Änderungsliste des Teams. In Schritt 2 prüfst du die {{rules.change_window_days}} Tage vor dem Einbruch und suchst den ersten Eintrag danach. Eine Ursache kann nicht nach ihrer Wirkung beginnen. Die Liste ist nicht vollständig. Wenn du in Schritt 4 die Verdächtigen prüfst, nimm auch die passenden datierten Quelldaten dazu. Die Kurierdaten bleiben bis dahin zu. Quelle: Das US-Energieministerium führt die Änderungsanalyse in DOE-STD-1197-2024.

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

## Die Regeln des Morgenbriefings

Das ist der Abschnitt „Morgenbriefing“ aus `project-instructions.md`.

- Nimm nur Zeilen von vor dem Tag des Briefings. Nenne ich ein Datum, gilt der Stand jenes Morgens. Endet die Datenbank vor gestern, sag das zuerst und urteile nicht.
- Datenstand zuerst: Ist jede Tabelle da und aktuell? Tägliche Tabellen reichen bis gestern; shipments darf {{health.max_age_shipments_days}} Tage alt sein. Eine tägliche Tabelle mit mindestens {{rules.volume_min_rows}} Zeilen am Tag, die mehr als {{rules.volume_pct}} % vom Üblichen abweicht, ist ein Problem.
- Alarm: Land und Gewichtsklasse an jedem der letzten zwei Tage bei höchstens {{rules.flag_day_pct}} % des Üblichen, zusammen mindestens {{rules.flag_orders_short}} Bestellungen zu wenig.
- Bei Alarm: zuerst bekannte Ursachen, dann Änderungen der letzten {{rules.change_window_days}} Tage (change_log und Kurier-Tarife) für das Land oder alle, und Kurier-Tarife, die in den nächsten {{rules.announce_days}} Tagen starten. Eine Liste, kein Urteil. Fehlt eine nötige Tabelle, ist der Alarm unsicher.
- Höchstens {{rules.briefing_max_lines}} Zeilen. Alles ruhig: Datenstand und eine Zeile.

## Skill ursachen-pruefen

Skill ursachen-pruefen trägt dieselbe Methode in deinen eigenen Fall. Lade `ursachen-pruefen.zip` von loehrning.ai/skills/ursachen-pruefen.zip; die Datei liegt nicht in diesem Kit. Liegt `known-causes.md` im Chat, im Projekt oder im Ordner, liest Skill ursachen-pruefen sie zuerst. Die Anweisungen des Projekts gehen vor.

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

Nenn das Projekt „Sivec Outdoor“. Die Anweisungen sind der Text von `project-instructions.md`. Ins Projektwissen gehören nur `data/data-dictionary.md` und `known-causes.md`, die zweite nach jeder Änderung neu. Bei Free hast du bis zu {{claude.free_projects}} Projekte. Die Datenbank liest Claude über den Connector aus `START-HERE.md`. Für eine einzelne Frage ohne Datenbank gehören die CSV-Dateien in den Chat, bis zu {{claude.chat_files}} Dateien, nicht ins Projektwissen.
