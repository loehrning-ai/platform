/** The words of /werkzeuge/eigenes-crm around the app. The app has its own. */
import type { Locale } from "@/lib/i18n/locale";
import type { Speaker, SystemId } from "./wishes";

interface Source {
  readonly label: string;
  readonly href: string;
}

interface Step {
  readonly title: string;
  readonly text: string;
  readonly sources?: readonly Source[];
}

interface CrmCopy {
  readonly head: { readonly title: string; readonly lead: string };
  readonly bench: {
    /** The heading of the workbench for people who hear the page. */
    readonly title: string;
    /** Above the large sentence. After a change it must be clear that the sentence is still open. */
    readonly wishFrom: (name: string, isFirst: boolean) => string;
    readonly names: Readonly<Record<Speaker, string>>;
    /** Above the sentence of a fulfilled wish. */
    readonly said: Readonly<Record<Speaker, string>>;
    readonly quote: (sentence: string) => string;
    readonly build: string;
    readonly list: string;
    readonly undo: string;
    readonly undoAll: string;
    readonly undoLabel: (short: string) => string;
    readonly pickLabel: (short: string) => string;
    readonly showLabel: (short: string) => string;
    readonly first: string;
    readonly systems: string;
    readonly systemOpen: (names: string) => string;
    readonly systemLine: (name: string, line: string) => string;
    readonly systemNone: string;
    readonly announce: (short: string, systems: string) => string;
    readonly undone: (short: string) => string;
    readonly end: { readonly title: string; readonly text: string; readonly action: string };
    readonly reads: string;
    readonly writes: string;
    readonly person: string;
    readonly query: string;
    readonly honest: string;
  };
  readonly company: {
    readonly title: string;
    readonly lead: string;
    readonly steps: readonly Step[];
    readonly asOf: string;
  };
  readonly wrong: {
    readonly title: string;
    readonly rows: readonly { readonly title: string; readonly text: string }[];
  };
  readonly buy: { readonly title: string; readonly paragraphs: readonly string[] };
  readonly starter: {
    readonly title: string;
    readonly paragraphs: readonly string[];
    readonly download: string;
    readonly file: string;
    readonly picture: string;
    readonly start: string;
    readonly need: string;
    readonly commands: readonly { readonly code: string; readonly text: string }[];
    readonly windows: string;
    readonly limitTitle: string;
    readonly limit: string;
  };
  readonly offer: { readonly title: string; readonly text: string; readonly action: string };
}

export const listOf = (names: readonly string[], locale: Locale): string =>
  new Intl.ListFormat(locale === "de" ? "de-DE" : "en-GB", { type: "conjunction" }).format(names);

export type SystemNames = Readonly<Record<SystemId, string>>;

const DOCS_DESKTOP = "https://code.claude.com/docs/en/desktop";
const DOCS_MODES = "https://code.claude.com/docs/en/permission-modes";
const DOCS_IAP = "https://docs.cloud.google.com/run/docs/securing/identity-aware-proxy-cloud-run";
const CLOUD_RUN_PRICE = "https://cloud.google.com/run/pricing";

export const CRM_COPY: Readonly<Record<Locale, CrmCopy>> = {
  de: {
    head: {
      title: "Sag, was eure Software können soll",
      lead: "Die erfundene Speichenhof GmbH führt ihre Kunden in einer Excel-Liste. Erfüll einen Wunsch nach dem anderen und sieh zu, wie aus der Liste ein CRM wird.",
    },
    bench: {
      title: "Acht Wünsche an die Software",
      wishFrom: (name, isFirst) => `${isFirst ? "Erster" : "Nächster"} Wunsch von ${name}`,
      names: { jana: "Jana", mehmet: "Mehmet" },
      said: { jana: "Jana aus der Geschäftsführung hat gesagt", mehmet: "Mehmet aus dem Innendienst hat gesagt" },
      quote: (sentence) => `„${sentence}“`,
      build: "Umbauen",
      list: "Alle Wünsche",
      undo: "Rückgängig",
      undoAll: "Alles rückgängig",
      undoLabel: (short) => `${short} rückgängig machen`,
      pickLabel: (short) => `${short} als nächsten Wunsch ansehen`,
      showLabel: (short) => `${short} in der App zeigen`,
      first: "Danach geht es in jeder Reihenfolge weiter.",
      systems: "Verbundene Systeme",
      systemOpen: (names) => `Noch nicht verbunden: ${names}.`,
      systemLine: (name, line) => `${name}: ${line}.`,
      systemNone: "Noch ist kein System mit der App verbunden.",
      announce: (short, systems) => `Umgebaut: ${short}. Verbunden sind ${systems}.`,
      undone: (short) => `Rückgängig gemacht: ${short}.`,
      end: {
        title: "Aus der Excel-Liste ist ein CRM geworden",
        text: "Es kann, was Jana und Mehmet brauchen, und sonst nichts. Eine kleine Fassung davon kannst du mitnehmen und selbst weiterbauen.",
        action: "Zur App zum Mitnehmen",
      },
      reads: "Claude liest",
      writes: "Claude schreibt",
      person: "Ein Mensch entscheidet",
      query: "Was Claude dafür baut",
      honest:
        "Die acht Umbauten sind hier vorbereitet, und verschickt wird nichts. In einer echten Firma schreibst du denselben Satz an Claude Code, und Claude ändert das Programm. Das dauert Minuten bis Stunden, und danach muss es jemand prüfen.",
    },
    company: {
      title: "So geht das in eurer Firma",
      lead: "Programmieren muss dafür niemand können. Ihr braucht aber eine Person, die eure Arbeit kennt und sich ein paar Stunden in der Woche Zeit nimmt.",
      steps: [
        {
          title: "Claude Code einrichten",
          text: "Mit Claude Code schreibt Claude Programme auf deinem Rechner. Du findest es in der Claude-App für Mac und Windows unter „Code“. Für Firmen gibt es ab zwei Personen den Team-Plan. Ein Platz kostet 25 US-Dollar im Monat plus Steuer, bei jährlicher Zahlung 20.",
          sources: [
            { label: "Preise von Claude", href: "https://claude.com/de/pricing" },
            { label: "Anleitung zu Claude Code", href: DOCS_DESKTOP },
          ],
        },
        {
          title: "Mit einer Liste und einem Wunsch anfangen",
          text: "Leg eine Kopie eurer Liste in einen Ordner, öffne ihn in Claude Code und schreib einen Satz wie Mehmet oben. Der nächste Wunsch kommt erst, wenn jemand eine Woche lang mit dem ersten gearbeitet hat.",
        },
        {
          title: "Erst lesen lassen, später schreiben",
          text: "Verbinde BigQuery oder Google Ads zuerst nur mit Leserechten. Wenn die Zahlen in der App ein paar Wochen gestimmt haben, darf sie auch schreiben. Was das Haus verlässt, gibt weiterhin ein Mensch frei.",
        },
        {
          title: "Jeden Umbau ausprobieren",
          text: "Im Modus „Manual“ fragt Claude Code, bevor es eine Datei ändert. Danach probiert eine Person die neue Fassung mit echten Fällen aus. Erst dann bekommen sie die anderen.",
          sources: [{ label: "Modi von Claude Code", href: DOCS_MODES }],
        },
        {
          title: "Die App für alle bereitstellen",
          text: "Solange nur du sie benutzt, bleibt sie auf deinem Rechner. Für das Team kann sie in der EU auf Google Cloud Run laufen, hinter der Anmeldung mit euren Firmenkonten. Zwei Millionen Aufrufe im Monat sind dort frei. Die Datenbank dazu kostet jeden Monat Geld, auch wenn niemand arbeitet.",
          sources: [
            { label: "Anmeldung vor Cloud Run", href: DOCS_IAP },
            { label: "Preise von Cloud Run", href: CLOUD_RUN_PRICE },
          ],
        },
      ],
      asOf: "Preise und Namen geprüft am 26. Dezember 2026.",
    },
    wrong: {
      title: "Was dabei oft schiefgeht",
      rows: [
        {
          title: "Alle dürfen alles",
          text: "Schreibt auf, wer was sehen und wer was ändern darf, bevor der zweite Mensch die App benutzt. Lasst Claude genau das einbauen und probiert es mit einem fremden Konto aus.",
        },
        {
          title: "Kundendaten liegen, wo sie nicht hingehören",
          text: "Schließt mit jedem Anbieter, der sie zu sehen bekommt, einen Vertrag zur Auftragsverarbeitung. Neue Wünsche probiert ihr mit erfundenen Daten aus.",
        },
        {
          title: "Niemand ist zuständig",
          text: "Bestimmt eine Person und eine Vertretung. Sie sammeln die Wünsche, prüfen jeden Umbau und wissen auch in einem Jahr noch, wie alles funktioniert.",
        },
        {
          title: "Es gibt keine Sicherung",
          text: "Sichert die Daten jede Nacht an einem zweiten Ort. Spielt sie einmal im Vierteljahr zurück, damit ihr wisst, dass es geht.",
        },
      ],
    },
    buy: {
      title: "Wann ihr besser kauft",
      paragraphs: [
        "Buchhaltung, Lohn und Kasse solltet ihr kaufen, ebenso alles andere mit gesetzlichen Regeln. Dort ändern sich die Vorschriften jedes Jahr, und der Anbieter baut sie für euch ein.",
        "Auch ein fertiges CRM ist die bessere Wahl, wenn es fast alles kann, was ihr braucht. Selbst bauen lohnt sich dort, wo ihr heute Listen von Hand pflegt, weil kein Programm passt.",
      ],
    },
    starter: {
      title: "Die App zum Mitnehmen",
      paragraphs: [
        "Das ist eine kleine Fassung des CRM von oben, und sie läuft wirklich. Kunden, Bestellungen, Angebote, Anrufliste, Werbung, Montagsseite und acht fertige Fragen sind schon eingebaut.",
        "Am Anfang stehen die erfundenen Daten von Speichenhof darin. Eure eigene Liste speicherst du in Excel als CSV-Datei und liest sie ein. Außerdem liegen im Ordner zwölf Wünsche, mit denen du in Claude Code weiterbaust, zum Beispiel für Slack, Notion und BigQuery.",
      ],
      download: "App herunterladen",
      file: "ZIP-Datei, rund 300 KB, offener Quellcode (MIT)",
      picture: "Die Start-App im Browser mit der Seite „Heute anrufen“: Kunden, die seltener bestellen als sonst, und Angebote ohne Antwort",
      start: "So startest du sie",
      need: "Du brauchst Node.js ab Version 22.13, das gibt es kostenlos auf nodejs.org. Zum Weiterbauen brauchst du Claude Code.",
      commands: [
        { code: "cd eigenes-crm", text: "Entpack die ZIP-Datei und wechsle im Terminal in den Ordner." },
        { code: "node app.mjs", text: "Die App läuft jetzt. Öffne im Browser die Adresse localhost:4321." },
        { code: "claude", text: "Öffne ein zweites Terminal im selben Ordner, starte Claude Code und schreib deinen ersten Wunsch." },
      ],
      windows: "Unter Windows reicht auch ein Doppelklick auf Start-Windows.cmd.",
      limitTitle: "Nur für einen Rechner",
      limit:
        "Die App ist ein Anfang. Sie hat keine Anmeldung und ist deshalb nur von deinem eigenen Rechner aus erreichbar. Ins offene Internet darf sie so nicht. Wunsch Nummer 12 im Ordner beschreibt, was vorher zu tun ist.",
    },
    offer: {
      title: "Oder wir bauen sie zusammen",
      text: "Bring eure Liste mit und zwei Leute, die jeden Tag damit arbeiten. Wir fangen mit einem Wunsch an, und ich zeige euch dabei, wie ihr ohne mich weiterbaut. Die App läuft bei euch und gehört euch.",
      action: "Schreib mir",
    },
  },
  en: {
    head: {
      title: "Say what your software should do",
      lead: "Speichenhof GmbH, an invented firm, keeps its customers in an Excel list. Grant one wish after another and watch the list become a CRM.",
    },
    bench: {
      title: "Eight wishes for the software",
      wishFrom: (name, isFirst) => `${isFirst ? "First" : "Next"} wish, from ${name}`,
      names: { jana: "Jana", mehmet: "Mehmet" },
      said: { jana: "Jana, who runs the firm, said", mehmet: "Mehmet from inside sales said" },
      quote: (sentence) => `“${sentence}”`,
      build: "Build this",
      list: "All wishes",
      undo: "Undo",
      undoAll: "Undo all",
      undoLabel: (short) => `Undo ${short}`,
      pickLabel: (short) => `Look at ${short} as the next wish`,
      showLabel: (short) => `Show ${short} in the app`,
      first: "After that, any order works.",
      systems: "Connected systems",
      systemOpen: (names) => `Not connected yet: ${names}.`,
      systemLine: (name, line) => `${name}: ${line}.`,
      systemNone: "No system is connected to the app yet.",
      announce: (short, systems) => `Built: ${short}. Connected: ${systems}.`,
      undone: (short) => `Undone: ${short}.`,
      end: {
        title: "The Excel list has become a CRM",
        text: "It does what Jana and Mehmet need, and nothing else. You can take a small version of it with you and build on it yourself.",
        action: "To the app you can take with you",
      },
      reads: "Claude reads",
      writes: "Claude writes",
      person: "A person decides",
      query: "What Claude builds for this",
      honest:
        "The eight changes are prepared here, and nothing is sent. In a real firm you write the same sentence to Claude Code, and Claude changes the program. That takes minutes to hours, and afterwards somebody has to check it.",
    },
    company: {
      title: "How this works in your company",
      lead: "Nobody has to know how to program. But you need one person who knows your work and can spare a few hours a week.",
      steps: [
        {
          title: "Set up Claude Code",
          text: "With Claude Code, Claude writes programs on your computer. You find it in the Claude app for Mac and Windows under “Code”. Companies of two people or more can take the Team plan. A seat costs 25 US dollars a month plus tax, or 20 if you pay by the year.",
          sources: [
            { label: "Claude pricing", href: "https://claude.com/pricing" },
            { label: "Claude Code guide", href: DOCS_DESKTOP },
          ],
        },
        {
          title: "Start with one list and one wish",
          text: "Put a copy of your list into a folder, open the folder in Claude Code and write a sentence like Mehmet’s above. The next wish has to wait until somebody has worked with the first one for a week.",
        },
        {
          title: "Let it read first and write later",
          text: "Connect BigQuery or Google Ads with read access only at first. When the numbers in the app have been right for a few weeks, it may write as well. A person still approves whatever leaves the building.",
        },
        {
          title: "Try out every change",
          text: "In “Manual” mode Claude Code asks before it changes a file. After that, one person tries the new version with real cases. Only then do the others get it.",
          sources: [{ label: "Modes of Claude Code", href: DOCS_MODES }],
        },
        {
          title: "Put the app where everybody can use it",
          text: "As long as you are the only user, it stays on your computer. For the team it can run on Google Cloud Run in the EU, behind a sign-in with your company accounts. Two million requests a month are free there. The database that goes with it costs money every month, even when nobody is working.",
          sources: [
            { label: "Sign-in in front of Cloud Run", href: DOCS_IAP },
            { label: "Cloud Run pricing", href: CLOUD_RUN_PRICE },
          ],
        },
      ],
      asOf: "Prices and names checked on 26 December 2026.",
    },
    wrong: {
      title: "What often goes wrong",
      rows: [
        {
          title: "Everybody may do everything",
          text: "Write down who may see what and who may change what before a second person uses the app. Have Claude build in exactly that and test it with somebody else’s account.",
        },
        {
          title: "Customer data ends up in the wrong place",
          text: "Sign a data processing agreement with every provider that gets to see it. Try out new wishes with invented data.",
        },
        {
          title: "Nobody is responsible",
          text: "Name one person and a deputy. They collect the wishes, check every change and still know how the app works a year from now.",
        },
        {
          title: "There is no backup",
          text: "Back up the data to a second place every night. Restore it once a quarter, so that you know it works.",
        },
      ],
    },
    buy: {
      title: "When buying is better",
      paragraphs: [
        "Buy your accounting, payroll and till software, and anything else with legal rules. Those rules change every year, and the vendor builds them in for you.",
        "A ready-made CRM is also the better choice if it does almost everything you need. Building your own is worth it where you keep lists by hand today because no program fits.",
      ],
    },
    starter: {
      title: "The app you can take with you",
      paragraphs: [
        "This is a small version of the CRM above, and it really runs. Customers, orders, offers, the call list, ads, the Monday page and eight ready-made questions are already built in.",
        "It starts with the invented data of Speichenhof. You save your own list as a CSV file in Excel and import it. The folder also has twelve wishes to go on with in Claude Code, for example for Slack, Notion and BigQuery.",
      ],
      download: "Download the app",
      file: "ZIP file, about 300 KB, open source (MIT)",
      picture: "The starter app in the browser with the page Calls today: customers who order less often than usual, and offers without an answer",
      start: "How to start it",
      need: "You need Node.js 22.13 or later, which is free at nodejs.org. To go on building you need Claude Code. The files in the folder have German names. The app itself has a switch for English.",
      commands: [
        { code: "cd eigenes-crm", text: "Unpack the ZIP file and go to the folder in the terminal." },
        { code: "node app.mjs", text: "The app is running now. Open the address localhost:4321 in the browser." },
        { code: "claude", text: "Open a second terminal in the same folder, start Claude Code and write your first wish." },
      ],
      windows: "On Windows a double click on Start-Windows.cmd works as well.",
      limitTitle: "For one computer only",
      limit:
        "The app is a start. It has no sign-in, so it can only be reached from your own computer. It must not go on the open internet like this. Wish number 12 in the folder describes what has to be done first.",
    },
    offer: {
      title: "Or we build it together",
      text: "Bring your list and two people who work with it every day. We start with one wish, and I show you how to go on without me. The app runs on your side and belongs to you.",
      action: "Write to me",
    },
  },
};
