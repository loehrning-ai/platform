import { SITE_H3 } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { PROFILE_COPY } from "@/features/about/lib/profile-copy";
import {
  PROFILE_ROW,
  PROFILE_ROW_SIDE,
  PROFILE_ROW_TEXT,
  ProfileSection,
} from "./profile-section";

/** Where Tim studied, and the two papers he wrote or co-wrote. */
export function Credentials({ locale }: { readonly locale: Locale }) {
  const { studies, publications } = PROFILE_COPY[locale];

  return (
    <>
      <ProfileSection
        id="ausbildung"
        title={studies.title}
        className="mt-14 lg:mt-20"
      >
        <ul className="border-b border-border">
          {studies.items.map((study) => (
            <li key={study.id} className={PROFILE_ROW}>
              <p className={PROFILE_ROW_SIDE}>{study.place}</p>
              <h3 className={SITE_H3}>{study.title}</h3>
              <p
                className={`${PROFILE_ROW_TEXT} sm:col-start-2 lg:col-start-3`}
              >
                {study.detail}
              </p>
            </li>
          ))}
        </ul>
      </ProfileSection>

      <ProfileSection
        id="publikationen"
        title={publications.title}
        className="mt-14 lg:mt-20"
      >
        <ul className="border-b border-border">
          {publications.items.map((paper) => (
            <li
              key={paper.href}
              className="grid gap-x-8 gap-y-1 border-t border-border py-5 sm:grid-cols-[8.5rem_minmax(0,1fr)]"
            >
              <p className="text-[1.0625rem] leading-relaxed text-muted-foreground">
                {paper.year}
              </p>
              <div className="max-w-[65ch] text-[1.0625rem] leading-relaxed">
                <a
                  href={paper.href}
                  lang="en"
                  className="font-bold underline decoration-1 underline-offset-[5px] outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  {paper.title}
                </a>
                <p className="mt-2">{paper.source}</p>
                <p className="text-muted-foreground">{paper.about}</p>
              </div>
            </li>
          ))}
        </ul>
      </ProfileSection>
    </>
  );
}
