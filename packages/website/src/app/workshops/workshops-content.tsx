import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Workshop, WorkshopNumber } from "@/lib/workshops";
import { letterAnchor } from "@/features/home/lib/letter";
import { localizeHref, type Locale } from "@/lib/i18n/locale";
import { workshopPlakat, type WorkshopPlakat } from "@/lib/plakat/palettes";
import { TIM_ENTITY } from "@/lib/seo/entity";
import { PosterCover } from "@/components/plakat";
import {
  SITE_BUTTON,
  SITE_BUTTON_QUIET,
  SITE_CONTAINER,
  SITE_H2,
  SITE_H3,
  SITE_LEAD,
} from "@/components/site/classes";
import { PageHead } from "@/components/site/page-head";
import { cx } from "@/components/werk/cx";
import "@/components/site/bands.css";
import { splitTitle } from "./workshop-title";

interface Props {
  readonly workshops: readonly Workshop[];
  readonly locale: Locale;
}

/** Workshops the hub calls new. */
const NEW_WORKSHOPS: ReadonlySet<WorkshopNumber> = new Set(["07"]);

/**
 * The recommended first workshop is not "the newest": it stays on this one
 * when a newer one leads the page (workshop-standard 4.2).
 */
const RECOMMENDED_START: WorkshopNumber = "03";

/** What a workshop works on: papers that must prove something, or figures. */
type WorkshopGroup = "documents" | "figures";

const GROUP_OF: Readonly<Record<WorkshopNumber, WorkshopGroup>> = {
  "01": "figures",
  "02": "figures",
  "03": "figures",
  "04": "documents",
  "05": "documents",
  "06": "documents",
  "07": "figures",
};

/**
 * A workshop without a registered poster still gets one; palettes.test.ts
 * keeps every published workshop mapped, so this only guards new entries.
 */
const FALLBACK_POSTER: WorkshopPlakat = { plakat: "lemons", motif: "fan" };

interface WorkshopHubText {
  /** The job it helps with, as the finder beside the title lists it. */
  readonly task: string;
  readonly who: string;
  /** A limit of the case that decides whether it fits. */
  readonly whoNote?: string;
  /** One sentence on what you do. */
  readonly sentence: string;
  readonly needs: string;
  readonly takeaway: string;
}

interface HubCopy {
  readonly title: string;
  readonly lead: string;
  readonly ask: string;
  /** Split around the linked title of the recommended first workshop. */
  readonly start: readonly [before: string, after: string];
  readonly finder: string;
  readonly empty: string;
  readonly isNew: string;
  readonly view: string;
  readonly groups: Readonly<
    Record<WorkshopGroup, { readonly title: string; readonly lead: string }>
  >;
  readonly labels: {
    readonly who: string;
    readonly time: string;
    readonly needs: string;
    readonly takeaway: string;
  };
  readonly time: (live: number | undefined, self: number) => string;
  /** Takes an already formatted date. */
  readonly heldOn: (date: string) => string;
  /** Said when the slides or the lab are not in the page's language. */
  readonly foreignSlides: string;
  readonly foreignLab: string;
  readonly boundary: string;
  readonly team: {
    readonly title: string;
    readonly text: readonly string[];
    readonly portraitAlt: string;
    readonly selfTitle: string;
    /** Takes the numbers of the workshops whose slides have a presenter view. */
    readonly selfText: (numbers: readonly string[]) => string;
  };
  readonly workshops: Readonly<Record<string, WorkshopHubText>>;
}

const HUB_COPY: Readonly<Record<Locale, HubCopy>> = {
  de: {
    title: "KI-Workshops zum Mitmachen",
    lead: "Du übst an den Dateien einer erfundenen Firma, was KI bei einer Aufgabe im Büro kann und wo sie sich irrt. Folien, Übungen und Dateien sind kostenlos und ohne Anmeldung offen.",
    ask: "Workshop anfragen",
    start: [
      "Zum Einstieg passt ",
      ". Dafür reicht ein Browser.",
    ],
    finder: "Was steht bei dir an?",
    empty: "Derzeit ist kein Workshop veröffentlicht.",
    isNew: "Neu:",
    view: "Workshop ansehen",
    groups: {
      documents: {
        title: "Angebote, Prüfungen und Fragebögen",
        lead: "Du arbeitest mit mehreren Dokumenten und belegst jede Antwort mit der Stelle, an der sie steht.",
      },
      figures: {
        title: "Berichte, Prognosen und Auswertungen",
        lead: "Du prüfst Zahlen aus einer KI oder einem Bericht, bevor jemand danach entscheidet.",
      },
    },
    labels: {
      who: "Für wen",
      time: "Dauer",
      needs: "Du brauchst",
      takeaway: "Du nimmst mit",
    },
    time: (live, self) =>
      live === undefined
        ? `Etwa ${self} Minuten allein`
        : `${live} Minuten in der Gruppe, etwa ${self} allein`,
    heldOn: (date) => `Live gehalten am ${date}.`,
    foreignSlides: "Die Folien sind auf Englisch.",
    foreignLab: "Das Labor im Browser ist auf Englisch.",
    boundary:
      "Alle Übungsfirmen sind erfunden, echte Zahlen haben eine Quelle. Die KI-Antworten im Material sind aufgezeichnet oder für die Übung geschrieben.",
    team: {
      title: "Ein Workshop für dein Team",
      text: [
        "Ich halte ihn selbst, zu einem Thema von dieser Seite oder zu einem Ablauf aus eurem Betrieb. Frag mich auch, wenn ihr dabei mit euren eigenen Dateien arbeiten wollt.",
        "Schreib mir, worum es geht, wie viele ihr seid und wann es euch passt.",
      ],
      portraitAlt: "Tim Löhr vor der Golden Gate Bridge",
      selfTitle: "Mit den Folien selbst moderieren",
      selfText: (numbers) =>
        `Zu ${workshopList(numbers, "und")} gibt es Folien mit einer Moderationsansicht und Notizen. Öffne die Folien am Computer und drück P.`,
    },
    workshops: {
      "ursachen-mit-ki-finden": {
        task: "Fehlende Bestellungen erklären",
        who: "Onlinehandel",
        sentence:
          "Du verbindest Claude mit der Datenbank eines Onlineshops und prüfst, warum die Bestellungen aus Deutschland zurückgehen.",
        needs:
          "Zum Nachmachen Claude Desktop, Node.js und einmal Python. Das geplante Briefing gibt es ab Claude Pro.",
        takeaway: "Eine belegte Ursache und ein Morgenbriefing aus der Datenbank",
      },
      "angebote-mit-ki-vergleichen": {
        task: "Angebote vergleichen",
        who: "Einkauf",
        sentence:
          "Du bringst drei Angebote für Versandkartons auf dieselbe Basis und findest heraus, welches geliefert und bezahlt am wenigsten kostet.",
        needs: "Ein Claude-Konto mit Codeausführung, jeder Plan reicht",
        takeaway:
          "Eine Vergleichsbasis für den nächsten Einkauf und eine Tabelle, in der jede Zahl ihre Stelle hat",
      },
      "audit-vorbereitung-mit-ki": {
        task: "Eine Prüfung vorbereiten",
        who: "Büro und Buchhaltung",
        whoNote: "Der Fall und die Gesetze stammen aus Nordmazedonien.",
        sentence:
          "Du ordnest mit Claude die Papiere einer Firma, zu der in vier Tagen der Arbeitsinspektor kommt, und findest die Lücken.",
        needs: "Ein Claude-Konto mit Codeausführung, jeder Plan reicht",
        takeaway: "Ein Register der Nachweise, das du wieder nutzen kannst",
      },
      "esg-berichte-mit-ki": {
        task: "ESG-Fragebögen beantworten",
        who: "Geschäftsführung und Vertrieb",
        sentence:
          "Ein Weingut muss drei ESG-Anfragen beantworten. Du prüfst, welche Aussagen seine 13 Dateien belegen und wo ein Dokument fehlt.",
        needs:
          "In der Gruppe Stift und Handy, allein ein Claude-Konto mit Codeausführung, jeder Plan reicht",
        takeaway:
          "Ein Nachweisregister und einen Claude-Skill, der die nächste Anfrage genauso prüft",
      },
      "datenbereitschaft-fuer-ki": {
        task: "Zahlen aus der KI prüfen",
        who: "Datenanalyse und Controlling",
        sentence:
          "Eine KI rechnet aus richtigen Daten eine falsche Tabelle. Du findest den Fehler und füllst die Fragekarte für eine eigene Zahl aus.",
        needs: "Einen Browser, Papier und Stift, kein KI-Konto",
        takeaway: "Eine Fragekarte mit fünf Kästchen für jede Zahl, die du weitergibst",
      },
      "geschaeftsberichte-mit-ki-lesen": {
        task: "Monatsberichte lesen",
        who: "Controlling und Finanzen",
        sentence:
          "Du legst fest, was die Kennzahlen eines Monatsberichts bedeuten, und verfolgst eine Zahl bis zur Datenzeile zurück.",
        needs: "Die Claude-Desktop-App und einen Plan mit Claude Code (Pro oder Max)",
        takeaway:
          "Einen Steckbrief für deine Kennzahlen und einen Claude-Skill für den nächsten Bericht",
      },
      "ki-prognosen-einschaetzen": {
        task: "Prognosen prüfen",
        who: "Planung und Disposition",
        sentence:
          "Du vergleichst eine Wochenprognose mit ihren alten Fehlern und legst fest, welche Menge du planst und wann ein Mensch entscheidet.",
        needs: "Einen Browser, kein KI-Konto",
        takeaway: "Eine Prüfregel, nach der du eine Prognose freigibst oder anhältst",
      },
    },
  },
  en: {
    title: "Hands-on AI workshops",
    lead: "You practise on the files of an invented company and see what AI can do with an office task and where it goes wrong. Slides, exercises and files are free and open without an account.",
    ask: "Ask for a workshop",
    start: [
      "A good first one is ",
      ". A browser is all you need for it.",
    ],
    finder: "What are you working on?",
    empty: "No workshop is currently published.",
    isNew: "New:",
    view: "View workshop",
    groups: {
      documents: {
        title: "Offers, audits and questionnaires",
        lead: "You work with several documents and back every answer with the place it comes from.",
      },
      figures: {
        title: "Reports, forecasts and analyses",
        lead: "You check figures from an AI or a report before somebody decides on them.",
      },
    },
    labels: {
      who: "Who it is for",
      time: "Time",
      needs: "You need",
      takeaway: "You take home",
    },
    time: (live, self) =>
      live === undefined
        ? `About ${self} minutes on your own`
        : `${live} minutes in a group, about ${self} on your own`,
    heldOn: (date) => `Run live on ${date}.`,
    foreignSlides: "The slides are in German.",
    foreignLab: "The browser lab is in German.",
    boundary:
      "All practice companies are invented, and real figures have a source. The AI answers in the materials are recorded or written for the exercise.",
    team: {
      title: "A workshop for your team",
      text: [
        "I run it myself, on a topic from this page or on a process from your own company. Ask me too if you would like to work with your own files.",
        "Tell me what it is about, how many of you there are and when it would suit you.",
      ],
      portraitAlt: "Tim Löhr in front of the Golden Gate Bridge",
      selfTitle: "Run it yourself with the slides",
      selfText: (numbers) =>
        `${workshopList(numbers, "and")} ${numbers.length === 1 ? "has" : "have"} slides with a presenter view and notes. Open the slides on a computer and press P.`,
    },
    workshops: {
      "ursachen-mit-ki-finden": {
        task: "Explain missing orders",
        who: "Online retail",
        sentence:
          "You connect Claude to an online shop's database and check why orders from Germany are falling.",
        needs:
          "To replay it, Claude Desktop, Node.js and Python once. The scheduled briefing starts with Claude Pro.",
        takeaway: "A proven cause and a morning briefing from the database",
      },
      "angebote-mit-ki-vergleichen": {
        task: "Compare offers",
        who: "Purchasing",
        sentence:
          "You bring three offers for shipping boxes onto the same basis and find out which one costs least, delivered and paid.",
        needs: "A Claude account with code execution, any plan will do",
        takeaway:
          "A comparison basis for your next purchase and a table in which every number has its source",
      },
      "audit-vorbereitung-mit-ki": {
        task: "Prepare for an audit",
        who: "Office and accounting",
        whoNote: "The case and the laws are from North Macedonia.",
        sentence:
          "With Claude you sort the papers of a firm that expects the labour inspector in four days, and you find the gaps.",
        needs: "A Claude account with code execution, any plan will do",
        takeaway: "A register of the evidence that you can use again",
      },
      "esg-berichte-mit-ki": {
        task: "Answer ESG questionnaires",
        who: "Management and sales",
        sentence:
          "A winery has to answer three ESG requests. You check which statements its 13 files support and where a document is missing.",
        needs:
          "In a group a pen and a phone, on your own a Claude account with code execution, any plan will do",
        takeaway:
          "An evidence register and a Claude skill that checks the next request the same way",
      },
      "datenbereitschaft-fuer-ki": {
        task: "Check figures from an AI",
        who: "Data analysis and finance",
        sentence:
          "An AI builds a wrong table from correct data. You find the mistake and fill in the question card for a number of your own.",
        needs: "A browser, paper and a pen, no AI account",
        takeaway: "A question card with five boxes for every number you pass on",
      },
      "geschaeftsberichte-mit-ki-lesen": {
        task: "Read monthly reports",
        who: "Finance teams",
        sentence:
          "You pin down what the metrics in a monthly report mean and trace one figure back to its data row.",
        needs: "The Claude desktop app and a plan with Claude Code (Pro or Max)",
        takeaway:
          "A card that defines your metrics and a Claude skill for the next report",
      },
      "ki-prognosen-einschaetzen": {
        task: "Check forecasts",
        who: "Planning and scheduling",
        sentence:
          "You compare a weekly forecast with its past errors and set the quantity you plan and when a person decides.",
        needs: "A browser, no AI account",
        takeaway: "A rule for when you release a forecast and when you stop it",
      },
    },
  },
};

/** "Workshop 02" or "den Workshops 02, 03 und 04". */
function workshopList(numbers: readonly string[], and: "und" | "and"): string {
  if (numbers.length === 1) return `Workshop ${numbers[0]}`;
  const list = `${numbers.slice(0, -1).join(", ")} ${and} ${numbers.at(-1)}`;
  return and === "und" ? `den Workshops ${list}` : `Workshops ${list}`;
}

/** The hub's words for a workshop; the registry's own until it has some. */
function hubText(workshop: Workshop, locale: Locale): WorkshopHubText {
  return (
    HUB_COPY[locale].workshops[workshop.slug] ?? {
      task: workshop.topic,
      who: workshop.audience[0] ?? workshop.topic,
      sentence: workshop.summary,
      needs: workshop.needs[0] ?? "",
      takeaway: workshop.outcome,
    }
  );
}

/**
 * Hub order: newest first, so the latest workshop leads the page. The
 * registry order stays untouched for machine surfaces.
 */
export function orderWorkshopsForHub(
  workshops: readonly Workshop[],
): readonly Workshop[] {
  return [...workshops].sort((a, b) => b.number.localeCompare(a.number));
}

/** Newest first inside each group; the group with the newest one leads. */
function groupWorkshops(
  ordered: readonly Workshop[],
): readonly (readonly [WorkshopGroup, readonly Workshop[]])[] {
  const groups = new Map<WorkshopGroup, Workshop[]>();
  for (const workshop of ordered) {
    const group = GROUP_OF[workshop.number];
    groups.set(group, [...(groups.get(group) ?? []), workshop]);
  }
  return [...groups];
}

/** Every HTML deck opens its presenter view on P (02 to 07). */
function hasPresenterView(workshop: Workshop): boolean {
  return workshop.materials.some(
    (material) =>
      material.role === "presenter" ||
      (material.role === "deck" && material.kind === "html"),
  );
}

function languageNote(workshop: Workshop, locale: Locale): string | undefined {
  const foreign = (role: "deck" | "lab") =>
    workshop.materials.some(
      (material) => material.role === role && material.language !== locale,
    );
  if (foreign("deck")) return HUB_COPY[locale].foreignSlides;
  if (foreign("lab")) return HUB_COPY[locale].foreignLab;
  return undefined;
}

/** The date stays on one line. */
function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(new Date(`${iso}T00:00:00Z`))
    .replaceAll(" ", "\u00a0");
}

/** Facts read as sentences once a second one follows. */
function sentences(first: string, second: string | undefined): string {
  if (!second) return first;
  return `${first.endsWith(".") ? first : `${first}.`} ${second}`;
}

const TEXT_LINK =
  "font-bold text-foreground underline decoration-1 underline-offset-4 outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground";

/**
 * The link's ::after covers its whole row, so the poster and the facts are
 * clickable too, and the row shows the focus ring.
 */
const ROW_FOCUS =
  "has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-solid has-[a:focus-visible]:outline-foreground";
const ROW_LINK =
  "after:absolute after:inset-0 supports-[selector(:has(*))]:focus-visible:outline-none";

export function WorkshopsContent({ workshops, locale }: Props) {
  const copy = HUB_COPY[locale];
  const ordered = orderWorkshopsForHub(workshops);
  const [newest, ...others] = ordered;
  const groups = groupWorkshops(others);
  const listed = [newest, ...groups.flatMap(([, members]) => members)].filter(
    (workshop): workshop is Workshop => workshop !== undefined,
  );
  const first = workshops.find(
    (workshop) => workshop.number === RECOMMENDED_START,
  );
  const withPresenter = workshops
    .filter(hasPresenterView)
    .map((workshop) => workshop.number)
    .sort();
  const askHref = localizeHref(`/#${letterAnchor("workshop")}`, locale);

  return (
    <div>
      <PageHead
        title={copy.title}
        titleClassName="max-w-[15ch]"
        lead={copy.lead}
        picture={
          listed.length > 0 ? (
            <Finder workshops={listed} locale={locale} />
          ) : undefined
        }
      >
        <Link href={askHref} prefetch={false} className={SITE_BUTTON}>
          {copy.ask}
        </Link>
        {first ? (
          <p className="mt-6 max-w-[46ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
            {copy.start[0]}
            <Link
              href={localizeHref(`/workshops/${first.slug}`, locale)}
              prefetch={false}
              className={TEXT_LINK}
            >
              {first.title}
            </Link>
            {/* A title that ends in its own question mark needs no full stop. */}
            {/[?!.]$/.test(first.title)
              ? copy.start[1].replace(/^\./, "")
              : copy.start[1]}
          </p>
        ) : null}
      </PageHead>

      {newest ? (
        <div className={SITE_CONTAINER}>
          <NewestWorkshop workshop={newest} locale={locale} />
        </div>
      ) : (
        <p
          role="status"
          className={`${SITE_CONTAINER} pb-16 text-lg text-muted-foreground`}
        >
          {copy.empty}
        </p>
      )}

      {groups.map(([group, members]) => (
        <section
          key={group}
          aria-labelledby={`workshops-${group}`}
          className={`${SITE_CONTAINER} pt-16 lg:pt-28`}
        >
          <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2">
            <h2 id={`workshops-${group}`} className={SITE_H2}>
              {copy.groups[group].title}
            </h2>
            <p className={`${SITE_LEAD} max-w-[46ch] text-muted-foreground`}>
              {copy.groups[group].lead}
            </p>
          </div>
          <ul className="mt-8 border-b border-foreground lg:mt-12">
            {members.map((workshop) => (
              <li key={workshop.slug} className="border-t border-foreground">
                <WorkshopRow workshop={workshop} locale={locale} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {listed.length > 0 ? (
        <p
          className={`${SITE_CONTAINER} pt-8 text-[1.0625rem] leading-relaxed text-muted-foreground`}
        >
          <span className="block max-w-[65ch]">{copy.boundary}</span>
        </p>
      ) : null}

      <TeamBand
        withPresenter={withPresenter}
        askHref={askHref}
        locale={locale}
      />
    </div>
  );
}

/**
 * The jobs the workshops help with, each a jump to its workshop. From lg only:
 * on a phone the rows are as short as this list would be.
 */
function Finder({
  workshops,
  locale,
}: {
  readonly workshops: readonly Workshop[];
  readonly locale: Locale;
}) {
  return (
    <nav aria-labelledby="workshop-finder" className="hidden lg:block">
      <p id="workshop-finder" className="pb-3 text-lg font-bold">
        {HUB_COPY[locale].finder}
      </p>
      <ul className="border-b border-foreground">
        {workshops.map((workshop) => {
          const text = hubText(workshop, locale);
          return (
            <li key={workshop.slug} className="border-t border-foreground">
              <a
                href={`#workshop-${workshop.slug}`}
                className="group flex min-h-12 items-baseline justify-between gap-6 py-2.5 text-[1.0625rem] outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <span className="group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
                  {text.task}
                </span>
                <span className="text-right text-muted-foreground">
                  {text.who}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The workshop's own poster. Decorative: the heading names the workshop. */
function Poster({ workshop }: { readonly workshop: Workshop }) {
  const poster = workshopPlakat(workshop.slug) ?? FALLBACK_POSTER;
  return (
    <div aria-hidden="true" data-workshop-tile="">
      <PosterCover
        plakat={poster.plakat}
        motif={poster.motif}
        numeral={workshop.number}
      />
    </div>
  );
}

function Fact({
  label,
  children,
}: {
  readonly label: string;
  readonly children: ReactNode;
}) {
  return (
    <div className="grid gap-x-6 border-t border-hairline py-2.5 sm:grid-cols-[8rem_minmax(0,1fr)] lg:gap-x-4 xl:gap-x-6">
      <dt className="font-bold">{label}</dt>
      <dd className="text-muted-foreground text-pretty">{children}</dd>
    </div>
  );
}

/** What people choose by: whose job it is, the time, the needs, the result. */
function Facts({
  workshop,
  locale,
  className,
}: {
  readonly workshop: Workshop;
  readonly locale: Locale;
  readonly className?: string;
}) {
  const copy = HUB_COPY[locale];
  const text = hubText(workshop, locale);
  const { liveRunAt } = workshop.provenance;
  return (
    <dl className={cx("text-[1.0625rem] leading-normal", className)}>
      <Fact label={copy.labels.who}>{sentences(text.who, text.whoNote)}</Fact>
      <Fact label={copy.labels.time}>
        {sentences(
          copy.time(workshop.minutesLive, workshop.minutesSelfStudy),
          liveRunAt ? copy.heldOn(formatDate(liveRunAt, locale)) : undefined,
        )}
      </Fact>
      <Fact label={copy.labels.needs}>
        {sentences(text.needs, languageNote(workshop, locale))}
      </Fact>
      <Fact label={copy.labels.takeaway}>{text.takeaway}</Fact>
    </dl>
  );
}

function NewestWorkshop({
  workshop,
  locale,
}: {
  readonly workshop: Workshop;
  readonly locale: Locale;
}) {
  const copy = HUB_COPY[locale];
  const headingId = `workshop-${workshop.slug}-heading`;
  return (
    <article
      id={`workshop-${workshop.slug}`}
      data-testid="workshop-row"
      aria-labelledby={headingId}
      className={cx(
        "relative grid scroll-mt-24 gap-x-16 gap-y-7 outline-offset-4 md:grid-cols-2 lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)]",
        ROW_FOCUS,
      )}
    >
      <Poster workshop={workshop} />
      <div className="lg:self-end">
        <h2 id={headingId} className={SITE_H2}>
          {NEW_WORKSHOPS.has(workshop.number) ? `${copy.isNew} ` : null}
          {workshop.title}
        </h2>
        <p className={`${SITE_LEAD} mt-4 max-w-[46ch]`}>
          {hubText(workshop, locale).sentence}
        </p>
        <Facts workshop={workshop} locale={locale} className="mt-7" />
        <Link
          href={localizeHref(`/workshops/${workshop.slug}`, locale)}
          prefetch={false}
          // Starts with the visible label (WCAG 2.5.3).
          aria-label={`${copy.view}: ${workshop.title}`}
          className={cx(SITE_BUTTON_QUIET, "mt-5", ROW_LINK)}
        >
          {copy.view}
        </Link>
      </div>
    </article>
  );
}

/**
 * One workshop of a group. The posters stand edge to edge and form one
 * column; on a phone a row is the poster, the title, whose job it is and how
 * long it takes, and everything else waits on the workshop's own page.
 */
function WorkshopRow({
  workshop,
  locale,
}: {
  readonly workshop: Workshop;
  readonly locale: Locale;
}) {
  const copy = HUB_COPY[locale];
  const headingId = `workshop-${workshop.slug}-heading`;
  const text = hubText(workshop, locale);
  const title = splitTitle(workshop.title);
  return (
    <article
      id={`workshop-${workshop.slug}`}
      data-testid="workshop-row"
      aria-labelledby={headingId}
      className={cx(
        "group relative grid scroll-mt-24 grid-cols-[6.5rem_minmax(0,1fr)] -outline-offset-3 min-[360px]:grid-cols-[8rem_minmax(0,1fr)] md:grid-cols-[17rem_minmax(0,1fr)] lg:grid-cols-[22rem_minmax(0,1fr)]",
        ROW_FOCUS,
      )}
    >
      <Poster workshop={workshop} />
      <div className="min-w-0 py-3 pl-4 md:py-6 md:pl-10 lg:pl-16 lg:pt-8">
        <h3
          id={headingId}
          className={cx(SITE_H3, "text-balance max-sm:text-xl max-[359px]:text-lg lg:text-3xl")}
        >
          <Link
            href={localizeHref(`/workshops/${workshop.slug}`, locale)}
            prefetch={false}
            className={cx(
              "outline-none group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-foreground",
              ROW_LINK,
            )}
          >
            {title.head}
            {title.subtitle ? (
              <span className="max-md:sr-only">: {title.subtitle}</span>
            ) : null}
          </Link>
        </h3>
        <p
          data-workshop-meta=""
          className="mt-2 text-[1.0625rem] leading-snug text-muted-foreground md:hidden"
        >
          {text.who}. {copy.time(workshop.minutesLive, workshop.minutesSelfStudy)}.
        </p>
        <p className="mt-3 max-w-[58ch] text-lg leading-relaxed text-pretty max-md:hidden">
          {text.sentence}
        </p>
        <Facts
          workshop={workshop}
          locale={locale}
          className="mt-5 max-md:hidden"
        />
      </div>
    </article>
  );
}

/** Ask Tim for a session, or run one with the slides. */
function TeamBand({
  withPresenter,
  askHref,
  locale,
}: {
  readonly withPresenter: readonly string[];
  readonly askHref: string;
  readonly locale: Locale;
}) {
  const copy = HUB_COPY[locale];
  return (
    <section
      aria-labelledby="workshop-team"
      data-band="acid"
      data-workshop-teams=""
      className="mt-16 lg:mt-28"
    >
      <div
        className={`${SITE_CONTAINER} grid gap-x-16 gap-y-10 py-14 sm:grid-cols-[minmax(0,1fr)_14rem] lg:grid-cols-[minmax(0,1fr)_30rem] lg:py-24`}
      >
        <div>
          <h2 id="workshop-team" className={SITE_H2}>
            {copy.team.title}
          </h2>
          <div className="mt-5 max-w-[52ch] space-y-4 text-lg leading-relaxed">
            {copy.team.text.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <Link
            href={askHref}
            prefetch={false}
            className={`${SITE_BUTTON} mt-7`}
          >
            {copy.ask}
          </Link>
          {withPresenter.length > 0 ? (
            <div className="mt-10 max-w-[36rem] border-t border-[var(--day-ink)] pt-5">
              <h3 className={SITE_H3}>{copy.team.selfTitle}</h3>
              <p className="mt-2 text-lg leading-relaxed">
                {copy.team.selfText(withPresenter)}
              </p>
            </div>
          ) : null}
        </div>
        <Image
          src={TIM_ENTITY.portraitPath}
          width={800}
          height={800}
          alt={copy.team.portraitAlt}
          sizes="(min-width: 1024px) 30rem, (min-width: 640px) 14rem, 60vw"
          className="h-auto w-3/5 self-start sm:w-full"
        />
      </div>
    </section>
  );
}
