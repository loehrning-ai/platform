/** The kit's pages as HTML. Every text passes `html()` here, the visitor's words and our own. */
import { usesAi, type Step } from "../model";
import { errorChance } from "../engine";
import type { KitContext } from "./context";
import type { KitCopy, SourceLink } from "./kit-copy";
import {
  chanceOfRun,
  extraHoursAtStart,
  firstChecker,
  lighterSteps,
  LONG_WEEKS,
  rateAfter,
  RUN_LENGTH,
  runTimes,
  TARGET_RATE,
} from "./sampling";
import { FILE_CSS } from "./page-style";
import { maybeHighRisk, stepKind } from "./step-kind";
import { html } from "./text";

export type Ground = "apricot" | "sky" | "pink" | "acid";

export interface Page {
  readonly title: string;
  readonly ground: Ground;
  /** Set on a page that has to fit on one printed sheet. */
  readonly fit?: "few" | "many";
  /** Everything inside the sheet, header included. */
  readonly body: string;
}

const LINK = /\[\[(\w+)\]\]/g;

/** Our own copy: escaped, then `**bold**` and `[[file]]` become markup. */
function rich(text: string, words: KitCopy): string {
  return html(text)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(LINK, (match, id: string) => {
      const path = (words.paths as Readonly<Record<string, string>>)[id];
      return path ? `<a class="file" href="${html(path)}">${html(path.split("/").pop() as string)}</a>` : match;
    });
}

const paragraph = (inner: string, className?: string) => `<p${className ? ` class="${className}"` : ""}>${inner}</p>`;
const list = (tag: "ol" | "ul", items: readonly string[]) => `<${tag}>${items.map((item) => `<li>${item}</li>`).join("")}</${tag}>`;
const blanks = (labels: readonly string[]) =>
  `<div class="blanks">${labels.map((label) => `<div class="blank">${html(label)}</div>`).join("")}</div>`;
const blank = (label: string) => `<span class="blank">${html(label)}</span>`;
const links = (items: readonly SourceLink[]) =>
  items
    .map(([label, url]) => `<a href="${html(url)}" target="_blank" rel="noopener noreferrer">${html(label)}</a>`)
    .join(", ");

function head(title: string, lead: string): string {
  return `<header><h1>${html(title)}</h1><p>${html(lead)}</p></header>`;
}

/** A table that turns into labelled lines on a narrow screen. The first column holds the row heads. */
function table(headings: readonly string[], rows: readonly (readonly string[])[], stack = true): string {
  return `<table${stack ? ' class="stack"' : ""}><thead><tr>${headings
    .map((text) => (text === "" ? "<td></td>" : `<th scope="col">${html(text)}</th>`))
    .join("")}</tr></thead><tbody>${rows
    .map(
      ([first, ...rest]) =>
        `<tr><th scope="row">${first}</th>${rest
          .map((cell, i) => `<td data-label="${html(headings[i + 1] ?? "")}">${cell}</td>`)
          .join("")}</tr>`,
    )
    .join("")}</tbody></table>`;
}

const foot = (context: KitContext, name: string) =>
  paragraph(html(context.words.footer(name)), "foot");

const unique = (names: readonly string[]) => [...new Set(names)];

/** Everybody who checks an AI result, at the start or for good. */
export function checkers({ workflow }: KitContext): readonly string[] {
  return unique(workflow.steps.filter((step) => usesAi(step.mode)).map(firstChecker));
}

/** Where the plan has a flaw by its own numbers. It stands on the first page anybody reads and on the plan. */
function warnings({ workflow, comparison, words, format, person, hasAi }: KitContext): string {
  const copy = words.plan;
  const { today, planned } = comparison;
  const notes: string[] = [];
  if (planned.tightest) {
    const name = person(planned.tightest.name);
    if (planned.growsBy > 0) {
      notes.push(copy.grows(name, format.number(planned.growsBy, planned.growsBy < 10 ? 1 : 0)));
    } else if (hasAi && planned.medianMinutes > today.medianMinutes * 1.25) {
      notes.push(copy.waits(name));
    }
  }
  if (hasAi && planned.wrongPerWeek > today.wrongPerWeek * 1.1) {
    const worst = [...workflow.steps].sort((a, b) => errorChance(b, workflow) - errorChance(a, workflow))[0] as Step;
    notes.push(copy.moreWrong(format.number(planned.wrongPerWeek), format.number(today.wrongPerWeek), words.quote(worst.name)));
  }
  return notes.length > 0 ? `<div class="note">${notes.map((text) => paragraph(html(text))).join("")}</div>` : "";
}

export function planPage(context: KitContext): Page {
  const { workflow, comparison, words, format } = context;
  const copy = words.plan;
  const { today, planned } = comparison;
  const number = (text: string) => `<span class="num">${html(text)}</span>`;
  const minutes = (value: number) => number(copy.minutes(format.number(value, 2)));
  const share = format.percent(workflow.sampleShare);

  const does = (step: Step) => {
    if (step.mode === "person") return copy.does.person(step.who);
    if (step.mode === "rule") return copy.does.rule;
    return step.mode === "approve" ? copy.does.approve : copy.does.ai;
  };
  const checks = (step: Step) => {
    if (!usesAi(step.mode)) return copy.checks.none;
    const checker = firstChecker(step);
    if (step.mode === "alone") return copy.checks.alone(checker);
    return step.mode === "sample" && workflow.sampleShare < 1
      ? copy.checks.sample(checker, share)
      : copy.checks.every(checker);
  };

  const hasAi = context.hasAi;
  const stepRows = workflow.steps.map((step, i) => {
    const row = [`${i + 1}. ${html(step.name)}`, html(does(step)), html(checks(step)), minutes(step.minutes)];
    if (!hasAi) return row;
    const ai = usesAi(step.mode);
    return [
      ...row,
      ai ? minutes(step.checkMinutes) : html(copy.notNeeded),
      ai ? number(copy.ofHundred(format.percent(step.aiErrorRate))) : html(copy.notNeeded),
    ];
  });

  const pair = (label: string, read: (summary: typeof today) => string) => [html(label), html(read(today)), html(read(planned)), ""];
  const half = Math.max(today.medianMinutes, planned.medianMinutes);
  const nine = Math.max(today.slowMinutes, planned.slowMinutes);
  const numberRows = [
    pair(copy.rows.hours, (one) => copy.hours(format.number(one.hoursPerWeek))),
    pair(copy.rows.half, (one) => format.duration(one.medianMinutes, half)),
    pair(copy.rows.nine, (one) => format.duration(one.slowMinutes, nine)),
    pair(copy.rows.wrong, (one) => format.number(one.wrongPerWeek)),
    pair(copy.rows.tightest, (one) =>
      one.tightest
        ? copy.load(context.person(one.tightest.name), format.number(one.tightest.load * 100, 0))
        : copy.nobody,
    ),
  ];
  const busiest = planned.tightest ? context.person(planned.tightest.name) : null;

  return {
    title: copy.title(words.quote(workflow.name)),
    ground: "sky",
    fit: workflow.steps.length > 5 ? "many" : "few",
    body: [
      head(copy.title(words.quote(workflow.name)), copy.lead(format.number(workflow.casesPerWeek))),
      blanks(copy.blanks),
      `<h2>${html(copy.stepsTitle)}</h2>`,
      table(copy.stepsHead.slice(0, hasAi ? 6 : 4), stepRows),
      `<h2>${html(copy.numbersTitle)}</h2>`,
      table(copy.numbersHead, numberRows),
      warnings(context),
      paragraph(
        html(
          hasAi
            ? copy.source(format.percent(workflow.personErrorRate), format.percent(workflow.catchRate))
            : copy.sourceNoAi(format.percent(workflow.personErrorRate)),
        ),
        "aside",
      ),
      `<div class="keep"><h2>${html(copy.stopTitle)}</h2>`,
      paragraph(html(copy.stopLead)),
      list("ul", copy.stopRules(busiest).map(html)),
      paragraph(html(copy.stopNote)),
      "</div>",
      foot(context, words.panel.files.plan[0]),
    ].join(""),
  };
}

export function rulesPage(context: KitContext): Page {
  const { workflow, words, format, hasAi } = context;
  const copy = words.rules;
  const share = format.percent(workflow.sampleShare);

  const block = (step: Step, i: number) => {
    const checker = firstChecker(step);
    const sampled = step.mode === "sample" && workflow.sampleShare < 1;
    const mode =
      step.mode === "person"
        ? copy.mode.person(step.who)
        : step.mode === "rule" || step.mode === "alone"
          ? copy.mode[step.mode]
          : sampled
            ? copy.mode.sample(checker)
            : copy.mode.approve(checker);
    const title = `<div><h3>${i + 1}. ${html(step.name)}</h3><p class="aside">${html(mode)}</p></div>`;
    const entry = (label: string, inner: string) => `<dt>${html(label)}</dt><dd>${inner}</dd>`;
    const good = step.goodWhen
      ? entry(copy.labels.good, html(step.goodWhen))
      : entry(copy.labels.good, blank(copy.goodMissing));
    if (!usesAi(step.mode)) {
      const text = step.mode === "rule" ? copy.ruleText(step.who) : copy.personText(step.who);
      return `<div class="block">${title}<div><p>${html(text)}</p><dl>${good}</dl></div></div>`;
    }
    const kind = copy.kinds[stepKind(step.name)];
    const approval =
      step.mode === "alone"
        ? copy.approval.alone(checker)
        : sampled
          ? copy.approval.sample(checker, share)
          : copy.approval.every(checker);
    return `<div class="block">${title}<dl>${[
      entry(copy.labels.may, html(kind.may)),
      entry(copy.labels.mayNot, html(kind.mayNot)),
      good,
      entry(copy.labels.approval, rich(approval, words)),
      entry(copy.labels.stop, html(kind.stop)),
    ].join("")}</dl></div>`;
  };

  const body = [
    head(copy.title(words.quote(workflow.name)), hasAi ? copy.lead(format.list(checkers(context))) : copy.leadNoAi),
    ...(hasAi ? [`<h2>${html(copy.allTitle)}</h2>`, list("ul", copy.all.map(html))] : []),
    `<h2>${html(copy.stepsTitle)}</h2>`,
    `<div class="blocks">${workflow.steps.map(block).join("")}</div>`,
    ...(hasAi
      ? [
          blanks(copy.exception),
          `<div class="keep"><h2>${html(copy.errorTitle)}</h2>`,
          list("ol", copy.errorSteps.map((text) => rich(text, words))),
          "</div>",
        ]
      : []),
    blanks(copy.signed),
    foot(context, words.panel.files.rules[0]),
  ];
  return { title: copy.title(words.quote(workflow.name)), ground: "pink", body: body.join("") };
}

export function lawPage(context: KitContext): Page {
  const { workflow, words, format } = context;
  const copy = words.law;
  const lighter = lighterSteps(workflow);
  const names = format.list(lighter.map((step) => words.quote(step.name)));
  const risky = maybeHighRisk([workflow.name, ...workflow.steps.map((step) => step.name)]);

  type Entry = KitCopy["law"]["contract"];
  const entry = ({ title, text, links: sources }: Entry, extra: readonly string[] = [], className = "") =>
    `<div class="block${className}"><h3>${html(title)}</h3><div>${[
      ...text.map((one) => paragraph(html(one))),
      ...extra,
      paragraph(links(sources), "aside"),
    ].join("")}</div></div>`;

  const people = unique([
    ...checkers(context),
    ...workflow.steps.filter((step) => step.mode === "person").map((step) => step.who),
  ]);
  const literacy = `<table><thead><tr>${copy.literacyHead.map((text) => `<th scope="col">${html(text)}</th>`).join("")}</tr></thead><tbody>${[
    ...people.map((name) => `<tr class="row"><td>${html(name)}</td><td>${html(copy.literacyExample)}</td><td></td></tr>`),
    '<tr class="row"><td></td><td></td><td></td></tr>',
  ].join("")}</tbody></table>`;

  const blocks = [
    ...(risky ? [entry(copy.riskFirst)] : []),
    entry(copy.contract, [paragraph(blank(copy.contractBlank))]),
    entry(copy.literacy, [literacy]),
    entry(copy.told, [paragraph(html(lighter.length > 0 ? copy.toldLighter(names) : copy.toldApprove))]),
    entry(copy.decisions, [
      paragraph(html(lighter.length > 0 ? copy.decisionsLighter(names) : copy.decisionsApprove(format.list(checkers(context))))),
    ]),
    ...(risky ? [] : [entry(copy.riskLater)]),
    entry(copy.council),
  ];
  return {
    title: copy.title,
    ground: "apricot",
    body: [head(copy.title, copy.lead), `<div class="blocks">${blocks.join("")}</div>`, foot(context, words.panel.files.law[0])].join(""),
  };
}

export function samplingPage(context: KitContext): Page {
  const { workflow, words, format } = context;
  const copy = words.sampling;
  const lighter = lighterSteps(workflow);
  const cases = Math.max(1, workflow.casesPerWeek);
  // A share of 0 or 1 is no sample. Then the sheet shows the usual one in five.
  const share = workflow.sampleShare > 0 && workflow.sampleShare < 1 ? workflow.sampleShare : 0.2;
  const run = format.number(RUN_LENGTH);
  const weeks = RUN_LENGTH / cases;
  const long = weeks > LONG_WEEKS;
  const extra = extraHoursAtStart(workflow);

  const rows = runTimes(cases).map((one) => [
    html(copy.tableRow(format.percent(one.rate))),
    html(format.number(one.run)),
    html(one.weeks > LONG_WEEKS ? copy.tooLong : format.weeks(one.weeks)),
  ]);
  const allowed = rateAfter(RUN_LENGTH, workflow.catchRate);
  const weak =
    workflow.catchRate > 0 && allowed < 1
      ? copy.weak(format.percent(workflow.catchRate), run, format.number(Math.ceil(allowed * 1000) / 10))
      : copy.weakNone;

  const riskiest = [...lighter].sort((a, b) => errorChance(b, workflow) - errorChance(a, workflow))[0];
  const chance = riskiest ? chanceOfRun(riskiest, workflow) : 1;
  const plan = [
    rich(long ? copy.planLong(run, format.weeks(weeks)) : copy.planShort(run, format.weeks(weeks)), words),
    ...(lighter.length === 0 && !long ? [html(`${copy.planEvery} ${copy.planEveryChange}`)] : []),
    ...(extra >= 0.1 ? [html(copy.extra(format.number(extra)))] : []),
    ...(riskiest && !long && chance < 0.9
      ? [html(copy.chance(words.quote(riskiest.name), format.number(chance * 100, chance < 0.01 ? 2 : 0)))]
      : []),
  ];

  return {
    title: copy.title,
    ground: "acid",
    body: [
      head(
        copy.title,
        lighter.length > 0 ? copy.leadLighter(format.list(lighter.map((step) => words.quote(step.name)))) : copy.leadEvery,
      ),
      `<h2>${html(copy.planTitle)}</h2>`,
      ...plan.map((text) => paragraph(text)),
      `<h2>${html(copy.ruleTitle)}</h2>`,
      list("ol", copy.rule(run, format.percent(share), copy.formula(format.number(share, 4))).map((text) => rich(text, words))),
      paragraph(html(copy.origin), "aside"),
      `<h2>${html(copy.meaningTitle)}</h2>`,
      paragraph(html(copy.meaning(run, format.percent(TARGET_RATE)))),
      table(copy.tableHead(format.number(workflow.casesPerWeek)), rows),
      `<div class="keep"><h2>${html(copy.weakTitle)}</h2>`,
      paragraph(html(weak)),
      list("ul", copy.weakTips.map(html)),
      "</div>",
      `<div class="keep"><h2>${html(copy.restartTitle)}</h2>`,
      list("ul", copy.restart.map(html)),
      "</div>",
      foot(context, words.panel.files.sampling[0]),
    ].join(""),
  };
}

export function readmePage(context: KitContext): Page {
  const { workflow, words, hasAi } = context;
  const copy = words.readme;
  const steps = (items: readonly (readonly [string, string])[], start = 1) =>
    `<ol start="${start}">${items
      .map(([title, text]) => `<li><b>${html(title)}.</b> ${rich(text, words)}</li>`)
      .join("")}</ol>`;

  const body = hasAi
    ? [
        head(copy.title(words.quote(workflow.name)), copy.lead),
        paragraph(html(copy.unzip)),
        warnings(context),
        `<h2>${html(copy.beforeTitle)}</h2>`,
        steps(copy.before),
        `<h2>${html(copy.afterTitle)}</h2>`,
        steps(copy.after, copy.before.length + 1),
        `<h2>${html(copy.limitTitle)}</h2>`,
        ...copy.limit.map((text) => paragraph(html(text))),
        `<h2>${html(copy.uploadTitle)}</h2>`,
        paragraph(html(copy.uploadLead)),
        table(
          copy.uploadHead,
          copy.upload.map((one) => [
            html(one.product),
            `${one.path.map(html).join("<br>")}<br>${links([one.link])}`,
            html(one.file),
          ]),
        ),
        paragraph(rich(copy.uploadOther, words)),
        `<div class="keep"><h2>${html(copy.fillTitle)}</h2>`,
        list("ol", copy.fill.map((text) => rich(text, words))),
        "</div>",
        `<div class="keep"><h2>${html(copy.excelTitle)}</h2>`,
        paragraph(rich(copy.excel, words)),
        "</div>",
      ]
    : [
        head(copy.title(words.quote(workflow.name)), copy.leadNoAi),
        `<h2>${html(copy.noAiTitle)}</h2>`,
        ...copy.noAi.map((text) => paragraph(html(text))),
        steps(copy.noAiSteps),
        warnings(context),
      ];
  return {
    title: copy.title(words.quote(workflow.name)),
    ground: "apricot",
    body: [
      ...body,
      paragraph(html(`${copy.made} ${words.footer(words.panel.files.readme[0])}`), "foot"),
    ].join(""),
  };
}

export function sheetHtml(page: Page): string {
  return `<main class="sheet" data-ground="${page.ground}"${page.fit ? ` data-fit="${page.fit}"` : ""}>${page.body}</main>`;
}

/** A file on its own. The policy lets nothing run in it, whatever a workflow was called. */
export function pageFile(page: Page, { locale }: KitContext): string {
  return [
    "<!doctype html>",
    `<html lang="${locale}">`,
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'\">",
    `<title>${html(page.title)}</title>`,
    `<style>${FILE_CSS}</style>`,
    "</head>",
    `<body>${sheetHtml(page)}</body>`,
    "</html>",
    "",
  ].join("\n");
}

/** A CSV file as it looks in a spreadsheet, for the preview only. */
export function tableSheet(rows: readonly (readonly string[])[]): string {
  const [first = [], ...rest] = rows;
  return `<div class="scroll"><table class="grid"><thead><tr>${first
    .map((cell) => `<th scope="col">${html(cell)}</th>`)
    .join("")}</tr></thead><tbody>${rest
    .map((row) => `<tr>${row.map((cell) => `<td>${html(cell)}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;
}
