import Link from "next/link";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { TIM_ENTITY } from "@/lib/seo/entity";
import { SITE_CONTAINER, SITE_H1, SITE_H2, SITE_LEAD } from "@/components/site/classes";
import "@/components/site/bands.css";

/*
 * A draft on purpose. Every sentence here binds Tim in public, so the page
 * describes a plan until Tim has confirmed the rules. Then it gets a version,
 * and each round file names the version it was tested under.
 */

const RULES: readonly {
  readonly title: string;
  readonly text: readonly string[];
}[] = [
  {
    title: "Die Lösung steht vorher fest",
    text: [
      "Zu jeder Aufgabe ist aufgeschrieben, woran man eine richtige Antwort erkennt. Bei sieben Aufgaben vergleicht ein Programm die Lösung mit dem Blatt. Beim Ausweis steht sie im Gesetz, die Links sind bei der Lösung.",
      "Die Frist in der E-Mail und der Preis des Ausweises müssen am Tag des Chats noch gelten. Ändert sich etwas an Blatt, Frage oder Lösung, beginnt die Aufgabe von vorn.",
    ],
  },
  {
    title: "Ich nehme die kostenlosen Versionen",
    text: [
      "In der ersten Runde sind ChatGPT, Gemini und Copilot dran, so wie man sie ohne Abo bekommt. Zeigt die App den Namen des Modells an, steht er im Ergebnis.",
    ],
  },
  {
    title: "Jede KI bekommt drei Versuche",
    text: [
      "Jeder Versuch beginnt in einem neuen Chat mit derselben Frage und demselben Bild. Nur die Frage zum Ausweis kommt ohne Bild aus.",
      "Mache ich selbst einen Fehler und vergesse zum Beispiel das Bild, wiederhole ich den Versuch und schreibe es dazu.",
    ],
  },
  {
    title: "Es zählt die erste Antwort",
    text: [
      "Ich frage nicht nach und helfe nicht. Stellt die App nur eine Rückfrage, ist die Antwort falsch.",
      "Nennt sie mehrere Möglichkeiten, muss klar sein, welche sie empfiehlt. Verbessert sie sich selbst, zählt die letzte Aussage.",
    ],
  },
  {
    title: "Richtig heißt: alle Punkte stimmen",
    text: [
      "Jede Lösung hat drei bis fünf Punkte. Fehlt einer, gilt die Antwort als falsch, und ich schreibe dazu, welcher.",
      "Weitere richtige Angaben schaden nicht. Ein zusätzlicher Fehler macht die Antwort falsch, wenn jemand deshalb etwas Falsches tun würde.",
      "Den Link zum Preis des Ausweises öffne ich am Tag des Chats. Ist die Seite der Behörde gestört, versuche ich es am nächsten Tag noch einmal. Die Störung zählt nicht gegen die App.",
      "Ist der Preis in der Antwort falsch, schreibe ich dazu, ob auf der verlinkten Seite der richtige steht. An der Wertung ändert das nichts.",
    ],
  },
  {
    title: "Was ich als „nicht\u00a0möglich“ zeige",
    text: [
      "Manchmal nimmt eine App die Aufgabe gar nicht an, etwa weil das Hochladen gesperrt, ein Limit erreicht oder der Dienst gestört ist. Solche Versuche stehen neben dem Ergebnis und zählen nicht mit.",
      "Nimmt die App das Bild an und kann es nicht lesen, ist die Antwort falsch.",
    ],
  },
  {
    title: "Alle Antworten werden öffentlich",
    text: [
      "Zu jeder Aufgabe kommen alle Antworten ungekürzt auf die Seite, mit Datum und Uhrzeit. Eine Runde bleibt danach stehen, wie sie ist. Eine Korrektur kommt darunter.",
    ],
  },
  {
    title: "Ohne Geld der Anbieter",
    text: [
      "Die Tests sollen ohne Geld und ohne Gratiszugänge der getesteten Anbieter auskommen. Geld verdienen möchte ich mit KI-Tests und Workshops für Firmen.",
      "Claude, eine KI von Anthropic, hilft mir bei der Website, den Aufgaben und den Texten. Deshalb teste ich Claude in der ersten Runde nicht mit. Bei Meta war ich angestellt, auch Meta AI ist deshalb nicht dabei.",
      "Für OpenAI, Google und Microsoft habe ich nie gearbeitet. Anteile an ihnen oder an Meta habe ich nicht.",
      "Die Chats führe ich selbst, und die Antworten bewerte ich selbst.",
    ],
  },
];

/** How Tim plans to test, what three runs cannot show and how to object. */
export function RulesPage({ locale }: { readonly locale: Locale }) {
  return (
    <article lang="de">
      <div className={`${SITE_CONTAINER} pb-10 pt-10 lg:pb-16 lg:pt-20`}>
        <h1 className={SITE_H1}>So teste ich</h1>
        <p className={`${SITE_LEAD} mt-6 max-w-[52ch] text-muted-foreground`}>
          Das ist mein Plan für die erste Runde. Du kannst die Aufgaben schon
          jetzt genauso mit deiner KI ausprobieren.
        </p>
        <p className="mt-3 text-muted-foreground">
          Entwurf vom 25. Dezember 2026. Getestet habe ich noch nichts.
        </p>
      </div>

      <ol className={SITE_CONTAINER}>
        {RULES.map((rule) => (
          <li
            key={rule.title}
            className="grid gap-3 border-t border-foreground py-7 lg:grid-cols-2 lg:gap-16 lg:py-10"
          >
            <h2 className={`${SITE_H2} max-w-[18ch] lg:text-4xl`}>
              {rule.title}
            </h2>
            <div className="max-w-[56ch] space-y-3 text-lg leading-relaxed">
              {rule.text.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <section data-day="mittag" className="mt-12 bg-[var(--day-ground)] lg:mt-20">
        <div
          className={`${SITE_CONTAINER} grid gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-20`}
        >
          <div>
            <h2 className={SITE_H2}>Was drei Versuche nicht zeigen</h2>
            <div className="mt-4 max-w-[56ch] space-y-3 text-lg leading-relaxed">
              <p>
                Drei Versuche zeigen, ob ein Fehler vorkommt. Wie oft er
                vorkommt, zeigen sie nicht. Deshalb gibt es hier keine
                Prozentzahlen und keine Rangliste.
              </p>
              <p>
                Die Apps ändern sich laufend. Ein Ergebnis gilt für den Tag, an
                dem ich getestet habe.
              </p>
            </div>
          </div>
          <div>
            <h2 className={SITE_H2}>Du hast einen Fehler gefunden?</h2>
            <p className="mt-4 max-w-[56ch] text-lg leading-relaxed">
              Schreib mir an{" "}
              <a
                href={`mailto:${TIM_ENTITY.email}?subject=${encodeURIComponent("Fehler im Test")}`}
                className="font-bold underline underline-offset-4"
              >
                {TIM_ENTITY.email}
              </a>
              . Schreib dazu, welche Aufgabe du meinst und was daran nicht
              stimmt.
            </p>
            <p className="mt-6">
              <Link
                href={localizeHref("/tests", locale)}
                prefetch={false}
                className="text-lg font-bold underline underline-offset-4"
              >
                Zu den acht Aufgaben
              </Link>
            </p>
          </div>
        </div>
      </section>
    </article>
  );
}
