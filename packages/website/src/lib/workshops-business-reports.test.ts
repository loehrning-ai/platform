import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { getWorkshops } from "./workshops";
import { listZipEntries, readZipText } from "./zip/read";

/**
 * Workshop 02 (Geschäftsberichte mit KI lesen): the kit block of the kit page, held to the two zips it
 * describes. The numbers, the rules and the file list are read from the zips, never typed a second time.
 */
const slug = "geschaeftsberichte-mit-ki-lesen";
const root = resolve(process.cwd(), "public", "workshops", slug);
const ROOT_FOLDER = "northwind-analyst-kit/";

const EDITION = {
  de: { zip: "northwind-analyst-kit-de.zip", stepHeading: /^## Schritt \d/gm },
  en: { zip: "northwind-analyst-kit.zip", stepHeading: /^## Step \d/gm },
} as const;

function readZip(locale: "de" | "en") {
  const bytes = new Uint8Array(readFileSync(resolve(root, EDITION[locale].zip)));
  const names = listZipEntries(bytes)
    .map((entry) => entry.path)
    .filter((path) => !path.endsWith("/"));
  const text = (name: string): string => {
    const found = readZipText(bytes, `${ROOT_FOLDER}${name}`);
    expect(found, name).not.toBeNull();
    return found ?? "";
  };
  return { names, text };
}

/** The numbered rules of project-instructions.md, a rule that runs over several lines joined by one space. */
function numberedRules(instructions: string): string[] {
  const rules: string[] = [];
  for (const line of instructions.split("\n")) {
    if (/^\d+\. /.test(line)) rules.push(line.replace(/^\d+\. /, "").trim());
    else if (/^\s+\S/.test(line) && rules.length > 0) rules[rules.length - 1] += ` ${line.trim()}`;
    else if (line.trim() === "") break;
  }
  return rules;
}

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

describe.each(["de", "en"] as const)("Workshop 02 kit block (%s)", (locale) => {
  const workshop = getWorkshops(locale).find((item) => item.slug === slug)!;
  const kit = workshop.kit!;
  const { names, text } = readZip(locale);
  const instructions = text("project-instructions.md");
  const start = text("START-HERE.md");

  it("names the zip it describes and its size is the kit material's", () => {
    expect(kit.fileName).toBe(EDITION[locale].zip);
    const material = workshop.materials.find((item) => item.role === "kit");
    expect(material?.href).toBe(`/workshops/${slug}/${kit.fileName}`);
    // This workshop labels its zips in kilobytes of 1000 bytes (36,194 bytes: "36 KB").
    expect(material?.sizeLabel).toBe(`${Math.round(readFileSync(resolve(root, kit.fileName)).length / 1000)} KB`);
  });

  it("prints the kit's own numbers: the files in the zip, the steps of START-HERE.md, the rules of the instructions", () => {
    expect(names).toHaveLength(15);
    expect(names.every((name) => name.startsWith(ROOT_FOLDER))).toBe(true);
    const steps = [...start.matchAll(EDITION[locale].stepHeading)].length;
    const rules = numberedRules(instructions);
    expect(kit.stats.map((stat) => stat.value)).toEqual([String(names.length), String(steps), String(rules.length)]);
    expect(kit.steps).toHaveLength(steps);
    // The chips of the explainer are the kit page's three numbers, word for word.
    expect(workshop.stageExplainer.facts?.map((fact) => fact.split(" ")[0])).toEqual(kit.stats.map((stat) => stat.value));
    expect(workshop.stageExplainer.facts).toEqual(kit.stats.map((stat) => `${stat.value} ${stat.label}`));
  });

  it("states the rules word for word from project-instructions.md", () => {
    expect(kit.rules).toEqual(numberedRules(instructions));
    expect(kit.rulesShort).toHaveLength(kit.rules.length);
  });

  it("lists exactly the top-level entries of the zip", () => {
    const top = new Set(
      names.map((name) => {
        const rest = name.slice(ROOT_FOLDER.length);
        return rest.includes("/") ? `${rest.split("/")[0]}/` : rest;
      }),
    );
    // Only the entries the page names exist, and every top-level folder or file but README.md has an entry.
    for (const item of kit.contents) expect(top.has(item.name), item.name).toBe(true);
    expect([...top].filter((name) => !kit.contents.some((item) => item.name === name))).toEqual(["README.md"]);
  });

  it("prints the figures of the steps as START-HERE.md does", () => {
    const [month, perWeek, revenue, rows] =
      locale === "de"
        ? ["+22,4 %", "−2,1 %", "4.124.238", "95 Zeilen"]
        : ["+22.4 %", "−2.1 %", "4,124,238", "95 rows"];
    expect(start).toContain(month);
    expect(start).toContain(perWeek);
    expect(start).toContain(revenue);
    expect(start).toContain(rows);
    expect(kit.steps[1]?.line?.result).toContain(month);
    expect(kit.steps[1]?.line?.result).toContain(perWeek);
    expect(kit.steps[2]?.line?.result).toContain(revenue);
    expect(kit.steps[2]?.output).toContain(rows.split(" ")[0]);
    // The file of step 5 is the one START-HERE.md tells Claude to write.
    expect(start).toContain(`references/${kit.steps[4]?.file}`);
  });

  it("keeps every line short and the page free of en and em dashes", () => {
    for (const step of kit.steps) {
      for (const line of [step.input, step.action, step.output]) expect(words(line), line).toBeLessThanOrEqual(10);
    }
    for (const item of kit.contents) expect(words(item.description), item.description).toBeLessThanOrEqual(6);
    for (const line of kit.rulesShort ?? []) expect(words(line), line).toBeLessThanOrEqual(10);
    expect(words(kit.fictionalNote)).toBeLessThanOrEqual(25);
    expect(JSON.stringify(kit)).not.toMatch(/[–—]/);
  });
});
