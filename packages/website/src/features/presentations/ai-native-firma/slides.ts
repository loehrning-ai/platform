import { COURSE_PATH, lessonPath, LESSONS } from "@/features/courses/ai-native-firma/program";

import type { Slide } from "../types";

/** The story for a leadership team. About a minute per slide. */
export const SLIDES: readonly Slide[] = [
  {
    id: "titel",
    band: "blue",
    frames: [0],
    title: { de: "Was es heißt, AI\u00a0native zu werden", en: "What it means to become AI\u00a0native" },
    line: { de: "Am Beispiel von Speichenhof: 38 Leute, 40 Radläden, 312 Bestellungen in der Woche.", en: "Shown with Speichenhof: 38 people, 40 bike shops, 312 orders a week." },
    alt: { de: "Die fertige Firma als Brett: Läden, Postfach, Claude, Slack, Warenwirtschaft, Notion, BigQuery, eigenes CRM, Google Ads, Meta und eine eigene Auswertung sind verbunden.", en: "The finished company as a board: shops, inbox, Claude, Slack, stock system, Notion, BigQuery, own CRM, Google Ads, Meta and an own report are connected." },
    notes: [
      { de: "Speichenhof ist erfunden, ein Großhandel für Fahrradteile. Die Mails hat eine KI geschrieben, die Zeiten sind angenommen.", en: "Speichenhof is invented, a wholesaler for bicycle parts. An AI wrote the emails, and the times are assumed." },
      { de: "Echt ist, was Claude damit gemacht hat: Alle 312 Mails gingen wirklich durch das Modell, viermal. Was dabei falsch lief, seht ihr gleich.", en: "What Claude did with them is real: all 312 emails went through the model, four times. You are about to see what went wrong." },
    ],
  },
  {
    id: "keine-wirkung",
    band: "apricot",
    frames: [1],
    title: { de: "91 von 100 Firmen merken nichts", en: "91 out of 100 companies notice nothing" },
    line: { de: "Keine Wirkung von KI auf den Umsatz je Kopf in drei Jahren, sagen Firmen in Deutschland.", en: "No effect of AI on sales per employee in three years, say companies in Germany." },
    alt: { de: "100 Zettel in zehn Reihen. 91 sind leer, 9 tragen einen Haken.", en: "100 slips in ten rows. 91 are blank, 9 carry a tick." },
    notes: [
      { de: "Die Zahl stammt aus einer Befragung der Bundesbank vom Januar 2026. Es sind Schätzungen der Firmen selbst, keine Messung.", en: "The figure comes from a survey by the Bundesbank in January 2026. These are the companies’ own estimates, not a measurement." },
      { de: "Dabei nutzt inzwischen mehr als jede dritte Firma KI. Die meisten haben ein Werkzeug verteilt und den Ablauf gelassen, wie er war. Genau darum geht es heute.", en: "Yet more than one in three companies now uses AI. My reading: most handed out a tool and left the workflow as it was. That is what today is about." },
    ],
    ask: { de: "Was hat sich bei uns durch KI messbar geändert?", en: "What has measurably changed for us because of AI?" },
    sources: [
      { title: "Firm Data on AI", href: "https://www.nber.org/papers/w34836", note: { de: "Arbeitspapier, Fassung vom März 2026, Zahlen für Deutschland aus dem Bundesbank Online Panel.", en: "Working paper, version of March 2026, figures for Germany from the Bundesbank Online Panel." } },
      { title: "IKT-Nutzung in Unternehmen 2026", href: "https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_408_52911.html", note: { de: "Statistisches Bundesamt: 37 % der Firmen ab 10 Beschäftigten nutzen KI.", en: "Federal Statistical Office: 37% of companies with 10 or more employees use AI." } },
    ],
  },
  {
    id: "stapel",
    band: "apricot",
    frames: [2],
    title: { de: "Eine Woche, 312 Bestellungen", en: "One week, 312 orders" },
    line: { de: "Sie kommen als Mail. Mehmet liest jede und tippt sie ab.", en: "They come in by email. Mehmet reads each one and types it in." },
    alt: { de: "Vierzig Radläden, ein Postfach voller Zettel und Mehmets Schreibtisch.", en: "Forty bike shops, an inbox full of slips and Mehmet’s desk." },
    notes: [
      { de: "Wir schauen uns nicht „KI in der Firma“ an, sondern einen einzigen Ablauf. Er kommt jede Woche vor, und man kann ihn zählen.", en: "We are not looking at “AI in the company” but at one single workflow. It comes up every week, and it can be counted." },
      { de: "In den Mails steht alles Mögliche: „wie immer“, „zwei Kartons“, manchmal ein Artikel, den es nicht mehr gibt. Mehmet weiß, was gemeint ist.", en: "The emails say all sorts of things: “the usual”, “two boxes”, sometimes an article that no longer exists. Mehmet knows what is meant." },
    ],
  },
  {
    id: "wartezeit",
    band: "apricot",
    frames: [3],
    title: { de: "6 Minuten Arbeit, 5,9 Stunden bis fertig", en: "6 minutes of work, 5.9 hours until done" },
    line: { de: "Die meiste Zeit liegt eine Bestellung nur da.", en: "Most of the time an order just lies there." },
    alt: { de: "Die 312 Zettel in Reihen nach Wartezeit, von unter einer Stunde bis nach dem Wochenende.", en: "The 312 slips in rows by waiting time, from under an hour to after the weekend." },
    notes: [
      { de: "Schwer sind die Bestellungen nicht. Aber montags kommen 92, und Mehmet tippt sie allein. In der Woche sind das 34 Stunden.", en: "The orders are not hard. But on Monday 92 come in, and Mehmet types them in alone. That makes 34 hours in the week." },
      { de: "Die Hälfte ist schneller als 5,9 Stunden im System, die andere Hälfte langsamer. Merkt euch die Zahl, sie kommt wieder.", en: "Half of them are in the system faster than 5.9 hours, the other half slower. Remember the number, it comes back." },
    ],
    ask: { de: "Welcher Ablauf liegt bei uns am längsten?", en: "Which of our workflows waits the longest?" },
  },
  {
    id: "kennt-euch-nicht",
    band: "sky",
    frames: [4],
    title: { de: "Claude kennt eure Firma nicht", en: "Claude does not know your company" },
    line: { de: "Mit der Artikelliste allein stimmen 230 von 312.", en: "With the list of articles alone, 230 of 312 are right." },
    alt: { de: "Vor dem roten Tor mit dem Namen Claude liegt ein Stapel Zettel. Dahinter steht ein leeres Regal mit dem Namen Notion.", en: "A pile of slips lies in front of the red gate named Claude. Behind it stands an empty shelf named Notion." },
    notes: [
      { de: "Der erste Versuch: das kleine Modell und die Liste mit 89 Artikeln. 46 Bestellungen sind falsch, und Claude sagt nichts dazu.", en: "The first attempt: the small model and the list of 89 articles. 46 orders are wrong, and Claude does not mention it." },
      { de: "Ein Karton Reiniger sind bei Speichenhof sechs Flaschen. Claude trägt eine ein. Woher soll es das auch wissen? Es steht nirgends.", en: "At Speichenhof one box of cleaner is six bottles. Claude enters one. How should it know? It is not written down anywhere." },
    ],
  },
  {
    id: "groesseres-modell",
    band: "sky",
    frames: [5],
    title: { de: "Das große Modell hilft auch nicht", en: "The big model does not help either" },
    line: { de: "Es kostet das Vierzigfache. Richtig sind wieder nur 230.", en: "It costs forty times as much. Again only 230 are right." },
    alt: { de: "Die Zettel nach Ergebnis: 230 richtig, 58 offen, 24 falsch.", en: "The slips by result: 230 right, 58 left open, 24 wrong." },
    notes: [
      { de: "Das ist der Reflex: Dann nehmen wir eben das bessere Modell. Es macht weniger falsch, lässt dafür mehr offen. Richtig sind genauso viele wie vorher.", en: "That is the reflex: then we take the better model. It gets less wrong but leaves more open. Just as many are right as before." },
      { de: "Was fehlt, ist nicht Intelligenz. Es ist das, was Mehmet im Kopf hat.", en: "What is missing is not intelligence. It is what Mehmet has in his head." },
    ],
  },
  {
    id: "aufschreiben",
    band: "sky",
    frames: [6],
    title: { de: "Schreibt auf, was nur ihr wisst", en: "Write down what only you know" },
    line: { de: "Stück je Karton, ersetzte Artikel, Gewohnheiten von neun Kunden. Dazu fünf Regeln.", en: "Pieces per box, replaced articles, habits of nine customers. Plus five rules." },
    alt: { de: "Das Regal in Notion füllt sich mit Karten. Mehmet steht daneben.", en: "The shelf in Notion fills with cards. Mehmet stands next to it." },
    notes: [
      { de: "Mehmet hat es in Notion aufgeschrieben. Die wichtigste der fünf Regeln: Rate nie. Fehlt etwas, dann frag.", en: "Mehmet wrote it down in Notion. The most important of the five rules: never guess. If something is missing, ask." },
      { de: "Shopify hat dasselbe erlebt. Dort stieg der Anteil der angenommenen Arbeiten ihres KI-Helfers in zwei Monaten von 36 auf 77 %, ohne neues Modell. Die Leute hatten aufgeschrieben, was er hätte wissen müssen.", en: "Shopify saw the same. The share of accepted work from their AI helper rose from 36 to 77% in two months, without a new model. People had written down what it should have known." },
    ],
    ask: { de: "Was weiß bei uns nur eine einzige Person?", en: "What does only one single person here know?" },
    sources: [
      { title: "AI usage at Shopify", href: "https://www.shopify.com/careers/candidate-guide/ai-usage", note: { de: "Eigene Angaben der Firma, Mai 2026, nur Softwarearbeit.", en: "The company’s own account, May 2026, software work only." } },
    ],
  },
  {
    id: "310",
    band: "sky",
    frames: [7],
    title: { de: "310 richtig, keine falsch", en: "310 right, none wrong" },
    line: { de: "Das kleine Modell, mit eurem Wissen. Bei zweien fragt es nach.", en: "The small model, with your knowledge. For two it asks." },
    alt: { de: "Die Zettel nach Ergebnis: 310 richtig, 2 offen, keine falsch.", en: "The slips by result: 310 right, 2 left open, none wrong." },
    notes: [
      { de: "Dasselbe kleine Modell wie beim ersten Versuch. Geändert hat sich nur, was es über die Firma weiß.", en: "The same small model as in the first attempt. The only change is what it knows about the company." },
      { de: "Das ist ein einziger Durchlauf mit Mails, für die die Antworten feststanden. Eure echten Mails werden mehr Überraschungen haben. Deshalb testet man mit eigenen Fällen, bevor es losgeht.", en: "This is one single run with emails whose answers were known. Your real emails will hold more surprises. That is why you test with your own cases before you start." },
    ],
  },
  {
    id: "zahlen",
    band: "sky",
    frames: [8],
    title: { de: "Alle Zahlen an einem Ort", en: "All figures in one place" },
    line: { de: "Bestellungen, Preise und Werbekosten liegen in BigQuery. Fragen kostet einen Satz.", en: "Orders, prices and ad costs are in BigQuery. Asking takes one sentence." },
    alt: { de: "BigQuery steht als blauer Zylinder auf dem Brett. Wege führen von der Warenwirtschaft und von der Werbung dorthin.", en: "BigQuery stands on the board as a blue cylinder. Roads lead there from the stock system and from the ads." },
    notes: [
      { de: "BigQuery ist die Datenbank von Google Cloud. Jede Nacht kommt eine Kopie aus der Warenwirtschaft dazu. Claude darf dort lesen, sonst nichts.", en: "BigQuery is Google Cloud’s database. Every night a copy from the stock system is added. Claude may read there, nothing else." },
      { de: "Jana fragt in normaler Sprache und bekommt die Zahl mit der Abfrage dazu. So kann jemand nachprüfen, wie sie entstanden ist.", en: "Jana asks in plain language and gets the figure together with the query. That way somebody can check how it came about." },
    ],
  },
  {
    id: "freigabe",
    band: "pink",
    frames: [9],
    title: { de: "Claude bereitet vor, Mehmet entscheidet", en: "Claude prepares, Mehmet decides" },
    line: { de: "Der Entwurf kommt in Slack. Erst nach seinem Knopfdruck steht er im System.", en: "The draft arrives in Slack. Only when he presses the button does it enter the system." },
    alt: { de: "Mehmet steht an der Schranke. Sie geht für jeden Zettel einzeln auf, und er landet mit einem Haken in der Warenwirtschaft.", en: "Mehmet stands at the barrier. It opens for one slip at a time, and each lands in the stock system with a tick." },
    notes: [
      { de: "Das ist der Kern von AI native: Die KI macht die Routine fertig, ein Mensch mit Namen entscheidet, und eigene Zahlen zeigen, ob es sich lohnt.", en: "This is the core of AI native: the AI finishes the routine, a person with a name decides, and your own numbers show whether it pays." },
      { de: "Claude hat gar nicht die Rechte, selbst etwas einzutragen. Das ist keine Bitte an das Modell, sondern eine Einstellung.", en: "Claude does not have the rights to enter anything itself. That is not a request to the model but a setting." },
    ],
  },
  {
    id: "ergebnis",
    band: "pink",
    frames: [10],
    title: { de: "Aus 5,9 Stunden werden 1,3", en: "5.9 hours become 1.3" },
    line: { de: "Und aus 34 Stunden Arbeit in der Woche werden 9.", en: "And 34 hours of work a week become 9." },
    alt: { de: "Dieselben Zettel nach Wartezeit. Jetzt stehen 127 in der ersten Reihe, unter einer Stunde.", en: "The same slips by waiting time. Now 127 are in the first row, under one hour." },
    notes: [
      { de: "Dieselbe Woche, dieselben Mails. Gerechnet, nicht gemessen: Wir nehmen an, dass Mehmet einen Entwurf in anderthalb Minuten prüft und alle zwei Stunden nachsieht.", en: "The same week, the same emails. Calculated, not measured: we assume that Mehmet checks a draft in a minute and a half and looks in every two hours." },
      { de: "Wichtig ist, was mit den 25 Stunden passiert. Bei Speichenhof ruft Mehmet jetzt die Läden an, die lange nichts bestellt haben.", en: "What matters is what happens with the 25 hours. At Speichenhof Mehmet now calls the shops that have not ordered for a while." },
    ],
    ask: { de: "Was würden wir mit 25 Stunden in der Woche tun?", en: "What would we do with 25 hours a week?" },
  },
  {
    id: "crm",
    band: "pink",
    frames: [11],
    title: { de: "Wer am meisten schreibt, kauft nicht am meisten", en: "The shop that writes most does not buy most" },
    line: { de: "Das eigene CRM zeigt es: 14 Mails für 1.706 Euro, 8 Mails für 2.743 Euro.", en: "The company’s own CRM shows it: 14 emails for 1,706 euros, 8 emails for 2,743 euros." },
    alt: { de: "Die Zettel in 40 Säulen, eine je Laden. Zwei Läden sind markiert.", en: "The slips in 40 columns, one per shop. Two shops are marked." },
    notes: [
      { de: "Speichenhof hat sich mit Claude ein kleines CRM gebaut: eine Karte je Laden, mit allem, was in BigQuery schon steht.", en: "Speichenhof used Claude to build a small CRM: one card per shop, with everything that is already in BigQuery." },
      { de: "Billiger als gemietet ist das selten. Es lohnt sich, wenn ihr eine Frage habt, die kein fertiges Programm beantwortet.", en: "It is rarely cheaper than renting. It pays off when you have a question that no ready-made program answers." },
    ],
  },
  {
    id: "werbung",
    band: "pink",
    frames: [12],
    title: { de: "16 neue Kunden gemeldet, 10 gekommen", en: "16 new customers reported, 10 came" },
    line: { de: "Google Ads und Meta zählen sechs davon beide. Die eigenen Zahlen zeigen es.", en: "Google Ads and Meta both count six of them. Your own figures show it." },
    alt: { de: "Zehn Zettel in zwei Rahmen, die sich überschneiden. Google meldet 9, Meta meldet 7, sechs liegen in beiden.", en: "Ten slips in two overlapping frames. Google reports 9, Meta reports 7, six lie in both." },
    notes: [
      { de: "Die Zahlen sind erfunden, das Muster gibt es überall: Jede Plattform schreibt sich den Kunden selbst gut.", en: "The numbers are invented, the pattern is everywhere: each platform takes credit for the customer." },
      { de: "Claude legt die Werbekosten neben die echten Bestellungen und macht jede Woche einen Vorschlag. Das Budget ändert Jana, nicht Claude.", en: "Claude puts ad costs next to real orders and makes a proposal every week. Jana changes the budget, not Claude." },
    ],
  },
  {
    id: "durchwinken",
    band: "acid",
    frames: [13],
    title: { de: "Wer alles durchwinkt, prüft nicht", en: "Waving everything through is not checking" },
    line: { de: "In einem Versuch stoppten nur 14 von 100 Testern einen gefährlichen Befehl.", en: "In one experiment only 14 out of 100 testers stopped a dangerous command." },
    alt: { de: "Die Schranke bleibt offen. Ein ganzer Stapel Zettel läuft ohne Halt in die Warenwirtschaft.", en: "The barrier stays open. A whole pile of slips runs into the stock system without stopping." },
    notes: [
      { de: "Der Versuch stammt von Anthropic, dem Hersteller von Claude, mit 1.053 Testern. Am Anfang stoppten 17 % den Befehl, nach 50 Freigaben noch 5 %.", en: "The experiment comes from Anthropic, the maker of Claude, with 1,053 testers. Early on 17% stopped the command, after 50 approvals only 5%." },
      { de: "Ein Mensch am Ende reicht also nicht. Claude muss dazuschreiben, wo es unsicher ist, und Mehmet braucht wenige Entscheidungen statt hundert.", en: "So a person at the end is not enough. Claude has to point out where it is unsure, and Mehmet needs few decisions instead of a hundred." },
    ],
    sources: [
      { title: "Anthropic, 7. August 2026", href: "https://claude.com/resources/articles/auto-mode-default-in-claude-code", note: { de: "Bezahlter Versuch mit 1.053 Testern, 143 stoppten den Befehl.", en: "Paid experiment with 1,053 testers, 143 stopped the command." } },
    ],
  },
  {
    id: "zehn-faelle",
    band: "acid",
    frames: [14],
    title: { de: "Jeden Freitag zehn Fälle", en: "Ten cases every Friday" },
    line: { de: "Das Los entscheidet, welche. Eine Viertelstunde, eine Person.", en: "They are drawn at random. A quarter of an hour, one person." },
    alt: { de: "Alle 312 Zettel in Reihen, darunter zehn davon groß: neun richtig, bei einem hat Claude nachgefragt.", en: "All 312 slips in rows, ten of them enlarged below: nine right, and one where Claude asked." },
    notes: [
      { de: "So bleibt der Ablauf gut, auch wenn das Modell, die Artikel oder die Kunden sich ändern.", en: "This keeps the workflow good even when the model, the articles or the customers change." },
      { de: "Stimmt etwas nicht, ändert Mehmet die Regeln, nicht das Modell. Und vor jeder größeren Änderung laufen die Testfälle noch einmal durch.", en: "If something is wrong, Mehmet changes the rules, not the model. And before every larger change the test cases run through once more." },
    ],
  },
  {
    id: "aus",
    band: "blue",
    frames: [15],
    title: { de: "Ohne Claude geht es auch", en: "It works without Claude, too" },
    line: { de: "Einmal im Quartal schaltet Speichenhof es für einen Vormittag ab.", en: "Once a quarter Speichenhof switches it off for a morning." },
    alt: { de: "Das rote Tor von Claude ist weg. Mehmet sitzt wieder am Schreibtisch.", en: "Claude’s red gate is gone. Mehmet is back at his desk." },
    notes: [
      { de: "Fällt der Dienst aus oder ist das Limit verbraucht, tippt Mehmet wieder. Langsamer, aber es geht. Das muss jemand geübt haben.", en: "If the service is down or the limit is used up, Mehmet types again. Slower, but it works. Somebody has to have practised it." },
      { de: "Ein Ablauf, den nur noch die KI kann, ist ein Risiko.", en: "A workflow that only the AI can still do is a risk." },
    ],
  },
  {
    id: "kosten",
    band: "blue",
    frames: [16],
    title: { de: "535 Dollar im Monat für den Anfang", en: "535 dollars a month to start" },
    line: { de: "Für zehn Leute, mit Claude, Slack, Notion und Google Cloud. Für alle 38 sind es 2.155 Dollar.", en: "For ten people, with Claude, Slack, Notion and Google Cloud. For all 38 it is 2,155 dollars." },
    alt: { de: "Postfach, Claude, Slack, Warenwirtschaft, Notion und BigQuery, verbunden durch Wege.", en: "Inbox, Claude, Slack, stock system, Notion and BigQuery, joined by roads." },
    notes: [
      { de: "Teuer sind die Plätze für Menschen, nicht die KI. Die 312 Mails in der Woche kosten beim Modell höchstens 60 Dollar im Monat.", en: "The seats for people are what costs money, not the AI. For the model, the 312 emails a week cost at most 60 dollars a month." },
      { de: "Nicht dabei: die Zeit eurer Leute, ein IT-Dienstleister, die Anbindung der Warenwirtschaft und die Steuer. Die Zeit eurer Leute ist der größte Posten.", en: "Not included: your people’s time, an IT provider, connecting the stock system and tax. Your people’s time is the largest item." },
    ],
    sources: [
      { title: "Claude Team", href: "https://claude.com/pricing", note: { de: "20 Dollar je Person bei jährlicher Zahlung.", en: "20 dollars per person when paid yearly." } },
      { title: "Notion Business", href: "https://www.notion.com/pricing", note: { de: "20 Dollar je Person bei jährlicher Zahlung.", en: "20 dollars per person when paid yearly." } },
      { title: "Slack", href: "https://slack.com/pricing", note: { de: "Pro 7,25 Dollar für zehn, Business+ 15 Dollar für alle, bei jährlicher Zahlung.", en: "Pro 7.25 dollars for ten, Business+ 15 dollars for everyone, when paid yearly." } },
    ],
  },
  {
    id: "stufen",
    band: "blue",
    frames: [17, 18, 19, 20],
    title: { de: "Wo steht ihr?", en: "Where do you stand?" },
    choices: [
      { title: { de: "1 Einzeln", en: "1 On their own" }, text: { de: "Manche nutzen KI für sich und kopieren Text hin und her.", en: "Some people use AI for themselves and copy text back and forth." } },
      { title: { de: "2 Verbunden", en: "2 Connected" }, text: { de: "Es gibt eine freigegebene KI, und sie darf in einem System lesen.", en: "There is an approved AI, and it may read in one system." } },
      { title: { de: "3 Teilweise AI\u00a0native", en: "3 Partly AI\u00a0native" }, text: { de: "Ein Ablauf läuft jede Woche so: Die KI bereitet vor, ein Mensch gibt frei.", en: "One workflow runs like this every week: the AI prepares, a person approves." } },
      { title: { de: "4 AI\u00a0native", en: "4 AI\u00a0native" }, text: { de: "Drei der fünf wichtigsten Abläufe laufen so, und jeder gehört jemandem.", en: "Three of the five most important workflows run like this, and each belongs to somebody." } },
    ],
    alt: { de: "Dieselbe Firma auf vier Stufen. Von Stufe zu Stufe kommen Systeme und Wege dazu.", en: "The same company at four stages. From stage to stage, systems and roads are added." },
    notes: [
      { de: "Geht die vier Stufen einzeln durch und lasst dann die Hände heben. Abteilungen dürfen auf verschiedenen Stufen stehen.", en: "Go through the four stages one by one, then ask for a show of hands. Departments may stand at different stages." },
      { de: "Stufe 3 ist ein gutes Ziel. Viele Firmen brauchen nicht mehr. Die Stufen sind eine eigene Einteilung, keine Norm.", en: "Stage 3 is a good goal. Many companies need no more. The stages are our own scheme, not a standard." },
    ],
    ask: { de: "Auf welcher Stufe seht ihr eure Abteilung?", en: "At which stage do you see your department?" },
  },
  {
    id: "entscheidung",
    band: "apricot",
    frames: [21],
    title: { de: "Welcher Ablauf zuerst?", en: "Which workflow first?" },
    blanks: [
      { key: "plan:ablauf", label: { de: "Ablauf", en: "Workflow" } },
      { key: "plan:freigabe-person", label: { de: "Wer gibt frei?", en: "Who approves?" } },
      { key: "vortrag:termin", label: { de: "Erste Zahlen bis", en: "First figures by" } },
    ],
    link: { href: lessonPath(LESSONS[0]!.slug), label: { de: "Erste Lektion öffnen", en: "Open the first lesson" } },
    alt: { de: "Wieder der volle Stapel im Postfach und Mehmets Schreibtisch.", en: "The full pile in the inbox and Mehmet’s desk again." },
    notes: [
      { de: "Bitte nicht ohne diese drei Zeilen auseinandergehen. Ein Ablauf, der jede Woche vorkommt, den man zählen kann und bei dem ein Fehler auffällt.", en: "Please do not leave without these three lines. A workflow that comes up every week, that can be counted and where a mistake gets noticed." },
      { de: "Was ihr hier eintragt, bleibt in diesem Browser und steht danach auch im Plan des Kurses. Die Person, die freigibt, macht als Erste die Lektion 1.", en: "What you enter here stays in this browser and also appears in the course plan afterwards. The person who approves starts with lesson 1." },
    ],
  },
];

export const COURSE_LINK = COURSE_PATH;
