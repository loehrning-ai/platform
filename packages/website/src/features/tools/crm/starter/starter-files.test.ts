// @vitest-environment node
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { GET } from "@/app/werkzeuge/eigenes-crm/starter.zip/route";
import { QUERIES } from "../queries";
import { QUESTION_QUERY } from "../report/questions";
import { ONLY_ON_THE_PAGE, PAGE_QUERIES, QUESTION_FILES, STARTER_FOLDER, starterFiles } from "./starter-files";

const decoder = new TextDecoder();

describe("the starter app", () => {
  const files = new Map<string, string>();
  const text = (name: string) => files.get(name) ?? "";
  let folder = "";

  beforeAll(async () => {
    folder = await mkdtemp(path.join(tmpdir(), "starter-"));
    for (const { path: name, data } of await starterFiles()) {
      expect(name.startsWith(`${STARTER_FOLDER}/`)).toBe(true);
      files.set(name.slice(STARTER_FOLDER.length + 1), typeof data === "string" ? data : decoder.decode(data));
      await mkdir(path.dirname(path.join(folder, name)), { recursive: true });
      await writeFile(path.join(folder, name), data);
    }
  });
  afterAll(() => rm(folder, { recursive: true, force: true }));

  it("comes as one zip below 400 KB", async () => {
    const response = await GET();
    const zip = new Uint8Array(await response.arrayBuffer());
    expect(response.headers.get("content-type")).toBe("application/zip");
    expect(decoder.decode(zip.slice(0, 2))).toBe("PK");
    expect(zip.length).toBeLessThan(400 * 1024);
  });

  it("holds everything the readme names, in ASCII file names", () => {
    const agentNotes = ["CLAUDE", "md"].join(".");
    for (const name of [
      "LIES-MICH.html", "Start-Windows.cmd", "LICENSE", "app.mjs", "mcp.mjs", "morgen.mjs", "test.mjs",
      agentNotes, ".mcp.json", ".env.beispiel", ".gitignore", ".claude/settings.json",
      "beispieldaten/kunden.csv", "oberflaeche/figtree-OFL.txt", "wuensche/12-fuer-alle-kollegen.md",
    ]) {
      expect(text(name).length, name).toBeGreaterThan(0);
    }
    for (const name of files.keys()) expect(name).toMatch(/^[\w./-]+$/);
    expect(text("LICENSE")).toMatch(/MIT/);
    expect(text("Start-Windows.cmd")).not.toMatch(/[^\r]\n/);
  });

  it("carries every query of the page, letter for letter", () => {
    const places = new Map<string, string>(Object.entries(PAGE_QUERIES).map(([id, name]) => [id, `seiten/${name}.sql`]));
    for (const [id, name] of Object.entries(QUESTION_FILES)) {
      const query = QUESTION_QUERY[id as keyof typeof QUESTION_FILES];
      if (!ONLY_ON_THE_PAGE.includes(query)) places.set(query, `fragen/${name}.sql`);
    }
    // A new query on the page needs a place in the app, see PAGE_QUERIES and QUESTION_FILES.
    expect([...places.keys()].sort()).toEqual(
      Object.keys(QUERIES).filter((id) => !(ONLY_ON_THE_PAGE as readonly string[]).includes(id)).sort(),
    );
    for (const [id, file] of places) {
      expect(text(file).endsWith(`${QUERIES[id as keyof typeof QUERIES].sql}\n`), file).toBe(true);
    }
  });

  it("has no packages and asks nothing of other servers", () => {
    for (const [name, content] of files) {
      if (!/\.(mjs|js|css)$/.test(name)) continue;
      for (const [, plain, dynamic] of content.matchAll(/^import .*?['"]([^'"]+)['"];$|\bimport\(['"]([^'"]+)['"]\)/gm)) {
        expect(plain ?? dynamic, name).toMatch(/^(node:|\.\.?\/)/);
      }
      expect(content, name).not.toMatch(/(?:src|url|@import)[=(\s]+['"]?https?:/);
    }
    const fetching = [...files].filter(([name, content]) => name.endsWith(".mjs") && /\bfetch\(/.test(content));
    expect(fetching.map(([name]) => name)).toEqual(["morgen.mjs"]);
  });

  it("passes its own check after unpacking", async () => {
    const { stdout } = await promisify(execFile)(process.execPath, ["test.mjs"], {
      cwd: path.join(folder, STARTER_FOLDER),
      timeout: 25_000,
    });
    expect(stdout).toContain("Alles in Ordnung");
  }, 30_000);
});
