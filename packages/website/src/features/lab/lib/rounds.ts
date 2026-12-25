import "server-only";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseRound, type LabRound } from "./round-format";

const ROUNDS_ROOT = join(process.cwd(), "content", "lab");

/**
 * Every published round of one task, newest first. A round is one file,
 * content/lab/<task>/<YYYY-MM>.json. The format is described in
 * content/lab/README.md, and a file that breaks it fails the build.
 */
export function getRounds(
  slug: string,
  root: string = ROUNDS_ROOT,
): readonly LabRound[] {
  const folder = join(root, slug);
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((name) => /^\d{4}-\d{2}\.json$/.test(name))
    .sort()
    .reverse()
    .map((name) =>
      parseRound(
        JSON.parse(readFileSync(join(folder, name), "utf8")),
        `${slug}/${name}`,
      ),
    );
}
