// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { DAY_PARTS, LAB_TASKS, getLabTask, nearestTask } from "./tasks";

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
  const task = getLabTask(slug);
  if (!task) throw new Error(`No task ${slug}`);
  return [
    task.answer,
    ...task.checks.flatMap((check) => [check.label, check.why ?? ""]),
  ].join("\n");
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

  it("finds the task closest to a time, also across midnight", () => {
    expect(nearestTask(7 * 60).slug).toBe("nachschlagen");
    expect(nearestTask(16 * 60 + 50).slug).toBe("fahrplan");
    expect(nearestTask(1).slug).toBe("nachrichten");
    expect(nearestTask(4 * 60).slug).toBe("nachschlagen");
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
        };
      },
    );
    const notOnSaturday = ["①", "②"];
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
    expect(paper("rezept").textContent).toContain("Jede Seite 4 Minuten");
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
