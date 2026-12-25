import type { ClaudeSceneData } from "@/features/workshops/demos/lib/claude-runs";

/**
 * The demo of workshop 05 draws no Claude window, so it uses no recording: every AI-looking result
 * in the demo is computed from the kit files. The deck, not the demo, carries the recordings of this
 * workshop (the takes named in workshops/audit-vorbereitung-mit-ki/deck-src/takes.json); the recorder writes them into
 * this folder, and workshops/audit-vorbereitung-mit-ki/__tests__/takes.test.mjs guards them. The shared collector
 * (src/features/workshops/demos/lib/claude-scenes.ts) still imports this entry, so it stays and says "none".
 */
export const SCENE: ClaudeSceneData | null = null;
