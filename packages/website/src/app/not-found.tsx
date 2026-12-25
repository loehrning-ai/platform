import Link from "next/link";
import {
  SITE_BUTTON,
  SITE_CONTAINER,
  SITE_H2,
  SITE_LINK,
  SITE_PAPER,
  SITE_ROW,
  SITE_ROW_TITLE,
} from "@/components/site/classes";
import { PageHead } from "@/components/site/page-head";
import { cx } from "@/components/werk/cx";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";
import { TIM_ENTITY } from "@/lib/seo/entity";

interface NotFoundRoute {
  readonly href: string;
  readonly label: string;
  readonly body: string;
}

const COPY: Record<
  Locale,
  {
    readonly title: string;
    readonly body: string;
    readonly home: string;
    readonly routesTitle: string;
    readonly routes: readonly NotFoundRoute[];
    readonly report: string;
    readonly reportLink: string;
    readonly sheetTask: string;
    readonly sheetQuestion: string;
    readonly sheetNote: string;
  }
> = {
  de: {
    title: "Seite nicht gefunden.",
    body: "Diese Seite gibt es nicht oder sie ist umgezogen.",
    home: "Zur Startseite",
    routesTitle: "Hier geht es weiter",
    routes: [
      {
        href: "/tests",
        label: "Tests",
        body: "Alltagsaufgaben, die du mit deiner KI selbst ausprobieren kannst.",
      },
      {
        href: "/workshops",
        label: "Workshops",
        body: "KI bei Aufgaben im Büro üben, an den Dateien einer erfundenen Firma.",
      },
      {
        href: "/kurse",
        label: "Kurse",
        body: "Kostenlose Kurse zu KI, von den Grundlagen bis zum AI Act.",
      },
      {
        href: "/blog",
        label: "Blog",
        body: "Artikel über den EU AI Act und über KI in der Ausbildung.",
      },
    ],
    report: "Führt ein Link auf loehrning.ai hierher? Dann schreib mir kurz.",
    reportLink: "Kaputten Link melden",
    sheetTask: "Aufgabe",
    sheetQuestion: "Findet deine KI diese Seite?",
    sheetNote: "Noch nicht ausgefüllt",
  },
  en: {
    title: "Page not found.",
    body: "This page does not exist or has moved.",
    home: "Back to home",
    routesTitle: "Where to go from here",
    routes: [
      {
        href: "/tests",
        label: "Tests",
        body: "Everyday tasks you can try with your own AI.",
      },
      {
        href: "/workshops",
        label: "Workshops",
        body: "Practise office tasks with AI on the files of an invented firm.",
      },
      {
        href: "/kurse",
        label: "Courses",
        body: "Free courses on AI, from the basics to the AI Act.",
      },
      {
        href: "/blog",
        label: "Blog",
        body: "Articles about the EU AI Act and AI in vocational training.",
      },
    ],
    report: "Did a link on loehrning.ai bring you here? Please send me a note.",
    reportLink: "Report a broken link",
    sheetTask: "Task",
    sheetQuestion: "Can your AI find this page?",
    sheetNote: "Not filled in yet",
  },
};

const ASSISTANTS = ["ChatGPT", "Gemini", "Copilot"] as const;

/** A test sheet nobody has filled in: the site's own way of saying "404". */
function BlankSheet({ copy }: { readonly copy: (typeof COPY)[Locale] }) {
  return (
    <div
      className={cx(
        SITE_PAPER,
        "w-full max-w-[26rem] justify-self-center px-7 pb-8 pt-7 text-[#121212] sm:px-9 lg:justify-self-end",
      )}
    >
      <p className="font-headline text-xl font-semibold">
        {copy.sheetTask}{" "}
        <span className="block text-[5.5rem] leading-none tracking-[-0.03em]">
          404
        </span>
      </p>
      <p className="mt-4 text-lg font-bold leading-snug">
        {copy.sheetQuestion}
      </p>
      <ul aria-hidden="true" className="mt-5 border-b border-hairline">
        {ASSISTANTS.map((assistant) => (
          <li
            key={assistant}
            className="flex items-center justify-between gap-4 border-t border-hairline py-2.5 text-[1.0625rem]"
          >
            {assistant}
            <span className="size-5 rounded-full border-[1.5px] border-[#827970]" />
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[1.0625rem] text-muted-foreground">
        {copy.sheetNote}
      </p>
    </div>
  );
}

export default async function NotFound() {
  const locale = await getRequestLocale();
  const copy = COPY[locale];

  return (
    <>
      <PageHead
        band="apricot"
        title={copy.title}
        titleClassName="max-w-[12ch]"
        lead={copy.body}
        picture={<BlankSheet copy={copy} />}
      >
        <Link href={localizeHref("/", locale)} className={SITE_BUTTON}>
          {copy.home}
        </Link>
      </PageHead>

      <section className={cx(SITE_CONTAINER, "py-14 lg:py-24")}>
        <h2 className={SITE_H2}>{copy.routesTitle}</h2>
        <ul className="mt-8 border-b border-foreground">
          {copy.routes.map((route) => (
            <li key={route.href} className="border-t border-foreground">
              <Link
                href={localizeHref(route.href, locale)}
                className={cx(
                  SITE_ROW,
                  "grid gap-x-16 gap-y-1.5 py-6 lg:grid-cols-2 lg:items-baseline",
                )}
              >
                <span className={SITE_ROW_TITLE}>{route.label}</span>
                <span className="max-w-[56ch] text-lg leading-relaxed text-muted-foreground">
                  {route.body}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-[65ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
          {copy.report}
        </p>
        <a href={`mailto:${TIM_ENTITY.email}`} className={SITE_LINK}>
          {copy.reportLink}
        </a>
      </section>
    </>
  );
}
