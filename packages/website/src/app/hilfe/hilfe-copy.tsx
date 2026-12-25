import type { ReactNode } from "react";
import Link from "next/link";
import { TEXT_LINK } from "@/components/site/text-layout";
import { numberWord } from "@/features/courses/catalog/course-hub-copy";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { LEGAL_IDENTITY } from "@/lib/legal-identity";

/**
 * Every answer on /hilfe, in both languages. Whatever can change with the
 * catalog, the published test rounds or the deployment comes in as a fact, so
 * an answer never promises something this deployment does not offer.
 *
 * The limits of the documents, the examples, the saved progress and the
 * content stand in the answers they belong to. `grenzen` is where the retired
 * /bekannte-grenzen route lands: it answers how far the content can be relied
 * on.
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
  /**
   * The anchor. Links from outside point at it, so it never changes. The
   * anchor of a question that was merged into another one is the id of the
   * paragraph that answers it now.
   */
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
  readonly updates: ReactNode;
}

const ARTICLE_4_SOURCE =
  "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32026R1744";

/** The day the statements about Article 4 on this page were last checked. */
const LEGAL_REVIEW_DATE = "2026-08-08";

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

const EUR_LEX = (
  <a href={ARTICLE_4_SOURCE} className={TEXT_LINK}>
    EUR-Lex
  </a>
);

/** The second half of an answer, with the anchor of the question it took in. */
function More({
  id,
  children,
}: {
  readonly id: string;
  readonly children: ReactNode;
}) {
  return (
    <p id={id} className="mt-3">
      {children}
    </p>
  );
}

function list(parts: readonly (string | false)[], locale: Locale): string {
  return new Intl.ListFormat(locale === "de" ? "de-DE" : "en-GB", {
    type: "disjunction",
  }).format(parts.filter((part) => part !== false));
}

function germanHelp(facts: HelpFacts): HelpText {
  const word = (count: number) => numberWord("de", count);
  const { signIn, quizMinutes } = facts;
  const accountNeed = `Nur für die ${word(facts.accountCourses)} Grundlagenkurse und das PDF des Buchs. Testaufgaben, Workshops, Praxisbeispiele, KI-Check, das Buch im Browser und die ${word(facts.openCourses)} Kurse zum visuellen Lernen gehen ohne.`;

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
                . Er dauert etwa 5&nbsp;Minuten und nennt dir passende Übungen
                und einen der{" "}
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
            question: "Kann ich ein Quiz wiederholen?",
            answer: `Ja. Nach jeder Antwort siehst du eine Erklärung. Ein Abschlussquiz läuft auf Zeit, je nach Kurs ${quizMinutes.min} bis ${quizMinutes.max}\u00a0Minuten. Was als Abschluss zählt, hängt vom Kurs ab: das bestandene Abschlussquiz, eine eingereichte Aufgabe oder alle Lektionen.`,
          },
          {
            id: "abschlussdokumente",
            topic: "Abschlussdokumente",
            question: "Was bedeuten die Abschlussdokumente?",
            answer:
              "Hast du einen Kurs abgeschlossen, kannst du dir ein Dokument darüber herunterladen. Dein Browser erstellt es, ohne Prüfung durch den Server und ohne Zertifizierungsstelle. Als Nachweis für Artikel 4 der KI-Verordnung reicht es allein nicht aus. Was dafür genügt, muss deine Firma rechtlich prüfen lassen.",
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
                künstlich, die Abläufe simuliert, und es wird keine echte E-Mail
                verschickt. Bevor du so einen Ablauf in deiner Firma einsetzt,
                lies die Dokumentation des Anbieters und kläre Datenflüsse,
                Berechtigungen und Freigaben.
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
                lesbar
                {facts.account
                  ? ", mit Lernkonto auch als PDF. "
                  : ". Ein PDF-Download ist zurzeit nicht verfügbar. "}
                Die Folien, Übungen und Daten der{" "}
                <To href="/workshops" locale="de">
                  Workshops
                </To>{" "}
                kannst du ohne Konto ansehen.
              </>
            ),
          },
          {
            id: "grenzen",
            topic: "Aktualität und Recht",
            question: "Kann ich mich auf die Inhalte verlassen?",
            answer: (
              <>
                Recht, Produkte, Preise und Zahlen ändern sich, und ich
                überwache die Quellen nicht laufend. Kurse, Artikel und{" "}
                {facts.bookCount === 1 ? "das Buch" : "die Bücher"} ersetzen
                keine Rechtsberatung. Sieh vor einer wichtigen Entscheidung in
                der aktuellen Quelle nach, bei EU-Recht auf {EUR_LEX}. Die
                Angaben zum Recht auf dieser Seite wurden zuletzt am{" "}
                <time dateTime={LEGAL_REVIEW_DATE}>8.&nbsp;August 2026</time>{" "}
                geprüft.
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
            topic: "Konto",
            question: "Brauche ich ein Konto?",
            answer: facts.account ? (
              `${accountNeed} Mit Konto wird dein Fortschritt gespeichert und zwischen deinen Geräten abgeglichen.`
            ) : (
              <>
                <p>{accountNeed}</p>
                <More id="anmeldung">
                  Zurzeit ist keine Anmeldung freigeschaltet, deshalb sind die
                  Grundlagenkurse vorübergehend nicht erreichbar.
                </More>
              </>
            ),
          },
          ...(facts.account
            ? [
                {
                  id: "anmeldung",
                  topic: "Anmeldung",
                  question: "Wie melde ich mich an?",
                  answer: (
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
                  ),
                },
              ]
            : []),
          {
            id: "fortschritt-weg",
            topic: "Lernfortschritt",
            question: "Warum ist mein Lernfortschritt weg?",
            answer: facts.account ? (
              <>
                <p>
                  Melde dich mit deinem Lernkonto an, dann kommt dein
                  gespeicherter Stand zurück. Er ist auf jedem Gerät derselbe.
                </p>
                <More id="mehrere-geraete">
                  Hast du ohne Anmeldung gelernt, liegt dein Stand nur in dem
                  Browser, den du dabei benutzt hast. Löschst du die
                  Website-Daten oder schließt du einen privaten Tab, ist er weg.
                </More>
              </>
            ) : (
              <>
                <p>
                  Dein Fortschritt liegt nur in dem Browser, in dem du gelernt
                  hast. Löschst du die Website-Daten oder schließt du einen
                  privaten Tab, ist er weg, denn eine Kopie gibt es nicht.
                </p>
                <More id="mehrere-geraete">
                  In einem anderen Browser oder auf einem anderen Gerät fängst du
                  von vorn an. Abgleichen lassen sich die Stände zurzeit nicht.
                </More>
              </>
            ),
          },
          {
            id: "konto-loeschen",
            topic: "Daten löschen",
            question: facts.account
              ? "Wie lösche ich mein Konto oder exportiere meine Daten?"
              : "Wie lösche ich meine Daten?",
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
                Deinen Lernfortschritt löschst du im Browser mit den
                Website-Daten. Datenschutzanfragen kannst du an {MAIL} schicken.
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
                an. Möchtest du eine Antwort, schreib mir an {MAIL}.
              </>
            ) : (
              <>
                Schreib mir an {MAIL}. Am meisten helfen mir der Link zur Seite
                und ein Satz dazu, was nicht stimmt.
              </>
            ),
          },
        ],
      },
    ],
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
  const accountNeed = `Only for the ${word(facts.accountCourses)} foundation courses and the PDF of the book. The test tasks, workshops, practical examples, AI check, the book in the browser and the ${word(facts.openCourses)} visual-learning courses work without one.`;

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
                . It takes about 5&nbsp;minutes and gives you exercises and one
                of the{" "}
                <To href="/kurse" locale="en">
                  {word(facts.courseCount)} courses
                </To>{" "}
                that fit you.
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
            question: "Can I repeat a quiz?",
            answer: `Yes. You see an explanation after every answer. A final quiz has a time limit of ${quizMinutes.min} to ${quizMinutes.max}\u00a0minutes, depending on the course. What counts as completion also depends on the course: passing the final quiz, submitting a task or finishing all lessons.`,
          },
          {
            id: "abschlussdokumente",
            topic: "Completion documents",
            question: "What do the completion documents mean?",
            answer:
              "Once you have completed a course, you can download a document about it. Your browser creates it, with no check by the server and no certification body behind it. On its own it is not enough as evidence for Article 4 of the AI Act. Your company needs legal advice on what is enough.",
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
                synthetic, the processes are simulated, and no real email is
                sent. Before you use such a process in your company, read the
                provider&apos;s documentation and sort out data flows,
                permissions and approvals.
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
          {
            id: "grenzen",
            topic: "Accuracy and law",
            question: "Can I rely on the content?",
            answer: (
              <>
                Law, products, prices and figures change, and I do not monitor
                the sources all the time. The courses, articles and{" "}
                {facts.bookCount === 1 ? "book" : "books"} do not replace legal
                advice. Before an important decision, look at the current source,
                for EU law on {EUR_LEX}. The statements about the law on this
                page were last checked on{" "}
                <time dateTime={LEGAL_REVIEW_DATE}>8&nbsp;August 2026</time>.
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
            topic: "Account",
            question: "Do I need an account?",
            answer: facts.account ? (
              `${accountNeed} An account stores your progress and syncs it across your devices.`
            ) : (
              <>
                <p>{accountNeed}</p>
                <More id="anmeldung">
                  No sign-in method is enabled at the moment, so the foundation
                  courses are temporarily unavailable.
                </More>
              </>
            ),
          },
          ...(facts.account
            ? [
                {
                  id: "anmeldung",
                  topic: "Sign-in",
                  question: "How do I sign in?",
                  answer: (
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
                  ),
                },
              ]
            : []),
          {
            id: "fortschritt-weg",
            topic: "Learning progress",
            question: "Why has my learning progress disappeared?",
            answer: facts.account ? (
              <>
                <p>
                  Sign in with your learning account and your saved progress
                  comes back. It is the same on every device.
                </p>
                <More id="mehrere-geraete">
                  If you learned without signing in, your progress is only in the
                  browser you used. It is gone once you clear the site data or
                  close a private tab.
                </More>
              </>
            ) : (
              <>
                <p>
                  Your progress is only in the browser you learned in. It is gone
                  once you clear the site data or close a private tab, because
                  there is no copy.
                </p>
                <More id="mehrere-geraete">
                  In another browser or on another device you start from the
                  beginning. Progress cannot be synced at the moment.
                </More>
              </>
            ),
          },
          {
            id: "konto-loeschen",
            topic: "Deleting data",
            question: facts.account
              ? "How do I delete my account or export my data?"
              : "How do I delete my data?",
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
                You delete your learning progress in the browser, together with
                the site data. You can send privacy requests to {MAIL}.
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
                . You need no account and give no email address. If you would
                like a reply, write to me at {MAIL}.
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
