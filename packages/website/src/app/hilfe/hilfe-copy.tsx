import type { ReactNode } from "react";
import Link from "next/link";
import { numberWord } from "@/features/courses/catalog/course-hub-copy";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { LEGAL_IDENTITY } from "@/lib/legal-identity";
import { TEXT_LINK } from "./text-layout";

/**
 * Every answer on /hilfe, in both languages. Whatever can change with the
 * catalog, the published test rounds or the deployment comes in as a fact, so
 * an answer never promises something this deployment does not offer.
 */
export interface HelpFacts {
  /** A round with Tim's own results has been published. */
  readonly tested: boolean;
  readonly taskCount: number;
  readonly courseCount: number;
  readonly openCourses: number;
  readonly accountCourses: number;
  /** Shortest and longest time limit of a final quiz, in minutes. */
  readonly quizMinutes: { readonly min: number; readonly max: number };
  readonly bookCount: number;
  /** The learning account works and at least one sign-in method is ready. */
  readonly account: boolean;
  readonly signIn: {
    readonly google: boolean;
    readonly github: boolean;
    readonly email: boolean;
  };
  readonly feedbackForm: boolean;
  /** The MCP server for the visitor's own AI program is switched on. */
  readonly ownAi: boolean;
}

export interface HelpQuestion {
  /** The anchor. Links from outside point at it, so it never changes. */
  readonly id: string;
  /** The short name in the list of topics. */
  readonly topic: string;
  readonly question: string;
  readonly answer: ReactNode;
}

export interface HelpText {
  readonly title: string;
  readonly lead: string;
  readonly indexLabel: string;
  readonly groups: readonly {
    readonly title: string;
    readonly questions: readonly HelpQuestion[];
  }[];
  readonly limits: {
    readonly topic: string;
    readonly question: string;
    readonly reviewed: (date: ReactNode, source: ReactNode) => ReactNode;
    readonly reviewedDate: string;
    readonly items: readonly {
      readonly title: string;
      readonly text: string;
    }[];
  };
  readonly updates: ReactNode;
}

function To({
  href,
  locale,
  children,
}: {
  readonly href: string;
  readonly locale: Locale;
  readonly children: ReactNode;
}) {
  return (
    <Link
      href={localizeHref(href, locale)}
      prefetch={false}
      className={TEXT_LINK}
    >
      {children}
    </Link>
  );
}

const MAIL = (
  <a href={`mailto:${LEGAL_IDENTITY.email}`} className={TEXT_LINK}>
    {LEGAL_IDENTITY.email}
  </a>
);

function list(parts: readonly (string | false)[], locale: Locale): string {
  return new Intl.ListFormat(locale === "de" ? "de-DE" : "en-GB", {
    type: "disjunction",
  }).format(parts.filter((part) => part !== false));
}

function germanHelp(facts: HelpFacts): HelpText {
  const word = (count: number) => numberWord("de", count);
  const { signIn, quizMinutes } = facts;

  return {
    title: "Hilfe und häufige Fragen",
    lead: "Kurze Antworten zu den Testaufgaben, den Kursen, deinem Konto und deinen Daten.",
    indexLabel: "Themen auf dieser Seite",
    groups: [
      {
        title: "Anfangen und testen",
        questions: [
          {
            id: "anfang",
            topic: "Einstieg",
            question: "Wo fange ich an?",
            answer: (
              <>
                Wenn du deine KI ausprobieren willst, nimm eine der{" "}
                <To href="/tests" locale="de">
                  {word(facts.taskCount)} Aufgaben
                </To>
                . Wenn du etwas über KI lernen willst, mach den{" "}
                <To href="/ki-check" locale="de">
                  KI-Check
                </To>
                . Er dauert etwa 5 Minuten und empfiehlt dir einen der{" "}
                <To href="/kurse" locale="de">
                  {word(facts.courseCount)} Kurse
                </To>
                .
              </>
            ),
          },
          {
            id: "aufgaben",
            topic: "Testaufgaben",
            question: "Wie prüfe ich meine KI?",
            answer:
              "Öffne eine Aufgabe, speichere das Bild und kopiere die Frage dazu. Gib beides deiner KI und vergleiche ihre Antwort mit der Lösung. Die kostenlose Version von ChatGPT, Gemini oder Copilot reicht dafür.",
          },
          {
            id: "ergebnisse",
            topic: "Testergebnisse",
            question: "Welche KI ist die beste?",
            answer: facts.tested ? (
              <>
                Eine Rangliste gibt es hier nicht. Was die Apps bei mir
                geantwortet haben, steht im Wortlaut auf der Seite der
                jeweiligen Aufgabe. Wie ich teste, steht unter{" "}
                <To href="/so-teste-ich" locale="de">
                  So teste ich
                </To>
                .
              </>
            ) : (
              <>
                Das kann ich dir noch nicht sagen, denn getestet habe ich bisher
                nichts. Für die erste Runde sind ChatGPT, Gemini und Copilot
                geplant. Wie sie abläuft, steht unter{" "}
                <To href="/so-teste-ich" locale="de">
                  So teste ich
                </To>
                .
              </>
            ),
          },
        ],
      },
      {
        title: "Kurse, Beispiele und Buch",
        questions: [
          {
            id: "quiz",
            topic: "Quiz",
            question: "Wie funktionieren Quiz und Neuversuche?",
            answer: `Nach jeder Antwort siehst du eine Erklärung, und du kannst ein Quiz wiederholen. Ein Abschlussquiz läuft auf Zeit, je nach Kurs ${quizMinutes.min} bis ${quizMinutes.max} Minuten. Was als Abschluss zählt, hängt vom Kurs ab: das bestandene Abschlussquiz, eine eingereichte Aufgabe oder alle Lektionen.`,
          },
          {
            id: "abschlussdokumente",
            topic: "Abschlussdokumente",
            question: "Was bedeuten die Abschlussdokumente?",
            answer:
              "Hast du einen Kurs abgeschlossen, kannst du dir ein Dokument darüber herunterladen. Der Server prüft es nicht. Als Nachweis für Artikel 4 der KI-Verordnung reicht es allein nicht aus.",
          },
          {
            id: "praxisbeispiel",
            topic: "Praxisbeispiele",
            question: "Was ist ein Praxisbeispiel?",
            answer: (
              <>
                Ein{" "}
                <To href="/demos" locale="de">
                  Praxisbeispiel
                </To>{" "}
                zeigt dir im Browser einen Ablauf mit KI. Die Daten sind
                künstlich, die Abläufe simuliert.
              </>
            ),
          },
          {
            id: "buecher",
            topic: "Buch und PDF",
            question: "Was kann ich lesen oder herunterladen?",
            answer: (
              <>
                {facts.bookCount === 1 ? "Das " : `Alle ${facts.bookCount} `}
                <To href="/buecher" locale="de">
                  {facts.bookCount === 1 ? "Buch" : "Bücher"}
                </To>
                {facts.bookCount === 1 ? " ist" : " sind"} kostenlos im Browser
                lesbar{facts.account ? ", mit Lernkonto auch als PDF. " : ". "}
                {facts.account
                  ? null
                  : "Ein PDF-Download ist aktuell nicht verfügbar. "}
                Die Folien, Übungen und Daten der{" "}
                <To href="/workshops" locale="de">
                  Workshops
                </To>{" "}
                kannst du ohne Konto ansehen.
              </>
            ),
          },
          ...(facts.ownAi
            ? [
                {
                  id: "eigene-ki",
                  topic: "Eigene KI",
                  question: "Kann meine KI die Kurse selbst lesen?",
                  answer: (
                    <>
                      Ja, zum Beispiel mit Claude Desktop, Claude Code oder
                      Codex.{" "}
                      <To href="/hilfe/eigene-ki" locale="de">
                        So schließt du deine KI an
                      </To>
                      .
                    </>
                  ),
                },
              ]
            : []),
        ],
      },
      {
        title: "Konto, Daten und Kontakt",
        questions: [
          {
            id: "konto",
            topic: "Konto und Zugang",
            question: "Brauche ich ein Konto?",
            answer: `Nur für die ${word(facts.accountCourses)} Grundlagenkurse und das PDF des Buchs. Testaufgaben, Workshops, Praxisbeispiele, KI-Check, das Buch im Browser und die ${word(facts.openCourses)} Kurse zum visuellen Lernen gehen ohne. ${
              facts.account
                ? "Mit Konto wird dein Fortschritt gespeichert und zwischen deinen Geräten abgeglichen."
                : "Das Lernkonto ist zurzeit nicht verfügbar, deshalb sind die Grundlagenkurse vorübergehend nicht erreichbar."
            }`,
          },
          {
            id: "anmeldung",
            topic: "Anmeldung",
            question: "Wie melde ich mich an?",
            answer: facts.account ? (
              <>
                Auf der{" "}
                <To href="/login" locale="de">
                  Anmeldeseite
                </To>{" "}
                mit{" "}
                {list(
                  [
                    signIn.google && "Google",
                    signIn.github && "GitHub",
                    signIn.email && "einem Einmal-Link per E-Mail",
                  ],
                  "de",
                )}
                .
                {signIn.email
                  ? " Ist der Link abgelaufen oder schon benutzt, fordere einen neuen an. Kommt keine E-Mail, sieh im Spam-Ordner nach."
                  : null}
              </>
            ) : (
              "Zurzeit ist keine Anmeldung freigeschaltet. Alles, wofür du kein Konto brauchst, funktioniert trotzdem."
            ),
          },
          {
            id: "fortschritt-weg",
            topic: "Lernfortschritt",
            question: "Mein Lernfortschritt ist weg.",
            answer: facts.account
              ? "Melde dich mit deinem Lernkonto an, dann kommt dein gespeicherter Stand zurück. Hast du ohne Anmeldung gelernt, lag er nur in deinem Browser. Dort verschwindet er, wenn du die Website-Daten löschst, einen privaten Tab benutzt oder den Browser oder das Gerät wechselst."
              : "Dein Fortschritt liegt nur in dem Browser, in dem du gelernt hast. Er verschwindet, wenn du die Website-Daten löschst, einen privaten Tab benutzt oder den Browser oder das Gerät wechselst.",
          },
          {
            id: "mehrere-geraete",
            topic: "Mehrere Geräte",
            question: "Kann ich auf mehreren Geräten lernen?",
            answer: facts.account
              ? "Ja. Mit Lernkonto ist dein Stand auf jedem Gerät derselbe. Ohne Anmeldung merkt sich jedes Gerät seinen eigenen."
              : "Ja, aber jedes Gerät merkt sich seinen eigenen Stand. Abgleichen lassen sie sich zurzeit nicht.",
          },
          {
            id: "konto-loeschen",
            topic: "Daten löschen",
            question: "Wie lösche ich mein Konto oder exportiere meine Daten?",
            answer: facts.account ? (
              <>
                Beides geht unter{" "}
                <To href="/konto/datenschutz" locale="de">
                  Datenschutz und Datenverwaltung
                </To>
                . Du kannst Datenschutzanfragen auch an {MAIL} schicken.
              </>
            ) : (
              <>
                Ohne Lernkonto liegt dein Fortschritt nur in deinem Browser. Du
                löschst ihn dort mit den Website-Daten. Datenschutzanfragen
                kannst du an {MAIL} schicken.
              </>
            ),
          },
          {
            id: "rueckmeldung",
            topic: "Fehler melden",
            question: "Wo melde ich einen Fehler?",
            answer: facts.feedbackForm ? (
              <>
                Nimm das{" "}
                <To href="/feedback" locale="de">
                  Feedback-Formular
                </To>
                . Du brauchst dafür kein Konto und gibst keine E-Mail-Adresse
                an.
              </>
            ) : (
              <>
                Schreib mir an {MAIL}. Am meisten hilft mir der Link zur Seite
                und ein Satz dazu, was nicht stimmt.
              </>
            ),
          },
        ],
      },
    ],
    limits: {
      topic: "Einschränkungen",
      question: "Welche Einschränkungen sind bekannt?",
      reviewed: (date, source) => (
        <>
          Der Rechtsstand auf dieser Seite wurde zuletzt am {date} geprüft. Die
          amtliche Quelle ist {source}.
        </>
      ),
      reviewedDate: "8. August 2026",
      items: [
        {
          title: "Abschlussdokumente stellst du dir selbst aus",
          text: "Sie entstehen in deinem Browser, ohne Prüfung durch den Server, ohne Signatur und ohne Zertifizierungsstelle. Allein belegen sie nicht, dass eine Organisation Artikel 4 der KI-Verordnung erfüllt. Welche Nachweise dafür genügen, entscheidet deine Organisation mit rechtlicher Prüfung.",
        },
        {
          title: "Praxisbeispiele sind simuliert",
          text: "Sie arbeiten mit künstlichen Daten und nachgebauten Schnittstellen. Sie verschicken keine echten E-Mails und berühren keine Produktivsysteme oder Kundendaten. Bevor du so einen Ablauf wirklich einsetzt, prüfe die Dokumentation des Anbieters, Datenflüsse, Berechtigungen, Protokolle und interne Freigaben.",
        },
        {
          title: "Inhalte können veralten",
          text: "Recht, Produkte, Preise und Statistiken ändern sich, und die Quellen werden nicht laufend überwacht. Ein Prüfdatum sagt nur, wann geprüft wurde. Sieh vor einer Entscheidung in der aktuellen Quelle nach, bei EU-Recht in EUR-Lex und im Amtsblatt.",
        },
        {
          title: "Ohne Anmeldung bleibt dein Fortschritt im Browser",
          text: `Gelöschte Website-Daten, private Tabs, ein anderer Browser oder ein anderes Gerät können ihn entfernen. ${
            facts.account
              ? "Mit angemeldetem Lernkonto liegt er auch auf dem Server."
              : "Sichere wichtige Ergebnisse sofort, denn eine Kopie gibt es nicht."
          }`,
        },
        {
          title: "Lernbücher sind keine Rechtsquellen",
          text: `${
            facts.bookCount === 1
              ? "Das Buch ist eine redaktionell bearbeitete Lernfassung und kein amtliches Dokument. Es ersetzt keine Rechtsberatung."
              : `Die ${facts.bookCount} Bücher sind redaktionell bearbeitete Lernfassungen und keine amtlichen Dokumente. Sie ersetzen keine Rechtsberatung.`
          } Bei Rechtsfragen zählen der konsolidierte Rechtsakt und das Amtsblatt auf EUR-Lex. Hol dir vor einer rechtlichen Entscheidung qualifizierte Beratung.`,
        },
      ],
    },
    updates: (
      <>
        Was sich auf der Website geändert hat, steht unter{" "}
        <To href="/neuigkeiten" locale="de">
          Neuigkeiten
        </To>
        .
      </>
    ),
  };
}

function englishHelp(facts: HelpFacts): HelpText {
  const word = (count: number) => numberWord("en", count);
  const { signIn, quizMinutes } = facts;

  return {
    title: "Help and frequently asked questions",
    lead: "Short answers about the test tasks, the courses, your account and your data.",
    indexLabel: "Topics on this page",
    groups: [
      {
        title: "Getting started and testing",
        questions: [
          {
            id: "anfang",
            topic: "Starting point",
            question: "Where should I start?",
            answer: (
              <>
                If you want to try out your AI, take one of the{" "}
                <To href="/tests" locale="en">
                  {word(facts.taskCount)} tasks
                </To>
                , which are in German. If you want to learn about AI, take the{" "}
                <To href="/ki-check" locale="en">
                  AI check
                </To>
                . It takes about 5 minutes and recommends one of the{" "}
                <To href="/kurse" locale="en">
                  {word(facts.courseCount)} courses
                </To>
                .
              </>
            ),
          },
          {
            id: "aufgaben",
            topic: "Test tasks",
            question: "How do I test my AI?",
            answer:
              "Open a task, save the picture and copy the question that goes with it. Give both to your AI and compare its answer with the solution. The free version of ChatGPT, Gemini or Copilot is enough.",
          },
          {
            id: "ergebnisse",
            topic: "Test results",
            question: "Which AI is the best?",
            answer: facts.tested ? (
              <>
                There is no ranking here. What the apps answered when I tested
                them is on the page of each task, word for word. How I test is
                explained under{" "}
                <To href="/so-teste-ich" locale="en">
                  How I test
                </To>{" "}
                (in German).
              </>
            ) : (
              <>
                I cannot tell you yet, because I have not tested anything so
                far. ChatGPT, Gemini and Copilot are planned for the first
                round. How it will work is explained under{" "}
                <To href="/so-teste-ich" locale="en">
                  How I test
                </To>{" "}
                (in German).
              </>
            ),
          },
        ],
      },
      {
        title: "Courses, examples and book",
        questions: [
          {
            id: "quiz",
            topic: "Quizzes",
            question: "How do quizzes and retries work?",
            answer: `You see an explanation after every answer, and you can repeat a quiz. A final quiz has a time limit of ${quizMinutes.min} to ${quizMinutes.max} minutes, depending on the course. What counts as completion also depends on the course: passing the final quiz, submitting a task or finishing all lessons.`,
          },
          {
            id: "abschlussdokumente",
            topic: "Completion documents",
            question: "What do the completion documents mean?",
            answer:
              "Once you have completed a course, you can download a document about it. The server does not check it. On its own it is not enough as evidence for Article 4 of the AI Act.",
          },
          {
            id: "praxisbeispiel",
            topic: "Practical examples",
            question: "What is a practical example?",
            answer: (
              <>
                A{" "}
                <To href="/demos" locale="en">
                  practical example
                </To>{" "}
                shows you a process with AI in your browser. The data is
                synthetic and the processes are simulated.
              </>
            ),
          },
          {
            id: "buecher",
            topic: "Book and PDF",
            question: "What can I read or download?",
            answer: (
              <>
                {facts.bookCount === 1 ? "The " : `All ${facts.bookCount} `}
                <To href="/buecher" locale="en">
                  {facts.bookCount === 1 ? "book" : "books"}
                </To>
                {facts.bookCount === 1 ? " is" : " are"} free to read in the
                browser
                {facts.account
                  ? ", and as a PDF with a learning account. "
                  : ". No PDF download is currently available. "}
                You can look at the slides, exercises and data of the{" "}
                <To href="/workshops" locale="en">
                  workshops
                </To>{" "}
                without an account.
              </>
            ),
          },
          ...(facts.ownAi
            ? [
                {
                  id: "eigene-ki",
                  topic: "Your own AI",
                  question: "Can my AI read the courses itself?",
                  answer: (
                    <>
                      Yes, for example with Claude Desktop, Claude Code or
                      Codex.{" "}
                      <To href="/hilfe/eigene-ki" locale="en">
                        How to connect your AI
                      </To>
                      .
                    </>
                  ),
                },
              ]
            : []),
        ],
      },
      {
        title: "Account, data and contact",
        questions: [
          {
            id: "konto",
            topic: "Account and access",
            question: "Do I need an account?",
            answer: `Only for the ${word(facts.accountCourses)} foundation courses and the PDF of the book. The test tasks, workshops, practical examples, AI check, the book in the browser and the ${word(facts.openCourses)} visual-learning courses work without one. ${
              facts.account
                ? "An account stores your progress and syncs it across your devices."
                : "The learning account is not available at the moment, so the foundation courses are temporarily unavailable."
            }`,
          },
          {
            id: "anmeldung",
            topic: "Sign-in",
            question: "How do I sign in?",
            answer: facts.account ? (
              <>
                On the{" "}
                <To href="/login" locale="en">
                  sign-in page
                </To>{" "}
                with{" "}
                {list(
                  [
                    signIn.google && "Google",
                    signIn.github && "GitHub",
                    signIn.email && "a one-time email link",
                  ],
                  "en",
                )}
                .
                {signIn.email
                  ? " If the link has expired or was already used, request a new one. If no email arrives, look in your spam folder."
                  : null}
              </>
            ) : (
              "No sign-in method is enabled at the moment. Everything that needs no account still works."
            ),
          },
          {
            id: "fortschritt-weg",
            topic: "Learning progress",
            question: "My learning progress has disappeared.",
            answer: facts.account
              ? "Sign in with your learning account and your saved progress comes back. If you learned without signing in, it was only in your browser. It disappears there when you clear the site data, use a private tab or switch to another browser or device."
              : "Your progress is only in the browser you learned in. It disappears when you clear the site data, use a private tab or switch to another browser or device.",
          },
          {
            id: "mehrere-geraete",
            topic: "Multiple devices",
            question: "Can I learn on more than one device?",
            answer: facts.account
              ? "Yes. With a learning account your progress is the same on every device. Without signing in, each device keeps its own."
              : "Yes, but each device keeps its own progress. They cannot be synced at the moment.",
          },
          {
            id: "konto-loeschen",
            topic: "Deleting data",
            question: "How do I delete my account or export my data?",
            answer: facts.account ? (
              <>
                You can do both under{" "}
                <To href="/konto/datenschutz" locale="en">
                  Privacy and data management
                </To>
                . You can also send privacy requests to {MAIL}.
              </>
            ) : (
              <>
                Without a learning account your progress is only in your
                browser. You delete it there with the site data. You can send
                privacy requests to {MAIL}.
              </>
            ),
          },
          {
            id: "rueckmeldung",
            topic: "Reporting an error",
            question: "Where can I report an error?",
            answer: facts.feedbackForm ? (
              <>
                Use the{" "}
                <To href="/feedback" locale="en">
                  feedback form
                </To>
                . You need no account and give no email address.
              </>
            ) : (
              <>
                Write to me at {MAIL}. It helps me most if you send the link to
                the page and one sentence on what is wrong.
              </>
            ),
          },
        ],
      },
    ],
    limits: {
      topic: "Limitations",
      question: "Which limitations are known?",
      reviewed: (date, source) => (
        <>
          The legal position on this page was last checked on {date}. The
          official source is {source}.
        </>
      ),
      reviewedDate: "8 August 2026",
      items: [
        {
          title: "You issue completion documents yourself",
          text: "Your browser creates them, with no server check, signature or certifier. On their own they do not prove that an organisation meets Article 4 of the AI Act. Your organisation decides, with legal review, which evidence is enough.",
        },
        {
          title: "Practical examples are simulated",
          text: "They work with synthetic data and simulated interfaces. They send no real email and touch no production systems or customer data. Before you use such a process for real, check the provider's documentation, data flows, permissions, logs and internal approvals.",
        },
        {
          title: "Content can go out of date",
          text: "Law, products, prices and statistics change, and the sources are not monitored continuously. A review date only says when the check happened. Before a decision, look at the current source, for EU law EUR-Lex and the Official Journal.",
        },
        {
          title: "Without signing in, your progress stays in the browser",
          text: `Clearing site data, private tabs, another browser or another device can remove it. ${
            facts.account
              ? "With a signed-in learning account it is also stored on the server."
              : "Save important results right away, because there is no copy."
          }`,
        },
        {
          title: "Learning books are not legal sources",
          text: `${
            facts.bookCount === 1
              ? "The book is an edited learning edition and not an official document. It does not replace legal advice."
              : `The ${facts.bookCount} books are edited learning editions and not official documents. They do not replace legal advice.`
          } For legal questions, the consolidated act and the Official Journal on EUR-Lex apply. Get qualified advice before a legal decision.`,
        },
      ],
    },
    updates: (
      <>
        Changes to the website are listed under{" "}
        <To href="/neuigkeiten" locale="en">
          What&apos;s new
        </To>
        .
      </>
    ),
  };
}

export function helpText(locale: Locale, facts: HelpFacts): HelpText {
  return locale === "de" ? germanHelp(facts) : englishHelp(facts);
}
