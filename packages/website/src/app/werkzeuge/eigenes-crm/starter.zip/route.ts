export const runtime = "nodejs";

import { STARTER_ZIP_NAME, starterFiles } from "@/features/tools/crm/starter/starter-files";
import { zipStore } from "@/lib/zip/store";

/**
 * GET /werkzeuge/eigenes-crm/starter.zip
 *
 * The CRM people download at the end of the page and run themselves. Built
 * once with the site; both languages link here because the app speaks both.
 */
export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  const bytes = zipStore(await starterFiles());
  return new Response(bytes.slice().buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${STARTER_ZIP_NAME}"`,
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
