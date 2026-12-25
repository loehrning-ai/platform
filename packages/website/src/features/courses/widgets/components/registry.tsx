"use client";

import { lazy, Suspense, type ComponentType } from "react";
import type { Widget, WidgetKind } from "@/features/courses/widgets/lib/types";
import { isWidgetKind, isWidgetPlacement } from "@/features/courses/widgets/lib/types";
import type { Locale } from "@/lib/i18n/locale";
import { DemoLocaleProvider } from "@/features/courses/components/demo-locale";
import { MotionProvider } from "@/components/motion-provider";

/**
 * Widget registry — maps a WidgetKind to a lazy-loaded component.
 *
 * Lazy-loading per kind keeps per-lesson bundle size small: a lesson that
 * uses only two widgets ships only those two components.
 *
 * Unknown kind:
 *   - Development: renders a bright debug card to surface authoring typos.
 *   - Production:  renders null + console.error (never crashes the reader).
 *
 * Invalid placement:
 *   - Runtime-validated at the call site (see resolveWidgetsForSlot);
 *     invalid placement falls back to 'end' with a console.warn.
 *
 */

type WidgetComponent = ComponentType<Record<string, unknown>>;

/**
 * Each entry uses React.lazy to defer the module import until the widget is
 * actually rendered. WidgetKind is exhaustive, so every declared kind must
 * have a real registered component.
 */
const REGISTRY: Record<
  WidgetKind,
  () => Promise<{ default: WidgetComponent }>
> = {
  // ─── Demos (AI-native demo gallery implementation) ───
  "demo-chat-rag": () => import("@/features/courses/ai-native/components/demos/chat-demo"),
  "demo-compliance": () =>
    import("@/features/courses/ai-native/components/demos/compliance-demo"),
  "demo-roi": () => import("@/features/courses/ai-native/components/demos/roi-demo"),
  "demo-doc": () => import("@/features/courses/ai-native/components/demos/doc-demo"),
  "demo-agent": () => import("@/features/courses/ai-native/components/demos/agent-demo"),
  "demo-finetune": () => import("@/features/courses/ai-native/components/demos/finetune-demo"),
  "demo-workflow": () => import("@/features/courses/ai-native/components/demos/workflow-demo"),
  "demo-maturity": () => import("@/features/courses/ai-native/components/demos/maturity-demo"),
  "demo-observ": () => import("@/features/courses/ai-native/components/demos/observ-demo"),
  "demo-excel": () => import("@/features/courses/ai-native/components/demos/excel-demo"),
  "demo-word": () => import("@/features/courses/ai-native/components/demos/word-demo"),
  "demo-logistics": () => import("@/features/courses/ai-native/components/demos/logistics-demo"),

  // ─── Exercises (AI-native lesson system) ───
  "exercise-fix-prompt": () =>
    import("@/features/courses/ai-native/components/exercises/fix-prompt").then((m) => ({
      default: m.FixPromptExercise as unknown as WidgetComponent,
    })),
  "exercise-pii-spotter": () =>
    import("@/features/courses/ai-native/components/exercises/pii-spotter").then((m) => ({
      default: m.PiiSpotterExercise as unknown as WidgetComponent,
    })),
  "exercise-context-budget": () =>
    import("@/features/courses/ai-native/components/exercises/context-budget").then((m) => ({
      default: m.ContextBudgetExercise as unknown as WidgetComponent,
    })),
  "exercise-prompt-diff": () =>
    import("@/features/courses/ai-native/components/exercises/prompt-diff").then((m) => ({
      default: m.PromptDiffExercise as unknown as WidgetComponent,
    })),
  "exercise-workflow-builder": () =>
    import("@/features/courses/ai-native/components/exercises/workflow-builder").then((m) => ({
      default: m.WorkflowBuilderExercise as unknown as WidgetComponent,
    })),
  "exercise-role-scenario": () =>
    import("@/features/courses/ai-native/components/exercises/role-scenario").then((m) => ({
      default: m.RoleScenarioExercise as unknown as WidgetComponent,
    })),
  "exercise-rctfc-checklist": () =>
    import("@/features/courses/ai-native/components/exercises/rctfc-checklist").then((m) => ({
      default: m.RctfcChecklistExercise as unknown as WidgetComponent,
    })),
  "exercise-free-response": () =>
    import("@/features/courses/ai-native/components/exercises/free-response").then((m) => ({
      default: m.FreeResponseExercise as unknown as WidgetComponent,
    })),

  // ─── Tier-A drop-ins (shared course architecture) ───
  quiz: () =>
    import("@/features/courses/widgets/components/tier-a/quiz").then((m) => ({
      default: m.QuizWidget as unknown as WidgetComponent,
    })),
  flashcards: () =>
    import("@/features/courses/widgets/components/tier-a/flashcards").then((m) => ({
      default: m.FlashcardsWidget as unknown as WidgetComponent,
    })),
  compare: () =>
    import("@/features/courses/widgets/components/tier-a/compare").then((m) => ({
      default: m.CompareWidget as unknown as WidgetComponent,
    })),
  "task-spec": () =>
    import("@/features/courses/widgets/components/tier-a/task-spec").then((m) => ({
      default: m.TaskSpecWidget as unknown as WidgetComponent,
    })),
  "self-rate": () =>
    import("@/features/courses/widgets/components/tier-a/self-rate").then((m) => ({
      default: m.SelfRateWidget as unknown as WidgetComponent,
    })),
  plays: () =>
    import("@/features/courses/widgets/components/tier-a/plays").then((m) => ({
      default: m.PlaysWidget as unknown as WidgetComponent,
    })),

  // ─── Tier-A+ exercise widgets (shared course architecture) ───
  "failure-tagger": () =>
    import("@/features/courses/widgets/components/tier-a/failure-tagger").then((m) => ({
      default: m.FailureTaggerWidget as unknown as WidgetComponent,
    })),
  "redaction-drill": () =>
    import("@/features/courses/widgets/components/tier-a/redaction-drill").then((m) => ({
      default: m.RedactionDrillWidget as unknown as WidgetComponent,
    })),
  "drag-reorder": () =>
    import("@/features/courses/widgets/components/tier-a/drag-reorder").then((m) => ({
      default: m.DragReorderWidget as unknown as WidgetComponent,
    })),

  // ─── Interactive diagram primitive + presets (shared course architecture) ───
  "interactive-diagram": () =>
    import("@/features/courses/widgets/components/interactive-diagram").then((m) => ({
      default: m.InteractiveDiagram as unknown as WidgetComponent,
    })),
  "risk-pyramid": () =>
    import("@/features/courses/widgets/components/diagram-presets").then((m) => ({
      default: m.RiskPyramidDiagram as unknown as WidgetComponent,
    })),
  "obligation-layers": () =>
    import("@/features/courses/widgets/components/diagram-presets").then((m) => ({
      default: m.ObligationLayersDiagram as unknown as WidgetComponent,
    })),

  // ─── AI-Native Operator Course, three genuinely new Tier-A kinds ───
  "reflect-box": () =>
    import("@/features/courses/widgets/components/tier-a/reflect-box").then((m) => ({
      default: m.ReflectBoxWidget as unknown as WidgetComponent,
    })),
  "matrix-grid": () =>
    import("@/features/courses/widgets/components/tier-a/matrix-grid").then((m) => ({
      default: m.MatrixGridWidget as unknown as WidgetComponent,
    })),
  "slot-fill": () =>
    import("@/features/courses/widgets/components/tier-a/slot-fill").then((m) => ({
      default: m.SlotFillWidget as unknown as WidgetComponent,
    })),

  // ─── Practice Room — live Claude widgets (shared course architecture) ───
  "prompt-orrery": () =>
    import("@/features/courses/widgets/components/practice/prompt-orrery").then((m) => ({
      default: m.PromptOrreryWidget as unknown as WidgetComponent,
    })),
  "prompt-transform": () =>
    import("@/features/courses/widgets/components/practice/prompt-transform").then((m) => ({
      default: m.PromptTransformWidget as unknown as WidgetComponent,
    })),
  "semantic-space": () =>
    import("@/features/courses/widgets/components/practice/semantic-space").then((m) => ({
      default: m.SemanticSpaceWidget as unknown as WidgetComponent,
    })),

  // ─── Lesson-engine lab widgets (docs/lesson-engine.md) ───
  "bucket-sort": () =>
    import("@/features/courses/widgets/components/lab/bucket-sort").then((m) => ({
      default: m.BucketSortWidget as unknown as WidgetComponent,
    })),
  "claim-checker": () =>
    import("@/features/courses/widgets/components/lab/claim-checker").then((m) => ({
      default: m.ClaimCheckerWidget as unknown as WidgetComponent,
    })),
  calculator: () =>
    import("@/features/courses/widgets/components/lab/calculator").then((m) => ({
      default: m.CalculatorWidget as unknown as WidgetComponent,
    })),
  "threshold-lab": () =>
    import("@/features/courses/widgets/components/lab/threshold-lab").then((m) => ({
      default: m.ThresholdLabWidget as unknown as WidgetComponent,
    })),
  "decision-wizard": () =>
    import("@/features/courses/widgets/components/lab/decision-wizard").then((m) => ({
      default: m.DecisionWizardWidget as unknown as WidgetComponent,
    })),
  "live-prompt-ab": () =>
    import("@/features/courses/widgets/components/lab/live-prompt-ab").then((m) => ({
      default: m.LivePromptAbWidget as unknown as WidgetComponent,
    })),
  "doc-builder": () =>
    import("@/features/courses/widgets/components/lab/doc-builder").then((m) => ({
      default: m.DocBuilderWidget as unknown as WidgetComponent,
    })),
  "pii-redactor": () =>
    import("@/features/courses/widgets/components/lab/pii-redactor").then((m) => ({
      default: m.PiiRedactorWidget as unknown as WidgetComponent,
    })),
  "timeline-check": () =>
    import("@/features/courses/widgets/components/lab/timeline-check").then((m) => ({
      default: m.TimelineCheckWidget as unknown as WidgetComponent,
    })),
  "sequence-order": () =>
    import("@/features/courses/widgets/components/lab/sequence-order").then((m) => ({
      default: m.SequenceOrderWidget as unknown as WidgetComponent,
    })),
  "triage-matrix": () =>
    import("@/features/courses/widgets/components/lab/triage-matrix").then((m) => ({
      default: m.TriageMatrixWidget as unknown as WidgetComponent,
    })),
  "scenario-run": () =>
    import("@/features/courses/widgets/components/lab/scenario-run").then((m) => ({
      default: m.ScenarioRunWidget as unknown as WidgetComponent,
    })),
} as const satisfies Record<
  WidgetKind,
  () => Promise<{ default: WidgetComponent }>
>;

const lazyCache = new Map<string, ComponentType<Record<string, unknown>>>();

function getLazyComponent(
  kind: WidgetKind,
  locale: Locale,
): ComponentType<Record<string, unknown>> {
  const cacheKey = `${locale}:${kind}`;
  const cached = lazyCache.get(cacheKey);
  if (cached) return cached;
  const Component = lazy(REGISTRY[kind]);
  lazyCache.set(cacheKey, Component);
  return Component;
}

/**
 * Render a widget. Safe against unknown kinds.
 */
export function RenderWidget({
  kind,
  props = {},
  locale = "de",
}: {
  readonly kind: string;
  readonly props?: Readonly<Record<string, unknown>>;
  readonly locale?: Locale;
}) {
  if (!isWidgetKind(kind)) {
    console.error(`[ai-native] Unknown widget kind: ${kind}`);
    if (process.env.NODE_ENV === "development") {
      return (
        <div className="border-2 border-destructive bg-destructive/10 p-4 font-mono text-[12px] text-destructive">
          <p className="font-bold uppercase tracking-[0.14em]">
            Unknown widget kind
          </p>
          <p className="mt-1 break-all">{kind}</p>
          <p className="mt-1 text-xs">
            Add it to REGISTRY in <code>widgets/registry.tsx</code>.
          </p>
        </div>
      );
    }
    return null;
  }
  const Component = getLazyComponent(kind, locale);
  return (
    <Suspense fallback={<WidgetSkeleton locale={locale} />}>
      <DemoLocaleProvider locale={locale}>
        <MotionProvider>
          <Component {...props} locale={locale} />
        </MotionProvider>
      </DemoLocaleProvider>
    </Suspense>
  );
}

/**
 * Given the full widgets list on a lesson, return those matching a given
 * placement slot. Invalid placements fall back to 'end' with a warning.
 */
export function resolveWidgetsForSlot(
  widgets: readonly Widget[] | undefined,
  slot: Widget["placement"],
): readonly Widget[] {
  if (!widgets) return [];
  return widgets.filter((w) => {
    if (!isWidgetPlacement(w.placement)) {
      console.warn(
        `[ai-native] Invalid widget placement "${w.placement}", falling back to 'end'.`,
      );
      return slot === "end";
    }
    return w.placement === slot;
  });
}

/** Light skeleton while the lazy component loads. */
function WidgetSkeleton({ locale }: { readonly locale: Locale }) {
  return (
    <div
      aria-label={locale === "en" ? "Widget is loading" : "Widget wird geladen"}
      className="h-[120px] w-full animate-pulse border border-border bg-card/40"
    />
  );
}
