import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterEach,
  vi,
} from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";

function installLocalStoragePolyfill(): void {
  const store = new Map<string, string>();
  const polyfill: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    value: polyfill,
    writable: true,
    configurable: true,
  });
}

import { __resetCacheForTests, isCheckpointDone } from "@/features/courses/progress/lib";

import { PromptOrreryWidget } from "./prompt-orrery";
import { PromptTransformWidget } from "./prompt-transform";
import {
  SemanticSpaceWidget,
  type Cluster as SemanticSpaceCluster,
  type Point as SemanticSpacePoint,
  type QuadrantLabel as SemanticSpaceQuadrantLabel,
  type SemanticSpaceCopy,
} from "./semantic-space";

// Synthetic English override fixture: the widget keeps its German default
// copy, so a host lesson in English passes seed, keyword lists and chrome.
const EN_SEMANTIC_SPACE_SEED: readonly SemanticSpacePoint[] = [
  { w: "database", x: 0.08, y: 0.18, cluster: "technik" },
  { w: "kubernetes", x: 0.22, y: 0.14, cluster: "technik" },
  { w: "roadmap", x: 0.7, y: 0.14, cluster: "vertrieb" },
  { w: "stakeholder", x: 0.68, y: 0.38, cluster: "vertrieb" },
  { w: "espresso", x: 0.4, y: 0.74, cluster: "werkstatt" },
  { w: "latte", x: 0.56, y: 0.78, cluster: "werkstatt" },
  { w: "violin", x: 0.1, y: 0.78, cluster: "verwaltung" },
  { w: "sonata", x: 0.22, y: 0.9, cluster: "verwaltung" },
];
const EN_SEMANTIC_SPACE_KEYWORDS: Record<
  Exclude<SemanticSpaceCluster, "user">,
  readonly string[]
> = {
  technik: ["database", "kubernetes", "algorithm", "sprint", "deploy"],
  vertrieb: ["roadmap", "stakeholder", "backlog", "milestone"],
  werkstatt: ["espresso", "latte", "cappuccino", "beans"],
  verwaltung: ["violin", "sonata", "cello", "piano"],
};
const EN_SEMANTIC_SPACE_QUADRANT_LABELS: readonly SemanticSpaceQuadrantLabel[] =
  [
    { label: "tech", x: 16, y: 4 },
    { label: "product", x: 82, y: 4 },
    { label: "music", x: 16, y: 68 },
    { label: "coffee", x: 58, y: 68 },
  ];
const EN_SEMANTIC_SPACE_CLUSTER_LABELS: Record<
  Exclude<SemanticSpaceCluster, "user">,
  string
> = {
  technik: "tech",
  vertrieb: "product",
  werkstatt: "coffee",
  verwaltung: "music",
};
const EN_SEMANTIC_SPACE_COPY: SemanticSpaceCopy = {
  kindLabel: "Local illustration",
  canvasAriaLabel: "Semantic space with placed words",
  placeholder: "Try: sprint, cappuccino, algorithm, cello",
  inputAriaLabel: "New word",
  placingLabel: "Placing",
  placeLabel: "Place in space →",
  landedNearText: "landed near",
  emptyStatusText: "Enter a word to run the local topic-matching rule.",
  nearPlacedTemplate: "the local keyword list maps it to the {cluster} group.",
  heuristicTemplate:
    "no keyword matched, so the local fallback selected this group.",
};

/**
 * Practice Room widget tests. Each widget gets:
 *  - a static-mode happy path (live API absent → fallback works, lesson lands)
 *  - the checkpoint accrual that does NOT depend on the API
 *  - the honest "Live-Modus nicht verfügbar" note when a live call fails
 *  - keyboard reachability of the core controls
 *
 * fetch is mocked per-test: rejecting / non-ok responses model "flag off".
 */

beforeAll(() => {
  installLocalStoragePolyfill();
});

beforeEach(() => {
  window.localStorage.clear();
  __resetCacheForTests();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function mockFetchUnavailable(): void {
  // 503 (flag off) — usePracticeApi treats any non-ok as "unavailable".
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response(JSON.stringify({ error: "off" }), { status: 503 }),
    ),
  );
}

function mockFetchComplete(text: string): void {
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response(JSON.stringify({ mode: "complete", text }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
    ),
  );
}

describe("PromptOrreryWidget", () => {
  it("shows a live STATIC quality score from the default-active parts", () => {
    render(<PromptOrreryWidget lessonId="L" cpId="orrery" />);
    // role(18)+context(22)+task(28) default-on = 68.
    expect(screen.getByText("68")).toBeInTheDocument();
  });

  it("awards the checkpoint offline once quality reaches >=80", () => {
    render(<PromptOrreryWidget lessonId="L" cpId="orrery" />);
    // Toggle Constraints on (+16 → 84, production-ready).
    fireEvent.click(screen.getByText("Constraints"));
    expect(isCheckpointDone("L", "orrery")).toBe(true);
  });

  it("shows the 'Live-Modus nicht verfügbar' note after a failed live run", async () => {
    mockFetchUnavailable();
    render(<PromptOrreryWidget lessonId="L" cpId="orrery" />);
    fireEvent.click(
      screen.getByRole("button", { name: /Prompt live ausführen/i }),
    );
    await waitFor(() =>
      expect(
        screen.getByText(/Live-Modus nicht verfügbar/i),
      ).toBeInTheDocument(),
    );
  });

  it("renders the assembled prompt in a details element", () => {
    render(<PromptOrreryWidget lessonId="L" cpId="orrery" />);
    expect(screen.getByText(/Zusammengesetzter Prompt/i)).toBeInTheDocument();
  });
});

describe("PromptTransformWidget", () => {
  it("renders three stages and shows the first stage prompt", () => {
    render(<PromptTransformWidget lessonId="L" cpId="pt" />);
    expect(
      screen.getByRole("group", { name: /Prompt-Stufe wählen/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /1 · vage/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.getByRole("button", { name: /3 · strukturiert/i }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("awards the checkpoint offline once all three stages are viewed", () => {
    render(<PromptTransformWidget lessonId="L" cpId="pt" />);
    fireEvent.click(screen.getByRole("button", { name: /2 · konkret/i }));
    fireEvent.click(screen.getByRole("button", { name: /3 · strukturiert/i }));
    expect(isCheckpointDone("L", "pt")).toBe(true);
  });

  it("shows live output when the API succeeds", async () => {
    mockFetchComplete("Betreff: Neues Tool");
    render(<PromptTransformWidget lessonId="L" cpId="pt" />);
    fireEvent.click(
      screen.getByRole("button", { name: /Stufe 1 live ausführen/i }),
    );
    await waitFor(() =>
      expect(screen.getByText(/Betreff: Neues Tool/)).toBeInTheDocument(),
    );
  });
});

describe("SemanticSpaceWidget", () => {
  it("renders the seeded German word clusters", () => {
    render(<SemanticSpaceWidget lessonId="L" cpId="sem" />);
    expect(screen.getByText("Kunde")).toBeInTheDocument();
    expect(screen.getByText("Fräse")).toBeInTheDocument();
  });

  it("places a word via the offline heuristic + awards the checkpoint", async () => {
    mockFetchUnavailable();
    render(<SemanticSpaceWidget lessonId="L" cpId="sem" />);
    const input = screen.getByLabelText("Neues Wort");
    fireEvent.change(input, { target: { value: "Rechnungseingang" } });
    fireEvent.click(screen.getByRole("button", { name: /Einordnen/i }));
    await waitFor(() => expect(isCheckpointDone("L", "sem")).toBe(true));
    // The placed user word appears both as a pill and in the status line.
    expect(screen.getAllByText("Rechnungseingang").length).toBeGreaterThan(0);
  });

  it("places a word via Enter key", async () => {
    mockFetchUnavailable();
    render(<SemanticSpaceWidget lessonId="L" cpId="sem" />);
    const input = screen.getByLabelText("Neues Wort");
    fireEvent.change(input, { target: { value: "Bohrmaschine" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() =>
      expect(screen.getAllByText("Bohrmaschine").length).toBeGreaterThan(0),
    );
  });
});

describe("SemanticSpaceWidget — English override props", () => {
  it("renders the overridden English seed words, not the German defaults", () => {
    render(
      <SemanticSpaceWidget
        lessonId="L"
        cpId="sem"
        seed={EN_SEMANTIC_SPACE_SEED}
        clusterKeywords={EN_SEMANTIC_SPACE_KEYWORDS}
        clusterLabels={EN_SEMANTIC_SPACE_CLUSTER_LABELS}
        quadrantLabels={EN_SEMANTIC_SPACE_QUADRANT_LABELS}
        copy={EN_SEMANTIC_SPACE_COPY}
      />,
    );
    expect(screen.getByText("kubernetes")).toBeInTheDocument();
    expect(screen.getByText("espresso")).toBeInTheDocument();
    expect(screen.queryByText("Kunde")).not.toBeInTheDocument();
    expect(screen.getByLabelText("New word")).toBeInTheDocument();
  });

  it("the offline heuristic matches an English word to the right group (functional, not just cosmetic)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(
      <SemanticSpaceWidget
        lessonId="L"
        cpId="sem"
        seed={EN_SEMANTIC_SPACE_SEED}
        clusterKeywords={EN_SEMANTIC_SPACE_KEYWORDS}
        clusterLabels={EN_SEMANTIC_SPACE_CLUSTER_LABELS}
        quadrantLabels={EN_SEMANTIC_SPACE_QUADRANT_LABELS}
        copy={EN_SEMANTIC_SPACE_COPY}
      />,
    );
    const input = screen.getByLabelText("New word");
    // "sprint" only appears in the English "technik" keyword list, not in
    // the component's own default German lists — proves the MATCHING logic
    // itself uses the override, not just the seed display labels.
    fireEvent.change(input, { target: { value: "sprint" } });
    fireEvent.click(screen.getByRole("button", { name: /Place in space/i }));
    await waitFor(() => expect(isCheckpointDone("L", "sem")).toBe(true));
    const placementStatus = screen
      .getAllByRole("status")
      .find((status) =>
        status.textContent?.includes("maps it to the tech group"),
      );
    expect(placementStatus).toBeInTheDocument();
    expect(screen.queryByText(/technik/)).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
