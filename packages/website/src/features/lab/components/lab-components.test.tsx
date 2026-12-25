import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseRound } from "../lib/round-format";
import { getSolution } from "../lib/solutions";
import { LAB_TASKS } from "../lib/tasks";
import { keepUnits } from "../lib/units";
import { CopyPrompt } from "./copy-prompt";
import { OverviewPage } from "./overview-page";
import { RoundResults } from "./round-results";
import { SolutionCheck } from "./solution-check";
import { TaskPage } from "./task-page";

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  ),
}));

/** Every sentence of a solution: the answer, its points and their reasons. */
function solutionTexts(slug: string): string[] {
  const { answer, checks } = getSolution(slug);
  return [
    answer,
    ...checks.flatMap(({ label, why }) => (why ? [label, why] : [label])),
  ];
}

/** What a program reads that takes the tags out of the server's HTML. */
function serverText(page: React.ReactElement): string {
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(page);
  const attributes = [...root.querySelectorAll("*")].flatMap((element) =>
    [...element.attributes].map(({ value }) => decodeURIComponent(value)),
  );
  return [root.textContent, ...attributes].join("\n");
}

describe("<TaskPage />", () => {
  it.each(LAB_TASKS)("$slug: the solution is not in the HTML", (task) => {
    const text = serverText(<TaskPage task={task} rounds={[]} locale="de" />);
    expect(text).toContain(task.prompt);
    expect(text).toContain("Lösung zeigen");
    for (const secret of solutionTexts(task.slug)) {
      expect(text).not.toContain(secret);
    }
  });

  it.each(LAB_TASKS)("$slug: a click shows the whole solution", async (task) => {
    render(<TaskPage task={task} rounds={[]} locale="de" />);
    fireEvent.click(screen.getByText("Lösung zeigen"));
    await screen.findByText(getSolution(task.slug).answer);
    for (const text of solutionTexts(task.slug)) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(screen.getAllByRole("checkbox")).toHaveLength(
      getSolution(task.slug).checks.length,
    );
    const mail = screen.getByRole("link", { name: "Schick mir ihre Antwort" });
    expect(decodeURIComponent(mail.getAttribute("href") ?? "")).toContain(
      task.question.de,
    );
  });

  it("keeps the ticks when the solution is closed and opened again", async () => {
    const [task] = LAB_TASKS;
    if (!task) throw new Error("No tasks");
    const { container } = render(
      <TaskPage task={task} rounds={[]} locale="de" />,
    );
    const details = container.querySelector("details") as HTMLDetailsElement;
    const button = within(details).getByText("Lösung zeigen");
    fireEvent.click(button);
    fireEvent.click((await screen.findAllByRole("checkbox"))[0] as HTMLElement);
    fireEvent.click(button);
    await vi.waitFor(() => expect(details.open).toBe(false));
    fireEvent.click(button);
    await vi.waitFor(() => expect(details.open).toBe(true));
    expect(screen.getAllByRole("checkbox")[0]).toBeChecked();
  });

  it("says since when the price of the ID card is true, and where it stands", async () => {
    const task = LAB_TASKS.find(({ slug }) => slug === "nachschlagen");
    if (!task) throw new Error("No ID card task");
    render(<TaskPage task={task} rounds={[]} locale="de" />);
    expect(screen.queryByText(/^Stand:/)).toBeNull();
    fireEvent.click(screen.getByText("Lösung zeigen"));
    await screen.findByText(/^Stand: 25\. Dezember 2026\./);
    screen.getByRole("link", { name: /^Personalausweisgebührenverordnung, §\s1/ });
    screen.getByRole("link", { name: /^Personalausweisgesetz, §\s6/ });
  });

  it("explains itself when the browser runs no scripts", () => {
    const [task] = LAB_TASKS;
    if (!task) throw new Error("No tasks");
    const html = renderToStaticMarkup(
      <TaskPage task={task} rounds={[]} locale="de" />,
    );
    const note = /<details.*<noscript>(.*?)<\/noscript>.*<\/details>/.exec(html);
    expect(note?.[1]).toContain("JavaScript");
  });

  it("saves the picture under a name that does not lead back to this site", () => {
    for (const task of LAB_TASKS.filter(({ promptOnly }) => !promptOnly)) {
      const html = renderToStaticMarkup(
        <TaskPage task={task} rounds={[]} locale="de" />,
      );
      expect(html).toContain(`download="${task.slug}.png"`);
    }
  });
});

describe("<OverviewPage />", () => {
  it("links all eight tasks and gives no answer away", () => {
    const text = serverText(<OverviewPage rounds={{}} locale="de" />);
    for (const task of LAB_TASKS) {
      expect(text).toContain(`/tests/${task.slug}`);
      for (const secret of solutionTexts(task.slug)) {
        expect(text).not.toContain(secret);
      }
    }
  });
});

describe("keepUnits", () => {
  it("joins a number with its unit and leaves other spaces alone", () => {
    expect(keepUnits("22,80 Euro, 17:26 Uhr, 14 g Backpulver, 7 Eier")).toBe(
      "22,80\u00a0Euro, 17:26\u00a0Uhr, 14\u00a0g Backpulver, 7 Eier",
    );
    expect(keepUnits("Zeile 2 gilt")).toBe("Zeile 2 gilt");
  });
});

describe("<SolutionCheck />", () => {
  it("counts ticks and calls a task solved only when every point is right", () => {
    const checks = getSolution("fahrplan").checks;
    render(<SolutionCheck checks={checks} />);
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(4);
    screen.getByText("Noch nichts abgehakt, 4 Punkte sind möglich.");

    fireEvent.click(boxes[0] as HTMLElement);
    screen.getByText(/^1 von 4 Punkten stimmt/);
    for (const box of boxes.slice(1)) fireEvent.click(box);
    screen.getByText("Alles richtig. Deine KI hat die Aufgabe gelöst.");

    fireEvent.click(boxes[1] as HTMLElement);
    screen.getByText(/^3 von 4 Punkten stimmen/);
  });
});

describe("<CopyPrompt />", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("copies exactly the prompt, says so and returns to its label", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<CopyPrompt prompt="Rechne das um." />);

    fireEvent.click(screen.getByRole("button", { name: "Frage kopieren" }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(writeText).toHaveBeenCalledWith("Rechne das um.");
    expect(screen.getByRole("button")).toHaveTextContent("Kopiert");

    await act(() => vi.advanceTimersByTimeAsync(2500));
    expect(screen.getByRole("button")).toHaveTextContent("Frage kopieren");
  });
});

describe("<RoundResults />", () => {
  const base = {
    model: "nicht angezeigt",
    at: "2027-01-12T18:40",
    answer: "Nimm den RE 7 um 17:12 Uhr.",
  };
  const right = { ...base, verdict: "richtig" };
  const wrong = {
    ...base,
    verdict: "falsch",
    reason: "Der Zug fährt samstags nicht.",
  };
  const blocked = {
    ...base,
    verdict: "nicht möglich",
    reason: "Kein Bild erlaubt.",
  };
  const round = parseRound(
    {
      testedFrom: "2027-01-12",
      testedTo: "2027-01-14",
      rules: "1.0",
      summary: "Eine App hat die Fußnote übersehen.",
      runs: [
        { ...right, app: "App A", run: 1 },
        { ...wrong, app: "App A", run: 2 },
        { ...blocked, app: "App B", run: 1 },
        { ...right, app: "App C", run: 1 },
        { ...blocked, app: "App C", run: 2 },
        { ...blocked, app: "App C", run: 3 },
      ],
    },
    "test",
  );

  it("shows counts, reasons and answers, and never a percentage", () => {
    const { container } = render(<RoundResults round={round} />);
    screen.getByText("1 von 2 richtig");
    screen.getByText("Kein Versuch war möglich");
    screen.getByText("Der Zug fährt samstags nicht.");
    expect(screen.getAllByText(base.answer)).toHaveLength(6);
    expect(container.textContent).toContain(
      "12. Januar 2027 bis 14. Januar 2027",
    );
    expect(container.textContent).not.toMatch(/%|Prozent|Sieger|Platz/);
  });

  it("shows blocked runs beside the score", () => {
    render(<RoundResults round={round} />);
    screen.getByText("1 von 1 richtig, 2 nicht möglich");
  });

  it("says under every round that no provider paid for it", () => {
    render(
      <>
        <RoundResults round={round} />
        <RoundResults round={{ ...round, testedTo: "2027-01-15" }} />
      </>,
    );
    for (const section of screen.getAllByRole("region")) {
      expect(section.lastElementChild).toHaveTextContent(
        "Kein Anbieter der getesteten Apps hat für diese Runde bezahlt.",
      );
    }
    expect(screen.getAllByRole("region")).toHaveLength(2);
  });
});
