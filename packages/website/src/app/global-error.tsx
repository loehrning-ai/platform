"use client";

// Catches errors thrown in the ROOT layout itself (fonts, providers, JsonLd) —
// where the regular error.tsx (which only wraps `children`) cannot help. It must
// render its own <html>/<body> and use inline styles, since the app shell and
// Tailwind/font pipeline may be exactly what failed. Keep it minimal + branded.

import { useEffect, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import {
  reportClientBoundaryError,
  validatedNextDigest,
} from "@/lib/observability/client-boundary-error";
import { TIM_ENTITY } from "@/lib/seo/entity";

const LINK_STYLE: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "2.75rem",
  color: "#121212",
  fontWeight: 700,
  textDecoration: "underline",
  textUnderlineOffset: "5px",
};

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();
  const english = pathname === "/en" || pathname.startsWith("/en/");
  const copy = english
    ? {
        title: "The application could not be loaded.",
        body: "Please try again. If it still does not work, send me a short note.",
        errorId: "Error ID",
        retry: "Retry",
        home: "Back to home",
        report: "Report the error",
      }
    : {
        title: "Die Anwendung konnte nicht geladen werden.",
        body: "Versuch es noch einmal. Klappt es wieder nicht, schreib mir bitte kurz.",
        errorId: "Fehler-ID",
        retry: "Erneut laden",
        home: "Zur Startseite",
        report: "Fehler melden",
      };
  const digest = validatedNextDigest(error);
  // The ID goes into the subject, so the mail can be matched to the report.
  const subject = digest
    ? `?subject=${encodeURIComponent(`${copy.errorId}: ${digest}`)}`
    : "";

  useEffect(() => {
    reportClientBoundaryError("app-global", error);
  }, [error]);

  return (
    <html lang={english ? "en" : "de"}>
      <body
        style={{
          margin: 0,
          // White paper, never a black ground, with the site's ink.
          backgroundColor: "#ffffff",
          color: "#121212",
          fontFamily:
            "Figtree, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          fontSize: "1.0625rem",
          lineHeight: 1.6,
        }}
      >
        <main
          style={{
            boxSizing: "border-box",
            maxWidth: "80rem",
            margin: "0 auto",
            padding: "clamp(2.5rem, 8vw, 6rem) clamp(1.25rem, 4vw, 3rem)",
          }}
        >
          <h1
            style={{
              margin: 0,
              maxWidth: "18ch",
              fontSize: "clamp(2.25rem, 1.4rem + 4vw, 4.75rem)",
              fontWeight: 600,
              lineHeight: 1.05,
              letterSpacing: "-0.018em",
            }}
          >
            {copy.title}
          </h1>
          <p
            style={{
              margin: "1.5rem 0 0",
              maxWidth: "52ch",
              fontSize: "1.25rem",
              color: "#4f4640",
            }}
          >
            {copy.body}
          </p>
          <div
            style={{
              marginTop: "2rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "0.75rem 1.75rem",
            }}
          >
            <button
              type="button"
              onClick={() => reset()}
              style={{
                minHeight: "3rem",
                border: 0,
                borderRadius: "6px",
                backgroundColor: "#b73a15",
                color: "#ffffff",
                padding: "0.625rem 1.25rem",
                font: "inherit",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {copy.retry}
            </button>
            {/* A plain link: a full page load is what recovers a broken root. */}
            <a href={english ? "/en" : "/"} style={LINK_STYLE}>
              {copy.home}
            </a>
            <a
              href={`mailto:${TIM_ENTITY.email}${subject}`}
              style={LINK_STYLE}
            >
              {copy.report}
            </a>
          </div>
          {digest && (
            <p
              style={{
                margin: "2.5rem 0 0",
                fontSize: "0.9375rem",
                color: "#4f4640",
              }}
            >
              {copy.errorId}: {digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
