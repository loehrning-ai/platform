/**
 * Puts the starter app together: the static files of content/tools/eigenes-crm,
 * the SQL of QUERIES, the example rows as CSV, the site's faces and the MIT
 * licence. Server only, read once at build time by the static zip route.
 *
 * SQL and rows are generated here and never copied by hand, so the page and
 * the app people download cannot drift apart.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { ZipStoreEntry } from "@/lib/zip/store";
import { SPEICHENHOF } from "../data/speichenhof";
import type { CrmData } from "../data/types";
import { QUERIES } from "../queries";
import { QUESTION_QUERY, QUESTION_TEXT, type QuestionId } from "../report/questions";

export const STARTER_FOLDER = "eigenes-crm";
export const STARTER_ZIP_NAME = `${STARTER_FOLDER}.zip`;

type QueryId = keyof typeof QUERIES;

/** The queries behind the pages. They lie beside the page that uses them. */
export const PAGE_QUERIES = {
  customers: "kunden",
  "customer-months": "kunde-monate",
  offers: "angebote",
  calls: "anrufen",
  ads: "werbung",
  "ads-orders": "werbung-bestellungen",
  week: "montag",
  "week-groups": "montag-warengruppen",
  "week-orders": "montag-bestellungen",
  "week-quiet": "montag-stille-kunden",
  "week-offers": "montag-angebote",
  "week-ads": "montag-werbung",
} as const satisfies Partial<Record<QueryId, string>>;

/** The prepared questions of the page and their files. The question about ads has a page of its own. */
export const QUESTION_FILES = {
  "top-customers": "groesste-kunden",
  "top-share": "anteil-der-groessten",
  months: "umsatz-je-monat",
  quiet: "laenger-nicht-bestellt",
  slower: "bestellen-weniger",
  groups: "warengruppen-im-vergleich",
  tyres: "reifen-je-monat",
  "open-offers": "offene-angebote",
  "offer-days": "tage-bis-zum-auftrag",
} as const satisfies Record<Exclude<QuestionId, "ads">, string>;

/** Has a row for every order and only feeds the picture on the page. A table needs one row per customer. */
export const ONLY_ON_THE_PAGE: readonly QueryId[] = ["ask-quiet"];
const queryOf = (id: QuestionId): QueryId => (id === "quiet" ? "week-quiet" : QUESTION_QUERY[id]);

/**
 * Names the repository cannot hold: its ignore rules and the publication
 * scanner keep agent notes, .env files and dotfile folders out of git.
 */
const RENAME: Readonly<Record<string, string>> = {
  "fuer-claude.md": ["CLAUDE", "md"].join("."),
  "fuer-claude.en.md": ["CLAUDE", "en", "md"].join("."),
  "claude-rechte.json": ".claude/settings.json",
  "mcp.json": ".mcp.json",
  "env.beispiel": ".env.beispiel",
  "gitignore.txt": ".gitignore",
};

const FONTS = {
  "familjen-grotesk-v1.woff2": "familjen-grotesk.woff2",
  "figtree-regular-v1.woff2": "figtree-regular.woff2",
  "figtree-bold-v1.woff2": "figtree-bold.woff2",
  "familjen-grotesk-OFL.txt": "familjen-grotesk-OFL.txt",
  "figtree-OFL.txt": "figtree-OFL.txt",
} as const;

type Cell = string | number | null;

/** Semicolons and CRLF, as a German Excel saves it. */
function csv(head: readonly string[], rows: readonly (readonly Cell[])[]): string {
  const cell = (value: Cell) => {
    const text = value === null ? "" : String(value);
    return /[;"\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return `${[head, ...rows].map((row) => row.map(cell).join(";")).join("\r\n")}\r\n`;
}

/**
 * The tables of the app as CSV, in the column names of its schema. The phone
 * numbers come from the block 030 23125 000 to 999, which the
 * Bundesnetzagentur keeps free for films and other invented cases.
 */
export function exampleCsv(data: CrmData = SPEICHENHOF): Readonly<Record<string, string>> {
  return {
    "kunden.csv": csv(
      ["id", "name", "city", "kind", "contact", "email", "phone", "since", "owner"],
      data.customers.map((c, i) => [c.id, c.name, c.city, c.kind, c.contact, c.email, `030 23125 ${101 + i}`, c.since, c.owner]),
    ),
    "bestellungen.csv": csv(
      ["id", "customer_id", "date", "net", "product_group", "channel", "campaign_id"],
      data.orders.map((o) => [o.id, o.customerId, o.date, o.net, o.group, o.channel, o.campaignId]),
    ),
    "angebote.csv": csv(
      ["id", "customer_id", "title", "title_en", "net", "stage", "created", "touched"],
      data.offers.map((f) => [f.id, f.customerId, f.title.de, f.title.en, f.net, f.stage, f.created, f.touched]),
    ),
    "kampagnen.csv": csv(
      ["id", "platform", "name", "name_en"],
      data.campaigns.map((k) => [k.id, k.platform, k.name.de, k.name.en]),
    ),
    "werbung.csv": csv(
      ["campaign_id", "month", "cost", "claimed_orders", "claimed_net"],
      data.adMonths.map((m) => [m.campaignId, m.month, m.cost, m.claimedOrders, m.claimedNet]),
    ),
  };
}

/** One .sql file per query. A question carries its wording in the first two lines. */
export function sqlFiles(): Readonly<Record<string, string>> {
  const files: Record<string, string> = {};
  for (const [id, name] of Object.entries(PAGE_QUERIES)) {
    files[`seiten/${name}.sql`] = `${QUERIES[id as keyof typeof PAGE_QUERIES].sql}\n`;
  }
  for (const id of Object.keys(QUESTION_FILES) as (keyof typeof QUESTION_FILES)[]) {
    const { de, en } = QUESTION_TEXT[id];
    files[`fragen/${QUESTION_FILES[id]}.sql`] = `-- Frage: ${de}\n-- Question: ${en}\n${QUERIES[queryOf(id)].sql}\n`;
  }
  return files;
}

/** The working directory is the website package in development, in the build and in the tests. */
const root = (...parts: string[]) => path.join(process.cwd(), ...parts);

async function staticFiles(folder: string, prefix = ""): Promise<Record<string, string>> {
  const files: Record<string, string> = {};
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name);
    const name = `${prefix}${entry.name}`;
    if (entry.isDirectory()) Object.assign(files, await staticFiles(full, `${name}/`));
    else files[RENAME[name] ?? name] = await readFile(full, "utf8");
  }
  return files;
}

/** Every file of the download, sorted, below one top folder. */
export async function starterFiles(): Promise<readonly ZipStoreEntry[]> {
  const files: Record<string, string | Uint8Array> = {
    ...(await staticFiles(root("content", "tools", STARTER_FOLDER))),
    ...sqlFiles(),
    LICENSE: await readFile(root("..", "..", "LICENSES", "MIT.txt"), "utf8"),
  };
  for (const [name, text] of Object.entries(exampleCsv())) files[`beispieldaten/${name}`] = text;
  for (const [source, name] of Object.entries(FONTS)) files[`oberflaeche/${name}`] = new Uint8Array(await readFile(root("public", "fonts", source)));
  // cmd.exe reads batch files reliably only with CRLF.
  for (const name of Object.keys(files)) if (name.endsWith(".cmd")) files[name] = String(files[name]).replace(/\r?\n/g, "\r\n");
  return Object.keys(files)
    .sort()
    .map((name) => ({ path: `${STARTER_FOLDER}/${name}`, data: files[name] as string | Uint8Array }));
}
