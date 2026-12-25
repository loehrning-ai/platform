import Link from "next/link";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { TIM_ENTITY } from "@/lib/seo/entity";
import { LAB_CONTAINER, LAB_H1, LAB_H2, LAB_LEAD } from "./classes";
import "./day.css";

export const RULES_VERSION = "1.0";

const RULES: readonly {
  readonly title: string;
  readonly text: readonly string[];
}[] = [
  {
    title: "Die Lösung steht vorher fest",
    text: [
      "Zu jeder Aufgabe ist aufgeschrieben, woran man eine richtige Antwort erkennt. Blätter und Lösungen habe ich mit Hilfe von Claude vorbereitet. Bevor eine Runde beginnt, rechne ich jede Lösung selbst nach.",
      "Ändert sich später etwas an Blatt, Frage oder Lösung, beginnt die Aufgabe von vorn.",
    ],
  },
  {
    title: "Ich nehme die kostenlosen Versionen",
    text: [
      "Die erste Runde läuft mit ChatGPT, Gemini und Copilot, so wie man sie ohne Abo bekommt. Zeigt die App den Namen des Modells an, schreibe ich ihn dazu.",
    ],
  },
  {
    title: "Jede KI bekommt drei Versuche",
    text: [
      "Jeder Versuch beginnt in einem neuen Chat mit demselben Bild und derselben Frage. Ich frage nicht nach und helfe nicht.",
      "Klappt ein Versuch nicht, etwa weil das Hochladen gesperrt ist, zeige ich das und zähle ihn nicht mit.",
    ],
  },
  {
    title: "Richtig heißt: alle Punkte stimmen",
    text: [
      "Jede Lösung hat drei bis vier Punkte. Fehlt einer, gilt die Antwort als falsch, und ich schreibe dazu, welcher.",
    ],
  },
  {
    title: "Alle Antworten sind öffentlich",
    text: [
      "Ich veröffentliche jede Antwort ungekürzt, mit Datum und Uhrzeit. Eine veröffentlichte Runde ändere ich nicht mehr. Finde ich einen Fehler, steht die Korrektur darunter.",
    ],
  },
  {
    title: "Kein Geld von den Anbietern",
    text: [
      "Ich nehme von den getesteten Anbietern kein Geld und keine Gratiszugänge an.",
      "Claude hilft mir auch, diese Seite zu bauen. Deshalb teste ich Claude in der ersten Runde nicht mit. Bei Meta war ich angestellt, auch Meta AI ist deshalb nicht dabei.",
    ],
  },
];

/** How Tim tests. Version, limits and a way to object. */
export function RulesPage({ locale }: { readonly locale: Locale }) {
  return (
    <article lang="de" data-white-ground="">
      <div className={`${LAB_CONTAINER} pb-10 pt-10 lg:pb-16 lg:pt-20`}>
        <h1 className={LAB_H1}>So teste ich</h1>
        <p className={`${LAB_LEAD} mt-6 max-w-[52ch] text-muted-foreground`}>
          Diese sechs Regeln gelten für jede Runde. Du kannst sie nachmachen und
          prüfen, ob du zum selben Ergebnis kommst.
        </p>
        <p className="mt-3 text-muted-foreground">
          Version {RULES_VERSION} vom 25. Dezember 2026. Die erste Runde steht
          noch aus.
        </p>
      </div>

      <ol className={LAB_CONTAINER}>
        {RULES.map((rule) => (
          <li
            key={rule.title}
            className="grid gap-3 border-t border-foreground py-7 lg:grid-cols-2 lg:gap-16 lg:py-10"
          >
            <h2 className={`${LAB_H2} max-w-[18ch] lg:text-4xl`}>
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
          className={`${LAB_CONTAINER} grid gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-20`}
        >
          <div>
            <h2 className={LAB_H2}>Was drei Versuche nicht zeigen</h2>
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
            <h2 className={LAB_H2}>Du hast einen Fehler gefunden?</h2>
            <p className="mt-4 max-w-[56ch] text-lg leading-relaxed">
              Schreib mir an{" "}
              <a
                href={`mailto:${TIM_ENTITY.email}?subject=${encodeURIComponent("Fehler im Test")}`}
                className="font-bold underline underline-offset-4"
              >
                {TIM_ENTITY.email}
              </a>
              . Ich prüfe jeden Hinweis und schreibe die Korrektur unter das
              Ergebnis.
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
