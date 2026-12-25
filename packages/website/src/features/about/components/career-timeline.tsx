import { SITE_H3 } from "@/components/site/classes";
import type { Locale } from "@/lib/i18n/locale";
import { PROFILE_COPY } from "@/features/about/lib/profile-copy";
import {
  PROFILE_ROW,
  PROFILE_ROW_SIDE,
  PROFILE_ROW_TEXT,
  ProfileSection,
} from "./profile-section";

/** Tim's jobs, newest first, with the one note about former employers. */
export function CareerTimeline({ locale }: { readonly locale: Locale }) {
  const copy = PROFILE_COPY[locale].timeline;

  return (
    <ProfileSection id="laufbahn" title={copy.title} note={copy.notice}>
      <ol aria-label={copy.ariaLabel} className="border-b border-border">
        {copy.milestones.map((milestone) => (
          <li key={milestone.company} className={PROFILE_ROW}>
            <p className={PROFILE_ROW_SIDE}>{milestone.period}</p>
            <h3 translate="no" className={SITE_H3}>
              {milestone.company}
            </h3>
            <div className="text-[1.0625rem] leading-relaxed sm:col-start-2 lg:col-start-3">
              <p>{milestone.role}</p>
              <p className={PROFILE_ROW_TEXT}>{milestone.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </ProfileSection>
  );
}
