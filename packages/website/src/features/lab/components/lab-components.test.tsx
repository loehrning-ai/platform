import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseRound } from "../lib/round-format";
import { getLabTask } from "../lib/tasks";
import { CopyPrompt } from "./copy-prompt";
import { RoundResults } from "./round-results";
import { SolutionCheck } from "./solution-check";

describe("<SolutionCheck />", () => {
  it("counts ticks and calls a task solved only when every point is right", () => {
    const checks = getLabTask("fahrplan")?.checks ?? [];
    render(<SolutionCheck checks={checks} />);
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(3);
    screen.getByText("Noch nichts abgehakt, 3 Punkte sind möglich.");

    fireEvent.click(boxes[0] as HTMLElement);
    screen.getByText(/^1 von 3 Punkten stimmen/);
    fireEvent.click(boxes[1] as HTMLElement);
    fireEvent.click(boxes[2] as HTMLElement);
    screen.getByText("Alles richtig. Deine KI hat die Aufgabe gelöst.");

    fireEvent.click(boxes[1] as HTMLElement);
    screen.getByText(/^2 von 3 Punkten stimmen/);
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
  const round = parseRound(
    {
      testedFrom: "2027-01-12",
      testedTo: "2027-01-14",
      rules: "1.0",
      summary: "Eine App hat die Fußnote übersehen.",
      runs: [
        { ...base, app: "App A", run: 1, verdict: "richtig" },
        {
          ...base,
          app: "App A",
          run: 2,
          verdict: "falsch",
          reason: "Der Zug fährt samstags nicht.",
        },
        {
          ...base,
          app: "App B",
          run: 1,
          verdict: "nicht möglich",
          reason: "Kein Bild erlaubt.",
        },
      ],
    },
    "test",
  );

  it("shows counts, reasons and answers, and never a percentage", () => {
    const { container } = render(<RoundResults round={round} />);
    screen.getByText("1 von 2 richtig");
    screen.getByText("Kein Durchlauf war möglich");
    screen.getByText("Der Zug fährt samstags nicht.");
    expect(screen.getAllByText(base.answer)).toHaveLength(3);
    expect(container.textContent).toContain(
      "12. Januar 2027 bis 14. Januar 2027",
    );
    expect(container.textContent).not.toMatch(/%|Prozent|Sieger|Platz/);
  });
});
