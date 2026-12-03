import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { closingQr, CLOSING_URLS } from "../workshop07/deck-src/closing.mjs";

const requireFromSite = createRequire(new URL("../../packages/website/package.json", import.meta.url));
const { create } = requireFromSite("qrcode");

test("the closing QR targets the matching production workshop and kit editions", () => {
  assert.deepEqual(CLOSING_URLS, {
    de: {
      site: "https://loehrning.ai/workshops/ursachen-mit-ki-finden",
      kit: "https://loehrning.ai/workshops/ursachen-mit-ki-finden/sivec-rca-kit-de.zip",
    },
    en: {
      site: "https://loehrning.ai/en/workshops/ursachen-mit-ki-finden",
      kit: "https://loehrning.ai/workshops/ursachen-mit-ki-finden/sivec-rca-kit.zip",
    },
  });
});

test("the closing SVG preserves all modules and a four-module white border", () => {
  for (const url of Object.values(CLOSING_URLS).flatMap(Object.values)) {
    const svg = closingQr(url);
    const { modules } = create(url, { errorCorrectionLevel: "Q" });
    const size = modules.size + 8;
    assert.match(svg, new RegExp(`viewBox="0 0 ${size} ${size}"`));
    assert.ok(svg.includes(`<rect width="${size}" height="${size}" fill="#fff"/>`));
    assert.match(svg, /stroke="#10252d" stroke-width="1"/);
    const drawn = new Uint8Array(size * size);
    const commands = svg.match(/<path d="([^"]+)"/)[1];
    let x = 0, y = 0;
    for (const row of commands.matchAll(/M(\d+) (\d+)\.5([^M]+)/g)) {
      x = Number(row[1]);
      y = Number(row[2]);
      for (const command of row[3].matchAll(/h(\d+)|m(\d+) 0/g)) {
        if (command[2]) {
          x += Number(command[2]);
          continue;
        }
        const end = x + Number(command[1]);
        assert.ok(y >= 4 && y < size - 4 && x >= 4 && end <= size - 4);
        while (x < end) drawn[y * size + x++] = 1;
      }
    }
    for (let row = 0; row < modules.size; row++) {
      const start = (row + 4) * size + 4;
      assert.deepEqual(drawn.slice(start, start + modules.size),
        Uint8Array.from({ length: modules.size }, (_, col) => Number(modules.get(row, col))));
    }
  }
});
