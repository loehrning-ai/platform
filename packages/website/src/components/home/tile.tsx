import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PosterArt } from "@/components/plakat/poster-art";
import type { HomeTileArt } from "@/components/home/home-tiles";
import {
  COURSE_PICTURE_HEIGHT,
  COURSE_PICTURE_WIDTH,
} from "@/components/course/course-people-picture";

export interface TileProps {
  readonly href: string;
  readonly kicker: string;
  readonly title: string;
  readonly meta: string;
  readonly art: HomeTileArt;
  /** Phone only: the tile is left out below sm (its group has a closing tile). */
  readonly hideOnPhone?: boolean;
}

/**
 * One tile of the home grids: a 16:7 art slot, a mono kicker, a title (two
 * lines at most), a mono meta line and an arrow tile. Every tile has this
 * anatomy and the grids give each row one height. The whole tile is one link
 * and is never prefetched from the viewport. Hover and focus flip it to an
 * ink ground (the anti colour) and the arrow tile to Mennige.
 */
export function Tile({
  href,
  kicker,
  title,
  meta,
  art,
  hideOnPhone = false,
}: TileProps) {
  return (
    <li
      className={`min-w-0${hideOnPhone ? " max-sm:hidden" : ""}`}
      data-home-tile=""
    >
      <Link
        href={href}
        prefetch={false}
        className="home-tile-link group flex h-full flex-col border border-hairline bg-paper text-foreground transition-[transform,background-color,color,border-color] duration-150 ease-out hover:border-foreground hover:bg-foreground hover:text-background focus-visible:border-foreground focus-visible:bg-foreground focus-visible:text-background"
      >
        <TileArt art={art} />
        <span className="flex min-w-0 flex-1 items-start justify-between gap-3 p-3 sm:p-4">
          <span className="flex min-w-0 flex-col">
            <span className="block font-ui-mono text-xs leading-5 text-muted-foreground transition-colors duration-150 group-hover:text-background/85 group-focus-visible:text-background/85">
              {kicker}
            </span>
            <span className="mt-1 line-clamp-2 block text-sm font-bold min-[22.5rem]:text-base leading-snug tracking-[-0.01em] break-words hyphens-auto sm:text-lg">
              {title}
            </span>
            {meta ? (
              <span className="mt-2 block font-ui-mono text-xs leading-5 text-muted-foreground transition-colors duration-150 group-hover:text-background/85 group-focus-visible:text-background/85">
                {meta}
              </span>
            ) : null}
          </span>
          <span
            aria-hidden="true"
            className="mt-0.5 self-end inline-flex size-8 shrink-0 items-center justify-center border border-foreground text-foreground transition-colors duration-150 group-hover:border-brand-orange group-hover:bg-brand-orange group-hover:text-paper group-focus-visible:border-brand-orange group-focus-visible:bg-brand-orange group-focus-visible:text-paper max-sm:hidden"
          >
            <ArrowRight size={16} />
          </span>
        </span>
      </Link>
    </li>
  );
}

const ART_FRAME =
  "relative block aspect-[16/5] overflow-hidden border-b border-hairline bg-inset sm:aspect-[16/7]";

function TileArt({ art }: { readonly art: HomeTileArt }) {
  if (art.kind === "course") {
    return (
      <span data-tile-art="course" data-course-artwork="" className={ART_FRAME}>
        <Image
          src={art.src}
          alt=""
          width={COURSE_PICTURE_WIDTH}
          height={COURSE_PICTURE_HEIGHT}
          loading="lazy"
          decoding="async"
          sizes="(min-width: 1024px) 18rem, (min-width: 360px) 46vw, 100vw"
          className={`home-tile-art h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] group-focus-visible:scale-[1.03] ${art.focus}`}
        />
      </span>
    );
  }
  if (art.kind === "cover") {
    return (
      <span data-tile-art="cover" className={ART_FRAME}>
        <Image
          src={art.src}
          alt=""
          fill
          loading="lazy"
          decoding="async"
          sizes="(min-width: 1024px) 18rem, (min-width: 360px) 46vw, 100vw"
          className="home-tile-art object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.03] group-focus-visible:scale-[1.03]"
        />
      </span>
    );
  }
  if (art.kind === "strip") {
    return (
      <span
        data-tile-art="strip"
        className={`${ART_FRAME} grid grid-cols-3 gap-px bg-hairline`}
      >
        {art.posters.map((poster, i) => (
          <span key={`${poster.plakat}-${i}`} className="relative block overflow-hidden">
            <PosterArt
              plakat={poster.plakat}
              motif={poster.motif}
              format="landscape"
              cornerDots={false}
              preserveAspectRatio="xMidYMid slice"
              className="home-tile-art absolute inset-0 transition-transform duration-300 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
            />
          </span>
        ))}
      </span>
    );
  }
  return (
    <span data-tile-art="poster" className={ART_FRAME}>
      <PosterArt
        plakat={art.plakat}
        motif={art.motif}
        format="landscape"
        cornerDots={false}
        preserveAspectRatio="xMidYMid slice"
        className="home-tile-art absolute inset-0 transition-transform duration-300 ease-out group-hover:scale-[1.03] group-focus-visible:scale-[1.03]"
      />
    </span>
  );
}
