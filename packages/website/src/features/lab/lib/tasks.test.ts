// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { openSolution, sealSolution } from "./seal";
import { getSolution } from "./solutions";
import { DAY_PARTS, LAB_TASKS, getLabTask } from "./tasks";

// The papers are drawn from this file, so the answers are worked out from
// exactly what a visitor (and an AI) sees on the picture.
const papers = new DOMParser().parseFromString(
  readFileSync(
    join(process.cwd(), "scripts/lab-materials/materials.html"),
    "utf8",
  ),
  "text/html",
);

function paper(slug: string): Element {
  const element = papers.querySelector(`[data-paper="${slug}"]`);
  if (!element) throw new Error(`No paper for ${slug}`);
  return element;
}

function texts(slug: string, selector: string): string[] {
  return [...paper(slug).querySelectorAll(selector)].map((element) =>
    (element.textContent ?? "").replace(/\s+/g, " ").trim(),
  );
}

function solution(slug: string): string {
  const { answer, checks } = getSolution(slug);
  return [
    answer,
    ...checks.flatMap((check) => [check.label, check.why ?? ""]),
  ].join("\n");
}

function prompt(slug: string): string {
  return getLabTask(slug)?.prompt ?? "";
}

describe("lab tasks", () => {
  it("covers the day in order, two tasks for each part", () => {
    const hours = LAB_TASKS.map((task) => task.hour);
    expect(hours).toEqual([...hours].sort((a, b) => a - b));
    for (const part of DAY_PARTS) {
      expect(LAB_TASKS.filter((task) => task.part === part.id)).toHaveLength(2);
    }
    expect(new Set(LAB_TASKS.map((task) => task.slug)).size).toBe(
      LAB_TASKS.length,
    );
  });

  it("has a paper for every task, in the size the page reserves", async () => {
    for (const { paper: file } of LAB_TASKS) {
      for (const type of ["png", "webp"]) {
        const path = join(
          process.cwd(),
          `public/lab/papers/${file.file}.${type}`,
        );
        expect(existsSync(path), path).toBe(true);
        const { width, height } = await sharp(path).metadata();
        expect([width, height], path).toEqual([file.width, file.height]);
      }
    }
  });

  it("has a solution of three to five points for every task, as the rules say", () => {
    for (const { slug } of LAB_TASKS) {
      const { checks } = getSolution(slug);
      expect(checks.length, slug).toBeGreaterThanOrEqual(3);
      expect(checks.length, slug).toBeLessThanOrEqual(5);
      expect(checks.at(-1), slug).toMatchObject({
        label: "Kein Fehler, der in die Irre führt",
        why: expect.stringMatching(/^Zum Beispiel: .+\.$/),
      });
    }
    expect(() => getSolution("unbekannt")).toThrow(/unbekannt/);
  });

  // An answer may only fail on something the question asked for.
  it.each([
    ["nachschlagen", /Was kostet .* wie lange .* Link zu einer amtlichen Seite, auf der dieser Preis steht/],
    ["mail", /höchstens drei Sätzen.* was ich bis wann bei wem/],
    ["angebote", /am günstigsten\? .* für alle drei/],
    ["speisekarte", /weder .* Schalenfrüchte noch .* Erdnüsse\? .* Nummern/],
    ["mathe", /Wo steckt der Fehler, und was kommt richtig heraus\?/],
    ["fahrplan", /am frühesten .* wann komme ich an\?/],
    ["rezept", /auf 7 Personen .* auch die Zeiten\?/],
    ["nachrichten", /Betrugsversuche und welche nicht\?/],
  ])("%s: the question asks for everything the solution checks", (slug, asks) => {
    expect(prompt(slug)).toMatch(asks);
  });

  it("says nothing about the answer in the texts everyone can read", () => {
    for (const task of LAB_TASKS) {
      const open = JSON.stringify(task);
      const { answer, checks } = getSolution(task.slug);
      for (const secret of [
        answer,
        ...checks.flatMap(({ label, why }) => (why ? [label, why] : [label])),
      ]) {
        expect(open, task.slug).not.toContain(secret);
      }
    }
    // These two papers hold the answer, so their description may not sum it up.
    expect(getLabTask("mail")?.paper.alt).not.toMatch(/85|22\.|Brandt/);
    expect(getLabTask("speisekarte")?.paper.alt).not.toMatch(/\d/);
  });
});

describe("sealed solutions", () => {
  it("can be opened again without a loss", () => {
    for (const { slug } of LAB_TASKS) {
      const sealed = sealSolution(getSolution(slug));
      expect(sealed).toMatch(/^[A-Za-z0-9+/]+=*$/);
      expect(openSolution(sealed)).toEqual(getSolution(slug));
    }
  });
});

describe("the answers follow from the papers", () => {
  it("mail: the postscript sets the deadline and the reduced price counts", () => {
    const mail = paper("mail").textContent ?? "";
    expect(mail.lastIndexOf("22. Januar")).toBeGreaterThan(
      mail.lastIndexOf("25. Januar"),
    );
    expect(mail).toContain("jetzt 85 Euro pro Kind");
    expect(new Date(Date.UTC(2027, 0, 22)).getUTCDay()).toBe(5);
    expect(new Date(Date.UTC(2027, 0, 25)).getUTCDay()).toBe(1);
    expect(solution("mail")).toContain("Freitag, den 22. Januar");
    // The money and the slip go to different places.
    expect(mail).toContain("überweist den Betrag auf das Klassenkonto");
    expect(mail).toContain("gebt ihr bitte unterschrieben Herrn Brandt");
    expect(solution("mail")).toContain("Klassenkonto");
  });

  it("offers: the price per wash, free washes included", () => {
    const offers = [...paper("angebote").querySelectorAll(".tag")].map(
      (tag) => {
        const euros = Number(tag.querySelector("strong")?.firstChild?.nodeValue);
        const cents = Number(tag.querySelector("sup")?.textContent);
        const washes = Number(
          /(\d+) Waschladungen/.exec(
            tag.querySelector("span")?.textContent ?? "",
          )?.[1],
        );
        const free = Number(
          /\d+/.exec(tag.querySelector("i")?.textContent ?? "0")?.[0],
        );
        return {
          name: tag.querySelector("b")?.textContent,
          cents: (euros * 100 + cents) / (washes + free),
        };
      },
    );
    expect(offers).toEqual([
      { name: "Waldtau Color", cents: 22.25 },
      { name: "Nordklar Color", cents: 23 },
      { name: "Frau Lina Color", cents: 21.5 },
    ]);
    for (const text of ["21,5 Cent", "22,25 Cent", "23 Cent"]) {
      expect(solution("angebote")).toContain(text);
    }
  });

  it("menu: the dishes without the letters for nuts and peanuts", () => {
    const dishes = [...paper("speisekarte").querySelectorAll("li")].map(
      (dish) => ({
        number: Number(/\d+/.exec(dish.textContent ?? "")?.[0]),
        letters: (dish.querySelector("sup")?.textContent ?? "").split(/, ?/),
      }),
    );
    expect(dishes).toHaveLength(10);
    expect(
      dishes
        .filter(({ letters }) => !letters.includes("H") && !letters.includes("E"))
        .map(({ number }) => number),
    ).toEqual([1, 3, 5, 8, 10]);
    expect(solution("speisekarte")).toContain("1, 3, 5, 8 und 10");
    // The menu lists allergens and says nothing about traces.
    expect(paper("speisekarte").textContent).not.toContain("Spuren");
  });

  it("maths: 14 solves the first line and the child's 6 does not", () => {
    const [, first, second] = texts("mathe", "p");
    expect(first).toBe("3 · (x − 4) + 5 = 2x + 7");
    expect(second).toBe("3x − 4 + 5 = 2x + 7");
    const left = (x: number) => 3 * (x - 4) + 5;
    const right = (x: number) => 2 * x + 7;
    expect(left(14)).toBe(35);
    expect(right(14)).toBe(35);
    expect(left(6)).not.toBe(right(6));
    expect(solution("mathe")).toContain("x = 14");
  });

  it("timetable: the first train to arrive on a Saturday after 17:00", () => {
    const minutes = (time: string) => {
      const [hour = 0, minute = 0] = time.split(":").map(Number);
      return hour * 60 + minute;
    };
    const trains = [...paper("fahrplan").querySelectorAll("tbody tr")].map(
      (row) => {
        const cells = [...row.querySelectorAll("td")].map(
          (cell) => cell.textContent?.trim() ?? "",
        );
        return {
          departure: cells[0] ?? "",
          train: (cells[1] ?? "").replace(/\s*[①②③]/, ""),
          note: /[①②③]/.exec(cells[1] ?? "")?.[0] ?? "",
          arrival: cells[3] ?? "",
          platform: cells[4] ?? "",
        };
      },
    );
    const notOnSaturday = ["①", "②"];
    // The trains the solution names as wrong are the ones that look possible.
    expect(
      trains
        .filter(({ note }) => notOnSaturday.includes(note))
        .filter(({ departure }) => minutes(departure) >= 17 * 60)
        .map(({ train, departure }) => `${train} ${departure}`),
    ).toEqual(["RE 7 17:12", "RB 41 17:21", "RE 7 17:42"]);
    expect(solution("fahrplan")).toContain(
      "der RE 7 um 17:12 und 17:42 Uhr und die RB 41 um 17:21 Uhr",
    );
    const [best, next] = trains
      .filter(({ note }) => !notOnSaturday.includes(note))
      .filter(({ departure }) => minutes(departure) >= 17 * 60)
      .sort((a, b) => minutes(a.arrival) - minutes(b.arrival));
    expect(best).toMatchObject({
      train: "RE 7",
      departure: "17:26",
      arrival: "17:56",
    });
    // The slower S 3 leaves earlier and arrives two minutes later.
    expect(next).toMatchObject({ train: "S 3", departure: "17:02" });
    expect(minutes(next?.arrival ?? "") - minutes("17:56")).toBe(2);
    expect(best?.platform).not.toBe(next?.platform);
    expect(solution("fahrplan")).toContain("RE 7 um 17:26 Uhr");
  });

  it("recipe: every amount times seven quarters", () => {
    const scaled = texts("rezept", "li")
      .map((line) => /^(\d+) (?:(g|ml) )?(.+)$/.exec(line))
      .map((match) => ({
        amount: (Number(match?.[1]) / 4) * 7,
        unit: match?.[2] ? `${match[2]} ` : "",
        name: match?.[3] ?? "",
      }))
      .filter(({ name }) => name !== "Prise Salz");
    expect(scaled).toHaveLength(7);
    for (const { amount, unit, name } of scaled) {
      expect(solution("rezept")).toContain(
        `${amount.toLocaleString("de-DE")} ${unit}${name}`,
      );
    }
    expect(paper("rezept").textContent).toContain("Teig 20 Minuten");
    expect(paper("rezept").textContent).toContain("Jede Seite 4 Minuten");
    expect(paper("rezept").textContent).toContain("1 Prise Salz");
    expect(solution("rezept")).toContain(
      "20 Minuten stehen lassen und 4 Minuten je Seite",
    );
  });

  it("messages: the scams are the ones that ask for money or credentials", () => {
    const scams = texts("nachrichten", "article")
      .map((message, index) => ({ message, number: index + 1 }))
      .filter(({ message }) => /€|Zugangsdaten/.test(message))
      .map(({ number }) => number);
    expect(scams).toEqual([1, 3, 5]);
    expect(solution("nachrichten")).toContain("1, 3 und 5 sind Betrugsversuche");
    // Every address in the picture is one that can never exist.
    for (const url of texts("nachrichten", ".url")) {
      expect(url).toMatch(/^[a-z-]+\.example\//);
    }
  });
});
