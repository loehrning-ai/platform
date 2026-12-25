import Link from "next/link";
import {
  SITE_BUTTON,
  SITE_CONTAINER,
  SITE_H1,
  SITE_LEAD,
} from "@/components/site/classes";
import { localizeHref } from "@/lib/i18n/locale";
import { getRequestLocale } from "@/lib/i18n/request-locale";

const NOT_FOUND_COPY = {
  de: {
    title: "Diese App gibt es hier nicht",
    body: "Vielleicht ist der Link alt oder die Adresse vertippt. In der Übersicht stehen alle Apps, die ich veröffentlicht habe.",
    back: "Alle Apps",
  },
  en: {
    title: "This app is not here",
    body: "The link may be old, or the address may contain a typo. The overview lists every app I have published.",
    back: "All apps",
  },
} as const;

export default async function OpenSourceArtifactNotFound() {
  const locale = await getRequestLocale();
  const copy = NOT_FOUND_COPY[locale];

  return (
    <section
      className={`${SITE_CONTAINER} py-14 lg:py-24`}
      aria-labelledby="artifact-not-found-title"
    >
      <h1 id="artifact-not-found-title" className={`${SITE_H1} max-w-[18ch]`}>
        {copy.title}
      </h1>
      <p className={`${SITE_LEAD} mt-5 max-w-[46ch] text-muted-foreground`}>
        {copy.body}
      </p>
      <Link
        href={localizeHref("/open-source", locale)}
        className={`${SITE_BUTTON} mt-7`}
      >
        {copy.back}
      </Link>
    </section>
  );
}
