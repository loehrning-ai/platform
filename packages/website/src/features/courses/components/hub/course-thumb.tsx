import Image from "next/image";
import { PosterArt } from "@/components/plakat/poster-art";
import { cx } from "@/components/werk/cx";
import { coursePeoplePicture } from "@/features/courses/components/course-people-picture";
import { coursePlakat } from "@/lib/plakat/palettes";

/**
 * The course's picture on /kurse: the drawn cover of a foundation course, the
 * poster of a visual-learning course. The caller sets the box; both kinds fill
 * it. Decorative: the heading and the link beside it name the course, so the
 * picture is hidden from assistive technology and never takes focus.
 */
export function CoursePicture({
  slug,
  sizes,
  eager = false,
  className,
}: {
  readonly slug: string;
  /** Rendered width of the whole cover, which a narrow box crops. */
  readonly sizes: string;
  /** For the one picture on the first screen. */
  readonly eager?: boolean;
  readonly className?: string;
}) {
  const box = cx("relative block overflow-hidden", className);
  const picture = coursePeoplePicture(slug);
  if (picture) {
    return (
      <span aria-hidden="true" data-course-thumb="picture" className={box}>
        <Image
          src={picture.src}
          alt=""
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          className={cx("object-cover", picture.focus)}
        />
      </span>
    );
  }
  const poster = coursePlakat(slug);
  return (
    <span
      aria-hidden="true"
      data-course-thumb={poster ? "poster" : "none"}
      className={box}
    >
      {poster ? (
        <PosterArt
          plakat={poster.plakat}
          motif={poster.motif}
          format="portrait"
          preserveAspectRatio="xMaxYMid slice"
          className="absolute inset-0"
        />
      ) : null}
    </span>
  );
}
