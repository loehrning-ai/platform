import type { Locale } from "@/lib/i18n/locale";
import type { CaseWords } from "../simulator-copy";
import { duration, type Duration, type DurationUnit, type Nearly } from "./format";

interface Phrases {
  readonly nearly: Readonly<Record<Nearly, string>>;
  readonly units: Readonly<Record<DurationUnit, (one: boolean, afterPreposition: boolean) => string>>;
  readonly insteadOf: string;
  readonly and: string;
  /** For the table, whose note says that only working time counts. */
  readonly hour: (one: boolean) => string;

  readonly allByHand: string;
  readonly nobodyNeeded: string;
  readonly saves: (planned: string, today: string) => string;
  readonly hardlySaves: string;
  readonly savesNothing: string;
  readonly costsMore: string;
  /** The hours behind the three claims above. */
  readonly needs: (planned: string, today: string) => string;
  readonly needsTheSame: (hours: string) => string;
  readonly todayHours: (hours: string) => string;
  readonly tryAi: string;

  readonly cannotKeepUp: (names: string, many: boolean) => string;
  /** Too much work today, and the plan does not end it. */
  readonly stillCannot: (names: string, many: boolean) => string;
  /** Too much work today, and there is no plan yet. */
  readonly cannotToday: (names: string, many: boolean) => string;
  readonly needed: (name: string, hours: string, available: string) => string;
  readonly pileGrows: (amount: string | null, cases: CaseWords) => string;
  readonly pileGrowsLess: (amount: string, today: string, cases: CaseWords) => string;
  readonly noFixedTime: string;
  readonly pileStops: (name: string, amount: string | null, cases: CaseWords) => string;

  readonly takes: (cases: CaseWords, time: string) => string;
  readonly takesLonger: (cases: CaseWords, time: string, reason: string) => string;
  readonly takesTheSame: (cases: CaseWords, time: string) => string;
  readonly isDone: (cases: CaseWords, time: string) => string;
  /** For a workflow of fixed rules only. */
  readonly isDoneAtOnce: (cases: CaseWords) => string;
  readonly atOnce: string;
  readonly waitsForAlmostAll: (name: string) => string;
  readonly waitsForMost: (name: string) => string;
  readonly nearlyFull: (name: string, percent: string) => string;

  readonly wrong: (amount: string, total: string, cases: CaseWords) => string;
  readonly wrongYear: (amount: string, cases: CaseWords) => string;
  readonly wrongToday: (amount: string) => string;
  readonly wrongAlike: (amount: string, total: string, cases: CaseWords) => string;
  readonly wrongAlikeYear: (amount: string, cases: CaseWords) => string;
  readonly noWrong: (amount: string, total: string, cases: CaseWords) => string;
  readonly nobodyLooks: string;

  readonly nothingGained: string;
  readonly checkingAsLong: string;
  readonly checkingLonger: string;
  readonly leaveIt: string;

  readonly change: {
    readonly person: (step: string, who: string) => string;
    readonly approve: (step: string, checker: string) => string;
    readonly sample: (step: string, checker: string) => string;
    readonly alone: (step: string) => string;
    readonly rule: (step: string) => string;
    readonly checker: (step: string, to: string, from: string) => string;
    readonly checkerNote: (to: string) => string;
    readonly hours: (person: string, to: string, from: string) => string;
    readonly hoursNote: (person: string) => string;
    readonly check: string;
    readonly checkNote: (to: string, from: string) => string;
    readonly aiErrors: (step: string) => string;
    readonly aiErrorsNote: (to: string, from: string) => string;
  };
  readonly effect: {
    readonly pileStops: string;
    readonly pileSlower: (to: string, from: string, cases: CaseWords) => string;
    readonly pileStarts: (name: string) => string;
    readonly faster: (cases: CaseWords, time: string) => string;
    readonly slower: (cases: CaseWords, time: string) => string;
    readonly fewerWrong: (to: string, from: string, cases: CaseWords, yearly: boolean) => string;
    readonly moreWrong: (to: string, from: string, cases: CaseWords, yearly: boolean) => string;
    readonly lessWork: (to: string, from: string) => string;
    readonly moreWork: (to: string, from: string) => string;
    readonly little: string;
  };

  readonly strip: {
    readonly label: string;
    readonly hours: string;
    readonly time: string;
    readonly wrong: string;
    readonly insteadOf: (planned: string, today: string) => string;
    readonly same: string;
    readonly pile: string;
    readonly unit: Readonly<Record<DurationUnit, (one: boolean) => string>>;
    readonly hoursUnit: string;
  };
}

export const PHRASES: Readonly<Record<Locale, Phrases>> = {
  de: {
    nearly: { about: "etwa", under: "knapp", over: "gut" },
    units: {
      minutes: (one) => (one ? "Minute" : "Minuten"),
      hours: (one) => (one ? "Arbeitsstunde" : "Arbeitsstunden"),
      days: (one, dative) => (one ? "Arbeitstag" : dative ? "Arbeitstagen" : "Arbeitstage"),
    },
    insteadOf: "statt",
    and: "und",
    hour: (one) => (one ? "Stunde" : "Stunden"),

    allByHand: "Noch macht ein Mensch jeden Schritt.",
    nobodyNeeded: "Mit diesem Plan arbeitet kein Mensch mehr an dem Ablauf.",
    saves: (planned, today) => `Mit diesem Plan braucht ihr ${planned} statt ${today} Stunden in der Woche.`,
    hardlySaves: "Dieser Plan spart kaum Zeit.",
    savesNothing: "Dieser Plan spart keine Zeit.",
    costsMore: "Dieser Plan kostet mehr Zeit.",
    needs: (planned, today) => `Ihr braucht ${planned} statt ${today} Stunden in der Woche.`,
    needsTheSame: (hours) => `Ihr braucht wie heute etwa ${hours} Stunden in der Woche.`,
    todayHours: (hours) => `Heute sind es ${hours} Stunden in der Woche.`,
    tryAi: "Gib unten einen Schritt an die KI, dann siehst du den Unterschied.",

    cannotKeepUp: (names, many) => `Aber ${names} ${many ? "kommen" : "kommt"} nicht hinterher.`,
    stillCannot: (names, many) => `${names} ${many ? "kommen" : "kommt"} heute nicht hinterher, und mit diesem Plan auch nicht.`,
    cannotToday: (names, many) => `${names} ${many ? "kommen" : "kommt"} schon heute nicht hinterher.`,
    needed: (name, hours, available) => `Der Plan gibt ${name} ${hours} Stunden Arbeit in der Woche, frei sind nur ${available}.`,
    pileGrows: (amount, cases) =>
      amount === null
        ? "Der Stapel wächst jede Woche ein Stück."
        : `Der Stapel wächst jede Woche um etwa ${amount} ${cases.many}.`,
    pileGrowsLess: (amount, today, cases) => `Der Stapel wächst jede Woche um etwa ${amount} statt ${today} ${cases.many}.`,
    noFixedTime: "Eine feste Dauer gibt es dann nicht, jeder neue Fall wartet länger als der davor.",
    pileStops: (name, amount, cases) =>
      amount === null
        ? `Heute kommt ${name} nicht hinterher, und der Stapel wächst jede Woche ein Stück. Mit dem Plan schafft ihr alles.`
        : `Heute kommt ${name} nicht hinterher, und der Stapel wächst jede Woche um etwa ${amount} ${cases.many}. Mit dem Plan schafft ihr alles.`,

    takes: (cases, time) => `${cases.one} dauert ${time}.`,
    takesLonger: (cases, time, reason) => `${cases.one} dauert aber ${time}${reason}.`,
    takesTheSame: (cases, time) => `${cases.one} ist wie heute nach ${time} fertig.`,
    isDone: (cases, time) => `${cases.one} ist nach ${time} fertig.`,
    isDoneAtOnce: (cases) => `${cases.one} ist sofort fertig.`,
    atOnce: "sofort",
    waitsForAlmostAll: (name) => `, weil fast alles auf ${name} wartet`,
    waitsForMost: (name) => `, weil das meiste auf ${name} wartet`,
    nearlyFull: (name, percent) => `${name} ist dabei zu ${percent} Prozent ausgelastet, in einer vollen Woche reicht die Zeit nicht.`,

    wrong: (amount, total, cases) => `In etwa ${amount} von ${total} ${cases.ofMany} pro Woche bleibt ein Fehler, den niemand bemerkt.`,
    wrongYear: (amount, cases) => `In etwa ${amount} ${cases.ofMany} im Jahr bleibt ein Fehler, den niemand bemerkt.`,
    wrongToday: (amount) => `Heute sind es ${amount}.`,
    wrongAlike: (amount, total, cases) =>
      `Unbemerkte Fehler gibt es so oft wie heute, in etwa ${amount} von ${total} ${cases.ofMany} pro Woche.`,
    wrongAlikeYear: (amount, cases) => `Unbemerkte Fehler gibt es so oft wie heute, in etwa ${amount} ${cases.ofMany} im Jahr.`,
    noWrong: (amount, total, cases) =>
      `Fehler bleiben keine, denn das Werkzeug nimmt an, dass feste Regeln immer stimmen. Heute bleibt in etwa ${amount} von ${total} ${cases.ofMany} pro Woche einer unbemerkt.`,
    nobodyLooks: "Weil niemand mehr hinsieht, erfahrt ihr davon erst, wenn sich jemand beschwert.",

    nothingGained: "Hier bringt die KI so nichts.",
    checkingAsLong: "Das Prüfen dauert fast so lange wie die Arbeit selbst.",
    checkingLonger: "Das Prüfen dauert länger als die Arbeit selbst.",
    leaveIt: "Lass den Ablauf lieber, wie er ist, oder ändere den Plan.",

    change: {
      person: (step, who) => `Gib „${step}“ zurück an ${who}.`,
      approve: (step, checker) => `Lass ${checker} bei „${step}“ jeden Fall prüfen.`,
      sample: (step, checker) => `Lass ${checker} bei „${step}“ Stichproben prüfen.`,
      alone: (step) => `Lass die KI „${step}“ allein machen.`,
      rule: (step) => `Löse „${step}“ mit einer festen Regel.`,
      checker: (step, to, from) => `Lass ${to} statt ${from} „${step}“ prüfen.`,
      checkerNote: (to) => `Dafür muss ${to} beurteilen können, ob das Ergebnis stimmt.`,
      hours: (person, to, from) => `Plane für ${person} ${to} statt ${from} ${from === "1" ? "Stunde" : "Stunden"} am Tag ein.`,
      hoursNote: (person) => `Dafür muss ${person} an anderer Stelle Zeit frei bekommen.`,
      check: "Prüft mit einer Checkliste.",
      checkNote: (to, from) => `Angenommen, ihr bemerkt damit ${to} statt ${from} Prozent der Fehler.`,
      aiErrors: (step) => `Gib der KI bei „${step}“ Beispiele und genauere Vorgaben.`,
      aiErrorsNote: (to, from) => `Angenommen, sie macht dann bei ${to} statt ${from} Prozent der Fälle einen Fehler.`,
    },
    effect: {
      pileStops: "Der Stapel wächst dann nicht mehr.",
      pileSlower: (to, from, cases) => `Der Stapel wächst dann nur noch um ${to} statt ${from} ${cases.many} pro Woche.`,
      pileStarts: (name) => `Dann kommt aber ${name} nicht mehr hinterher.`,
      faster: (cases, time) => `${cases.one} ist dann nach ${time} fertig.`,
      slower: (cases, time) => `${cases.one} dauert dann ${time}.`,
      fewerWrong: (to, from, cases, yearly) =>
        `Nur noch ${to} statt ${from} ${cases.many} ${yearly ? "im Jahr" : "pro Woche"} haben einen unbemerkten Fehler.`,
      moreWrong: (to, from, cases, yearly) =>
        `Dafür haben ${to} statt ${from} ${cases.many} ${yearly ? "im Jahr" : "pro Woche"} einen unbemerkten Fehler.`,
      lessWork: (to, from) => `Ihr braucht ${to} statt ${from} Stunden in der Woche.`,
      moreWork: (to, from) => `Dafür braucht ihr ${to} statt ${from} Stunden in der Woche.`,
      little: "An den Zahlen ändert sich wenig.",
    },

    strip: {
      label: "Ergebnis mit KI und heute",
      hours: "Arbeitszeit",
      time: "Dauer",
      wrong: "Mit Fehler",
      insteadOf: (planned, today) => `${planned} statt ${today}`,
      same: "wie heute",
      pile: "Stapel wächst",
      unit: { minutes: () => "Min", hours: () => "Std.", days: (one) => (one ? "Tag" : "Tage") },
      hoursUnit: "Std.",
    },
  },
  en: {
    nearly: { about: "about", under: "just under", over: "just over" },
    units: {
      minutes: (one) => (one ? "minute" : "minutes"),
      hours: (one) => (one ? "working hour" : "working hours"),
      days: (one) => (one ? "working day" : "working days"),
    },
    insteadOf: "instead of",
    and: "and",
    hour: (one) => (one ? "hour" : "hours"),

    allByHand: "So far a person does every step.",
    nobodyNeeded: "With this plan nobody works on this workflow any more.",
    saves: (planned, today) => `With this plan you need ${planned} hours a week instead of ${today}.`,
    hardlySaves: "This plan saves hardly any time.",
    savesNothing: "This plan saves no time.",
    costsMore: "This plan costs more time.",
    needs: (planned, today) => `You need ${planned} hours a week instead of ${today}.`,
    needsTheSame: (hours) => `You still need about ${hours} hours a week.`,
    todayHours: (hours) => `Today it takes ${hours} hours a week.`,
    tryAi: "Give one of the steps below to AI to see the difference.",

    cannotKeepUp: (names) => `But ${names} cannot keep up.`,
    stillCannot: (names) => `${names} cannot keep up today, and not with this plan either.`,
    cannotToday: (names) => `${names} cannot keep up even today.`,
    needed: (name, hours, available) => `The plan gives ${name} ${hours} hours of work a week, and only ${available} are free.`,
    pileGrows: (amount, cases) =>
      amount === null ? "The pile grows a little every week." : `The pile grows by about ${amount} ${cases.many} every week.`,
    pileGrowsLess: (amount, today, cases) => `The pile grows by about ${amount} ${cases.many} every week instead of ${today}.`,
    noFixedTime: "There is no stable time then, because every new case waits longer than the one before.",
    pileStops: (name, amount, cases) =>
      amount === null
        ? `Today ${name} cannot keep up, and the pile grows a little every week. With the plan you get everything done.`
        : `Today ${name} cannot keep up, and the pile grows by about ${amount} ${cases.many} every week. With the plan you get everything done.`,

    takes: (cases, time) => `${cases.one} takes ${time}.`,
    takesLonger: (cases, time, reason) =>
      `But ${cases.one.charAt(0).toLowerCase()}${cases.one.slice(1)} takes ${time}${reason}.`,
    takesTheSame: (cases, time) => `${cases.one} is done after ${time}, the same as today.`,
    isDone: (cases, time) => `${cases.one} is done after ${time}.`,
    isDoneAtOnce: (cases) => `${cases.one} is done at once.`,
    atOnce: "at once",
    waitsForAlmostAll: (name) => `, because almost everything waits for ${name}`,
    waitsForMost: (name) => `, because most of it waits for ${name}`,
    nearlyFull: (name, percent) => `${name} is ${percent} percent busy, so in a full week the time is not enough.`,

    wrong: (amount, total, cases) => `About ${amount} of ${total} ${cases.ofMany} a week go through with an error that nobody notices.`,
    wrongYear: (amount, cases) => `About ${amount} ${cases.ofMany} a year go through with an error that nobody notices.`,
    wrongToday: (amount) => `Today it is ${amount}.`,
    wrongAlike: (amount, total, cases) =>
      `Unnoticed errors are as common as today, in about ${amount} of ${total} ${cases.ofMany} a week.`,
    wrongAlikeYear: (amount, cases) => `Unnoticed errors are as common as today, in about ${amount} ${cases.ofMany} a year.`,
    noWrong: (amount, total, cases) =>
      `No errors are left, because the tool assumes that fixed rules are always right. Today about ${amount} of ${total} ${cases.ofMany} a week go through with one that nobody notices.`,
    nobodyLooks: "As nobody looks any more, you only hear of them when somebody complains.",

    nothingGained: "AI gains you nothing here.",
    checkingAsLong: "Checking takes almost as long as the work itself.",
    checkingLonger: "Checking takes longer than the work itself.",
    leaveIt: "Better leave the workflow as it is, or change the plan.",

    change: {
      person: (step, who) => `Give “${step}” back to ${who}.`,
      approve: (step, checker) => `Let ${checker} check every case in “${step}”.`,
      sample: (step, checker) => `Let ${checker} check samples in “${step}”.`,
      alone: (step) => `Let AI do “${step}” alone.`,
      rule: (step) => `Handle “${step}” with a fixed rule.`,
      checker: (step, to, from) => `Let ${to} check “${step}” instead of ${from}.`,
      checkerNote: (to) => `${to} must be able to judge whether the result is right.`,
      hours: (person, to, from) => `Plan ${to} hours a day for ${person} instead of ${from}.`,
      hoursNote: (person) => `${person} has to be freed from other work for this.`,
      check: "Check with a checklist.",
      checkNote: (to, from) => `This assumes that you then notice ${to} instead of ${from} percent of the errors.`,
      aiErrors: (step) => `Give AI examples and clearer instructions for “${step}”.`,
      aiErrorsNote: (to, from) => `This assumes that it then gets ${to} instead of ${from} percent of the cases wrong.`,
    },
    effect: {
      pileStops: "The pile then stops growing.",
      pileSlower: (to, from, cases) => `The pile then grows by only ${to} instead of ${from} ${cases.many} a week.`,
      pileStarts: (name) => `But then ${name} can no longer keep up.`,
      faster: (cases, time) => `${cases.one} is then done after ${time}.`,
      slower: (cases, time) => `${cases.one} then takes ${time}.`,
      fewerWrong: (to, from, cases, yearly) =>
        `Only ${to} instead of ${from} ${cases.many} a ${yearly ? "year" : "week"} go through with an unnoticed error.`,
      moreWrong: (to, from, cases, yearly) =>
        `But ${to} instead of ${from} ${cases.many} a ${yearly ? "year" : "week"} go through with an unnoticed error.`,
      lessWork: (to, from) => `You need ${to} hours a week instead of ${from}.`,
      moreWork: (to, from) => `But you then need ${to} hours a week instead of ${from}.`,
      little: "The numbers hardly change.",
    },

    strip: {
      label: "Result with AI and today",
      hours: "Working time",
      time: "Duration",
      wrong: "With an error",
      insteadOf: (planned, today) => `${planned}, was ${today}`,
      same: "as today",
      pile: "pile grows",
      unit: { minutes: () => "min", hours: (one) => (one ? "hr" : "hrs"), days: (one) => (one ? "day" : "days") },
      hoursUnit: "hrs",
    },
  },
};

/** "etwa 7 Arbeitsstunden", "knapp 2 Arbeitstage"; after "nach" German needs the dative. */
export function durationText(one: Duration, locale: Locale, number: (value: number) => string, dative = false): string {
  const { nearly, units } = PHRASES[locale];
  return `${nearly[one.nearly]} ${number(one.value)} ${units[one.unit](one.value === 1, dative)}`;
}

/** The same for the narrow cells of the table: "etwa 7 Stunden". */
export function durationCell(minutes: number, locale: Locale, number: (value: number) => string): string {
  if (minutes < 1) return PHRASES[locale].atOnce;
  const one = duration(minutes);
  if (one.unit !== "hours") return durationText(one, locale, number);
  const { nearly, hour } = PHRASES[locale];
  return `${nearly[one.nearly]} ${number(one.value)} ${hour(one.value === 1)}`;
}

/** "etwa 7 statt 2 Arbeitsstunden", "about 7 working hours instead of 2". */
export function durationPair(
  now: Duration,
  before: Duration,
  locale: Locale,
  number: (value: number) => string,
  dative = false,
): string {
  const { nearly, units, insteadOf } = PHRASES[locale];
  const unit = (one: Duration) => units[one.unit](one.value === 1, dative);
  const start = `${nearly[now.nearly]} ${number(now.value)}`;
  if (now.unit !== before.unit) return `${start} ${unit(now)} ${insteadOf} ${number(before.value)} ${unit(before)}`;
  return locale === "de"
    ? `${start} ${insteadOf} ${number(before.value)} ${unit(before)}`
    : `${start} ${unit(now)} ${insteadOf} ${number(before.value)}`;
}
