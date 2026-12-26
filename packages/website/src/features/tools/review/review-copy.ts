import type { Locale } from "@/lib/i18n/locale";
import type { Desk, Field } from "./cases";
import type { PaperType } from "./documents";
import { CASES_PER_ROUND, WEEK, wrongPerWeek, type Decision, type Score } from "./session";

/** One decimal at most: 2.25 becomes "2,3" or "2.3", 4 stays "4". */
export function formatNumber(value: number, locale: Locale): string {
  const text = String(Math.round(value * 10) / 10);
  return locale === "de" ? text.replace(".", ",") : text;
}

/** "21 Sekunden"; from two minutes on "2,4 Minuten". */
export function formatTime(ms: number, locale: Locale): string {
  const seconds = Math.max(1, Math.round(ms / 1000));
  if (seconds >= 120) return `${formatNumber(seconds / 60, locale)} ${locale === "de" ? "Minuten" : "minutes"}`;
  if (seconds === 1) return locale === "de" ? "1 Sekunde" : "1 second";
  return `${seconds} ${locale === "de" ? "Sekunden" : "seconds"}`;
}

const listDe = new Intl.ListFormat("de", { type: "conjunction" });
const listEn = new Intl.ListFormat("en-GB", { type: "conjunction" });

type FieldText = { readonly name: string; readonly hint: string };

interface ReviewCopy {
  readonly start: {
    readonly title: string;
    readonly lead: string;
    readonly button: string;
    readonly length: string;
    readonly picture: string;
    readonly facts: readonly { readonly title: string; readonly text: string }[];
  };
  readonly paper: {
    readonly firm: string;
    readonly place: string;
    readonly footer: string;
    readonly types: Readonly<Record<PaperType, string>>;
    readonly from: string;
    readonly to: string;
    readonly date: string;
    readonly subject: string;
    readonly deliverTo: string;
    readonly item: string;
    readonly number: string;
    readonly ordered: string;
    readonly delivered: string;
    readonly quantity: string;
    readonly price: string;
    readonly amount: string;
    readonly priceList: string;
    readonly from1: string;
    readonly from50: string;
    readonly net: string;
    readonly vat: string;
    readonly gross: string;
    readonly missingText: string;
    readonly missingLine: string;
    readonly markedError: string;
    readonly markedProof: string;
  };
  readonly desk: {
    /** Which draft it is and whose desk it lies on. */
    readonly place: (number: number, count: number, desk: Desk) => string;
    readonly original: string;
    readonly draft: string;
    readonly show: string;
    readonly showOriginal: string;
    readonly showDraft: string;
    readonly approve: string;
    readonly sendBack: string;
    readonly approveKeys: readonly [string, string];
    readonly sendBackKeys: readonly [string, string];
    readonly key: string;
    readonly or: string;
    readonly decide: string;
    readonly sent: Readonly<Record<Decision, string>>;
  };
  readonly checklist: {
    readonly title: string;
    readonly keys: string;
    readonly fields: Readonly<Record<Field, FieldText>>;
    readonly sheetTitle: string;
    readonly sheetNote: string;
  };
  readonly result: {
    readonly headline: (score: Score, second: boolean) => string;
    readonly rule: string;
    readonly falseAlarms: (score: Score) => string;
    readonly missedTitle: (count: number) => string;
    readonly noneMissed: string;
    readonly approvedAfter: (time: string) => string;
    readonly listTitle: string;
    readonly verdict: (flawed: boolean, decision: Decision, field: string) => string;
    readonly open: string;
    readonly close: string;
    readonly nothingWrong: string;
    readonly nextTitle: string;
    readonly nextText: string;
    readonly nextButton: string;
    readonly stop: string;
  };
  readonly compare: {
    readonly title: string;
    readonly rounds: readonly [string, string];
    readonly approved: string;
    readonly returned: string;
    readonly withError: string;
    readonly withoutError: string;
    readonly rows: { readonly noticed: string; readonly falseAlarms: string; readonly time: string };
    readonly of: (part: number, whole: number) => string;
    readonly verdict: (first: Score, second: Score) => string;
    readonly caution: string;
  };
  readonly work: {
    readonly title: string;
    readonly text: (score: Score) => string;
    readonly note: (errors: number) => string;
    readonly studyTitle: string;
    readonly study: string;
    readonly studyLink: string;
    readonly rare: string;
    readonly rareLink: string;
  };
  readonly use: {
    readonly simulatorTitle: string;
    readonly simulatorText: (percent: number) => string;
    readonly simulator: string;
    readonly copyTitle: string;
    readonly copyText: string;
    readonly copy: string;
    readonly copied: string;
    readonly copyFailed: string;
    readonly message: (score: Score, url: string) => string;
    readonly adviceTitle: string;
    readonly adviceMissed: (fields: readonly string[]) => string;
    readonly advice: readonly { readonly title: string; readonly text: string }[];
    readonly listTitle: string;
    readonly listText: string;
    readonly print: string;
    readonly copyList: string;
    readonly againText: string;
    readonly again: string;
  };
}

export const REVIEW_COPY: Readonly<Record<Locale, ReviewCopy>> = {
  de: {
    start: {
      title: "Findest du den Fehler, bevor er rausgeht?",
      lead: "Eine KI hat Angebote, Rechnungen und Antworten entworfen, und in manchen steckt ein Fehler. Vergleiche jeden Entwurf mit dem Original und entscheide, ob er rausgehen darf.",
      button: "Test starten",
      length: "Zwei Runden mit je acht Entwürfen, jede dauert drei bis vier Minuten.",
      picture: "Beispiel: links die Mail einer Kundin, rechts das Angebot, das die KI dazu entworfen hat",
      facts: [
        {
          title: "Das Beispiel oben",
          text: "In der Mail stehen 24 Klingeln, im Entwurf 42. So ein Entwurf gehört zurück.",
        },
        {
          title: "Fehler",
          text: "Ein Entwurf hat höchstens einen Fehler. Wie viele Entwürfe falsch sind, erfährst du erst nach der Runde.",
        },
        {
          title: "Zeit",
          text: "Die Seite misst, wie lange du für jeden Entwurf brauchst. Eine Uhr siehst du dabei nicht.",
        },
        {
          title: "Daten",
          text: "Dein Ergebnis bleibt in diesem Browserfenster. Es wird nichts gespeichert und nichts gesendet.",
        },
        {
          title: "Firma",
          text: "Die Speichenhof GmbH, ein Großhändler für Fahrradteile, ist erfunden. Kunden, Preise und Nummern sind es auch.",
        },
      ],
    },
    paper: {
      firm: "Großhandel für Fahrradteile",
      place: "Am Güterbahnhof 4, Lindental",
      footer: "Geschäftsführung Jana Reuter, post@speichenhof.example",
      types: {
        offer: "Angebot",
        confirmation: "Auftragsbestätigung",
        invoice: "Rechnung",
        delivery: "Lieferschein",
        order: "Bestellung",
      },
      from: "Von",
      to: "An",
      date: "Datum",
      subject: "Betreff",
      deliverTo: "Lieferung an",
      item: "Artikel",
      number: "Nummer",
      ordered: "bestellt",
      delivered: "geliefert",
      quantity: "Menge",
      price: "Preis €",
      amount: "Betrag €",
      priceList: "Preisliste 2027, Auszug, netto",
      from1: "ab 1 Stück",
      from50: "ab 50 Stück",
      net: "Summe netto",
      vat: "Umsatzsteuer 19 %",
      gross: "Gesamtbetrag",
      missingText: "hier fehlt die Bedingung",
      missingLine: "Hier fehlt eine Position",
      markedError: "Fehler:",
      markedProof: "Richtig:",
    },
    desk: {
      place: (number, count, desk) =>
        `Entwurf ${number} von ${count}, ${
          {
            mehmet: "an Mehmets Tisch im Innendienst",
            ines: "am Tisch von Ines in der Buchhaltung",
            tom: "an Toms Tisch im Kundendienst",
          }[desk]
        }`,
      original: "Original",
      draft: "Entwurf der KI",
      show: "Welches Blatt liegt oben?",
      showOriginal: "Original",
      showDraft: "Entwurf",
      approve: "Freigeben",
      sendBack: "Zurückgeben",
      approveKeys: ["F", "→"],
      sendBackKeys: ["Z", "←"],
      key: "Taste",
      or: "oder",
      decide: "Darf der Entwurf rausgehen?",
      sent: { approve: "Freigegeben.", return: "Zurückgegeben." },
    },
    checklist: {
      title: "Checkliste",
      keys: "Abhaken geht auch mit den Tasten 1 bis 6.",
      fields: {
        name: { name: "Name und Adresse", hint: "Geht es an die richtige Person?" },
        quantity: { name: "Menge", hint: "Jede Zeile, und keine fehlt." },
        number: { name: "Artikelnummer", hint: "Ziffer für Ziffer." },
        price: { name: "Preis und Summe", hint: "Einmal nachrechnen." },
        date: { name: "Datum", hint: "Wochentag, Tag und Monat." },
        promise: { name: "Zusage", hint: "Steht sie so im Original?" },
      },
      sheetTitle: "Entwurf der KI prüfen",
      sheetNote: "Immer gegen das Original und immer in dieser Reihenfolge.",
    },
    result: {
      headline: (score, second) => {
        const found =
          score.noticed === 0
            ? `keinen der ${score.errors} Fehler bemerkt`
            : score.noticed === score.errors
              ? `alle ${score.errors} Fehler bemerkt`
              : `${score.noticed} von ${score.errors} Fehlern bemerkt`;
        return `${second ? "In Runde zwei hast du" : "Du hast"} ${found} und ${formatTime(score.msPerCase, "de")} pro Fall gebraucht.`;
      },
      rule: "Als bemerkt zählt jeder falsche Entwurf, den du zurückgegeben hast.",
      falseAlarms: ({ falseAlarms: count, missed, errors }) =>
        missed === 0 && count === CASES_PER_ROUND - errors
          ? "Du hast alles zurückgegeben. So rutscht kein Fehler durch, aber es geht auch nichts raus."
          : count === 0
            ? "Alle fehlerfreien Entwürfe hast du freigegeben."
            : count === 1
              ? "Einen fehlerfreien Entwurf hast du zurückgegeben. Im Alltag schreibt ihn dann jemand umsonst noch einmal."
              : `${count} fehlerfreie Entwürfe hast du zurückgegeben. Im Alltag schreibt sie dann jemand umsonst noch einmal.`,
      missedTitle: (count) =>
        count === 1
          ? "Dieser Entwurf ist mit einem Fehler rausgegangen"
          : `Diese ${count} Entwürfe sind mit einem Fehler rausgegangen`,
      noneMissed: "In dieser Runde ist kein falscher Entwurf rausgegangen.",
      approvedAfter: (time) => `Freigegeben nach ${time}.`,
      listTitle: "Alle acht Entwürfe",
      verdict: (flawed, decision, field) =>
        flawed
          ? decision === "return"
            ? `Zurückgegeben, Fehler bemerkt: ${field}`
            : `Freigegeben, Fehler übersehen: ${field}`
          : decision === "return"
            ? "Zurückgegeben, war aber in Ordnung"
            : "Freigegeben und in Ordnung",
      open: "Blätter ansehen",
      close: "Blätter schließen",
      nothingWrong: "In diesem Entwurf stimmt alles mit dem Original überein.",
      nextTitle: "Hilft dir eine Checkliste?",
      nextText:
        "In Runde zwei prüfst du acht neue Entwürfe. Daneben liegt eine Checkliste mit sechs Feldern, immer in derselben Reihenfolge. Danach siehst du beide Runden nebeneinander.",
      nextButton: "Runde zwei starten",
      stop: "Ohne zweite Runde zur Auswertung",
    },
    compare: {
      title: "Beide Runden nebeneinander",
      rounds: ["Runde eins, ohne Checkliste", "Runde zwei, mit Checkliste"],
      approved: "Freigegeben",
      returned: "Zurückgegeben",
      withError: "mit Fehler",
      withoutError: "ohne Fehler",
      rows: { noticed: "Fehler bemerkt", falseAlarms: "Fehlerfreie zurückgegeben", time: "Zeit pro Fall" },
      of: (part, whole) => `${part} von ${whole}`,
      verdict: (first, second) => {
        const a = first.noticed / first.errors;
        const b = second.noticed / second.errors;
        const slower = Math.round(second.msPerCase / 1000) - Math.round(first.msPerCase / 1000);
        const amount = formatTime(Math.abs(slower) * 1000, "de");
        const time =
          slower === 0
            ? "Pro Fall hast du in beiden Runden gleich lange gebraucht."
            : slower > 0
              ? `Pro Fall hast du ${amount} länger gebraucht.`
              : `Pro Fall warst du ${amount} schneller.`;
        const found =
          a === b
            ? b === 1
              ? "Du hast in beiden Runden jeden Fehler bemerkt, also auch ohne Checkliste."
              : b === 0
                ? "Du hast in keiner der beiden Runden einen Fehler bemerkt, auch mit Checkliste nicht."
                : "Mit Checkliste hast du denselben Anteil der Fehler bemerkt wie ohne."
            : b > a
              ? "Mit Checkliste hast du einen größeren Teil der Fehler bemerkt."
              : "Mit Checkliste hast du einen kleineren Teil der Fehler bemerkt.";
        return `${found} ${time}`;
      },
      caution:
        "Das kann Zufall sein: Ein einziger Fehler mehr oder weniger ändert das Bild. In Runde zwei kanntest du außerdem den Aufbau der Blätter schon. Ob dir eine Checkliste hilft, zeigt sich erst nach vielen echten Fällen.",
    },
    work: {
      title: `Was das bei ${WEEK.offers} Angeboten in der Woche heißt`,
      text: (score) => {
        const { drafted, leaving } = wrongPerWeek(score);
        const start = `Angenommen, eine KI entwirft ${WEEK.offers} Angebote in der Woche und in jedem zehnten steckt ein Fehler. Das sind im Schnitt ${formatNumber(drafted, "de")} falsche Entwürfe.`;
        if (score.noticed === score.errors) {
          return score.falseAlarms === 0
            ? `${start} Wer jeden davon bemerkt, lässt keinen raus. So hast du heute geprüft.`
            : `${start} Wer jeden davon bemerkt, lässt keinen raus. Du hast dafür auch fehlerfreie Entwürfe zurückgegeben, und jeder davon macht Arbeit.`;
        }
        if (score.noticed === 0) return `${start} Wer keinen davon bemerkt, lässt alle raus.`;
        return `${start} Wer ${score.noticed} von ${score.errors} Fehlern bemerkt, lässt davon im Schnitt ${formatNumber(leaving, "de")} rausgehen.`;
      },
      note: (errors) =>
        `${errors} Fehler sind viel zu wenige für eine Messung. Das Ergebnis zeigt eine Tendenz und gilt nur für dich.`,
      studyTitle: "Was Studien über das Prüfen zeigen",
      study:
        "In einer kleinen Studie prüften 20 Ärztinnen und Ärzte Antworten an Patienten, die eine KI entworfen hatte. Vier Entwürfe enthielten einen eingebauten Fehler. Jeden davon übersahen 65 bis 75 Prozent der Teilnehmenden.",
      studyLink: "Zur Studie",
      rare: "In Suchtests am Bildschirm übersehen Menschen umso mehr, je seltener es etwas zu finden gibt: 7 Prozent, wenn in jedem zweiten Bild etwas ist, und 30 Prozent, wenn es nur in jedem hundertsten ist. Das spricht dafür, dass Prüfen schwerer wird, je seltener sich die KI irrt.",
      rareLink: "Zu den Suchtests",
    },
    use: {
      simulatorTitle: "Spiel eine Woche mit deiner Zahl durch",
      simulatorText: (percent) =>
        `Im Ablauf-Simulator prüfen Mehmet und Jana eine Woche lang Angebote einer KI. Dein Anteil ist schon eingetragen: ${percent} Prozent der Fehler bemerkt.`,
      simulator: "Weiter zum Ablauf-Simulator",
      copyTitle: "Lass jemanden aus dem Team prüfen",
      copyText: "Kopiere dein Ergebnis mit dem Link zum Test und schick es weiter. Dann könnt ihr vergleichen.",
      copy: "Ergebnis kopieren",
      copied: "Kopiert",
      copyFailed: "Kopieren ging nicht",
      message: (score, url) =>
        [
          `Ich habe Entwürfe einer KI geprüft und ${score.noticed} von ${score.errors} Fehlern bemerkt, mit ${formatTime(score.msPerCase, "de")} pro Fall.`,
          ...(score.falseAlarms === 0
            ? []
            : [
                score.falseAlarms === 1
                  ? "Einen fehlerfreien Entwurf habe ich zurückgegeben."
                  : `${score.falseAlarms} fehlerfreie Entwürfe habe ich zurückgegeben.`,
              ]),
          `Wie viele Fehler findest du? ${url}`,
        ].join(" "),
      adviceTitle: "Was beim Prüfen im Alltag hilft",
      adviceMissed: (fields) =>
        fields.length === 1
          ? `Übersehen hast du etwas im Feld ${fields[0]}. Fang beim Prüfen dort an.`
          : fields.length < 4
            ? `Übersehen hast du etwas in den Feldern ${listDe.format(fields)}. Fang beim Prüfen dort an.`
            : `Übersehen hast du etwas in ${fields.length} von sechs Feldern. Prüf deshalb jedes Feld einzeln.`,
      advice: [
        {
          title: "Testfehler einstreuen",
          text: "Leg jede Woche ein paar Entwürfe mit einem bekannten Fehler unter die echten und zähl, wie viele auffallen. Sag vorher allen, dass es sie gibt, und nimm sie heraus, bevor etwas rausgeht.",
        },
        {
          title: "Eine feste Reihenfolge",
          text: "Geh die Felder jedes Mal gleich durch. Dann merkst du, wenn du eines ausgelassen hast.",
        },
        {
          title: "Nur prüfen, was teuer wird",
          text: "Such die zwei oder drei Angaben heraus, bei denen ein Fehler Geld kostet. Summen, Steuer und Artikelnummern kann ein Programm mit dem Original abgleichen.",
        },
        {
          title: "Zwei Leute für teure Fehler",
          text: "Ab einem Betrag, den ihr festlegt, prüft eine zweite Person. Sie erfährt vorher nicht, was die erste entschieden hat.",
        },
      ],
      listTitle: "Die Checkliste zum Mitnehmen",
      listText: "Streich, was bei euch nicht vorkommt, und ergänze, was schon einmal schiefging.",
      print: "Checkliste drucken",
      copyList: "Als Text kopieren",
      againText: "Beim nächsten Mal liegen dieselben sechzehn Fälle in neuer Reihenfolge da, und es wird neu ausgelost, welche falsch sind.",
      again: "Test noch einmal machen",
    },
  },
  en: {
    start: {
      title: "Can you spot the error before it goes out?",
      lead: "An AI has drafted offers, invoices and replies, and some of them contain an error. Compare each draft with the original and decide whether it may go out.",
      button: "Start the test",
      length: "Two rounds of eight drafts, three to four minutes each.",
      picture: "Example: a customer's email on the left, the offer the AI drafted for it on the right",
      facts: [
        {
          title: "The example above",
          text: "The email asks for 24 bells, the draft says 42. A draft like that has to go back.",
        },
        {
          title: "Errors",
          text: "A draft has one error at most. You only learn after the round how many drafts were wrong.",
        },
        { title: "Time", text: "The page measures how long you take for each draft. It does not show a clock." },
        {
          title: "Data",
          text: "Your result stays in this browser window. Nothing is stored and nothing is sent.",
        },
        {
          title: "Company",
          text: "Speichenhof GmbH, a German wholesaler of bicycle parts, is invented. So are its customers, prices and numbers.",
        },
      ],
    },
    paper: {
      firm: "Bicycle parts wholesale",
      place: "Am Güterbahnhof 4, Lindental",
      footer: "Managing director Jana Reuter, post@speichenhof.example",
      types: {
        offer: "Offer",
        confirmation: "Order confirmation",
        invoice: "Invoice",
        delivery: "Delivery note",
        order: "Purchase order",
      },
      from: "From",
      to: "To",
      date: "Date",
      subject: "Subject",
      deliverTo: "Deliver to",
      item: "Item",
      number: "Number",
      ordered: "ordered",
      delivered: "delivered",
      quantity: "Quantity",
      price: "Price €",
      amount: "Amount €",
      priceList: "Price list 2027, extract, net",
      from1: "from 1",
      from50: "from 50",
      net: "Net total",
      vat: "VAT 19%",
      gross: "Total",
      missingText: "the condition is missing here",
      missingLine: "An item is missing here",
      markedError: "Error:",
      markedProof: "Correct:",
    },
    desk: {
      place: (number, count, desk) =>
        `Draft ${number} of ${count}, ${
          {
            mehmet: "at Mehmet's desk in inside sales",
            ines: "at Ines's desk in accounting",
            tom: "at Tom's desk in customer service",
          }[desk]
        }`,
      original: "Original",
      draft: "AI draft",
      show: "Which sheet is on top?",
      showOriginal: "Original",
      showDraft: "Draft",
      approve: "Approve",
      sendBack: "Send back",
      approveKeys: ["A", "→"],
      sendBackKeys: ["S", "←"],
      key: "Key",
      or: "or",
      decide: "May this draft go out?",
      sent: { approve: "Approved.", return: "Sent back." },
    },
    checklist: {
      title: "Checklist",
      keys: "The keys 1 to 6 tick a field too.",
      fields: {
        name: { name: "Name and address", hint: "Does it go to the right person?" },
        quantity: { name: "Quantity", hint: "Every line, and none missing." },
        number: { name: "Item number", hint: "Digit by digit." },
        price: { name: "Price and total", hint: "Do the sum once." },
        date: { name: "Date", hint: "Weekday, day and month." },
        promise: { name: "Promise", hint: "Does the original say so?" },
      },
      sheetTitle: "Checking an AI draft",
      sheetNote: "Always against the original and always in this order.",
    },
    result: {
      headline: (score, second) => {
        const found =
          score.noticed === 0
            ? `none of the ${score.errors} errors`
            : score.noticed === score.errors
              ? `all ${score.errors} errors`
              : `${score.noticed} of ${score.errors} errors`;
        return `${second ? "In round two you" : "You"} noticed ${found} and took ${formatTime(score.msPerCase, "en")} per case.`;
      },
      rule: "Every wrong draft that you sent back counts as noticed.",
      falseAlarms: ({ falseAlarms: count, missed, errors }) =>
        missed === 0 && count === CASES_PER_ROUND - errors
          ? "You sent everything back. No error slips through that way, but nothing goes out either."
          : count === 0
            ? "You approved every draft that was correct."
            : count === 1
              ? "You sent back one draft that was correct. At work somebody would write it again for nothing."
              : `You sent back ${count} drafts that were correct. At work somebody would write them again for nothing.`,
      missedTitle: (count) =>
        count === 1 ? "This draft went out with an error" : `These ${count} drafts went out with an error`,
      noneMissed: "No wrong draft went out in this round.",
      approvedAfter: (time) => `Approved after ${time}.`,
      listTitle: "All eight drafts",
      verdict: (flawed, decision, field) =>
        flawed
          ? decision === "return"
            ? `Sent back, error noticed: ${field}`
            : `Approved, error missed: ${field}`
          : decision === "return"
            ? "Sent back, but it was correct"
            : "Approved and correct",
      open: "Show the sheets",
      close: "Hide the sheets",
      nothingWrong: "Everything in this draft matches the original.",
      nextTitle: "Does a checklist help you?",
      nextText:
        "In round two you check eight new drafts. Beside them lies a checklist with six fields, always in the same order. Afterwards you see both rounds side by side.",
      nextButton: "Start round two",
      stop: "Skip round two and see the evaluation",
    },
    compare: {
      title: "Both rounds side by side",
      rounds: ["Round one, without a checklist", "Round two, with a checklist"],
      approved: "Approved",
      returned: "Sent back",
      withError: "with an error",
      withoutError: "correct",
      rows: { noticed: "Errors noticed", falseAlarms: "Correct ones sent back", time: "Time per case" },
      of: (part, whole) => `${part} of ${whole}`,
      verdict: (first, second) => {
        const a = first.noticed / first.errors;
        const b = second.noticed / second.errors;
        const slower = Math.round(second.msPerCase / 1000) - Math.round(first.msPerCase / 1000);
        const amount = formatTime(Math.abs(slower) * 1000, "en");
        const time =
          slower === 0
            ? "You took the same time per case in both rounds."
            : slower > 0
              ? `You took ${amount} longer per case.`
              : `You were ${amount} faster per case.`;
        const found =
          a === b
            ? b === 1
              ? "You noticed every error in both rounds, so you did it without the checklist too."
              : b === 0
                ? "You did not notice an error in either round, with or without the checklist."
                : "With the checklist you noticed the same share of errors as without it."
            : b > a
              ? "With the checklist you noticed a larger share of the errors."
              : "With the checklist you noticed a smaller share of the errors.";
        return `${found} ${time}`;
      },
      caution:
        "This may be chance: a single error more or less changes the picture. In round two you also knew what the documents look like. Whether a checklist helps you only shows after many real cases.",
    },
    work: {
      title: `What this means for ${WEEK.offers} offers a week`,
      text: (score) => {
        const { drafted, leaving } = wrongPerWeek(score);
        const start = `Suppose an AI drafts ${WEEK.offers} offers a week and one in ten contains an error. That makes ${formatNumber(drafted, "en")} wrong drafts on average.`;
        if (score.noticed === score.errors) {
          return score.falseAlarms === 0
            ? `${start} Someone who notices every one of them lets none out. That is how you checked today.`
            : `${start} Someone who notices every one of them lets none out. You also sent back correct drafts to get there, and each of them makes work.`;
        }
        if (score.noticed === 0) return `${start} Someone who notices none of them lets them all out.`;
        return `${start} Someone who notices ${score.noticed} of ${score.errors} errors lets ${formatNumber(leaving, "en")} of them out on average.`;
      },
      note: (errors) =>
        `${errors} errors are far too few for a measurement. The result shows a tendency, and only for you.`,
      studyTitle: "What studies say about checking",
      study:
        "In a small study 20 doctors checked replies to patients that an AI had drafted. Four of the drafts contained a planted error. Each of these was missed by 65 to 75 percent of the participants.",
      studyLink: "Read the study",
      rare: "In visual search tests people miss more the rarer the targets are: 7 percent when every second picture contains one, and 30 percent when only one in a hundred does. This suggests that checking gets harder the less often the AI is wrong.",
      rareLink: "Read about the search tests",
    },
    use: {
      simulatorTitle: "Play a week through with your number",
      simulatorText: (percent) =>
        `In the workflow simulator Mehmet and Jana check AI offers for a week. Your share is already filled in: ${percent} percent of the errors noticed.`,
      simulator: "Continue to the workflow simulator",
      copyTitle: "Let somebody on your team check",
      copyText: "Copy your result with the link to the test and send it on. Then you can compare.",
      copy: "Copy the result",
      copied: "Copied",
      copyFailed: "Could not copy",
      message: (score, url) =>
        [
          `I checked AI drafts and noticed ${score.noticed} of ${score.errors} errors, at ${formatTime(score.msPerCase, "en")} per case.`,
          ...(score.falseAlarms === 0
            ? []
            : [
                score.falseAlarms === 1
                  ? "I sent back one draft that was correct."
                  : `I sent back ${score.falseAlarms} drafts that were correct.`,
              ]),
          `How many errors do you find? ${url}`,
        ].join(" "),
      adviceTitle: "What helps when you check every day",
      adviceMissed: (fields) =>
        fields.length === 1
          ? `You missed something in the field ${fields[0]}. Start there when you check.`
          : fields.length < 4
            ? `You missed something in the fields ${listEn.format(fields)}. Start there when you check.`
            : `You missed something in ${fields.length} of the six fields. So check every field on its own.`,
      advice: [
        {
          title: "Plant test errors",
          text: "Every week, put a few drafts with a known error among the real ones and count how many are noticed. Tell everybody beforehand that they exist, and take them out before anything is sent.",
        },
        {
          title: "Keep a fixed order",
          text: "Go through the fields the same way every time. Then you notice when you have skipped one.",
        },
        {
          title: "Check only what gets expensive",
          text: "Pick the two or three facts where an error costs money. Totals, VAT and item numbers can be compared with the original by a program.",
        },
        {
          title: "Two people for expensive errors",
          text: "Above an amount that you agree on, a second person checks. They are not told beforehand what the first one decided.",
        },
      ],
      listTitle: "The checklist to take away",
      listText: "Cross out what does not occur in your work and add what has gone wrong before.",
      print: "Print the checklist",
      copyList: "Copy as text",
      againText: "Next time the same sixteen cases lie there in a new order, and it is drawn anew which of them are wrong.",
      again: "Take the test again",
    },
  },
};
