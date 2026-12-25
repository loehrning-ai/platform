/**
 * The calm text layout of the help and legal pages: a contents list or a few
 * facts on the left, the text on the right. On a phone the list comes first.
 */

export const TEXT_GRID =
  "grid gap-x-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]";

/** Running text: 17px, lines of about 65 characters. */
export const TEXT_BODY = "max-w-[60ch] text-[1.0625rem] leading-relaxed";

/** A link inside a sentence. Links that stand alone use SITE_LINK. */
export const TEXT_LINK =
  "font-bold underline decoration-1 underline-offset-4 outline-none hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-current";

/** The same link style for text whose links carry no class of their own. */
export const TEXT_WITH_LINKS =
  "[&_a]:font-bold [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-4 [&_a]:outline-none [&_a:hover]:decoration-[3px] [&_a:focus-visible]:outline-3 [&_a:focus-visible]:outline-solid [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-current";

/** The list of contents. From lg it stays in view beside a long text. */
export function ContentsNav({
  label,
  items,
}: {
  readonly label: string;
  readonly items: readonly { readonly href: string; readonly title: string }[];
}) {
  return (
    <nav
      aria-label={label}
      className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)] lg:max-h-[calc(100svh-var(--nav-h)-3rem)] lg:self-start lg:overflow-y-auto"
    >
      <p className="pb-3 font-bold">{label}</p>
      <ol className="max-w-[26rem]">
        {items.map((item) => (
          <li key={item.href} className="border-t border-hairline">
            <a
              href={item.href}
              className="flex min-h-11 items-center py-2 text-[1.0625rem] leading-snug underline-offset-4 outline-none hover:underline focus-visible:outline-3 focus-visible:outline-solid focus-visible:-outline-offset-3 focus-visible:outline-foreground"
            >
              {item.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
