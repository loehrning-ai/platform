import { Fragment, type ReactNode } from "react";

/**
 * "https://loehrning.ai/blog/ki-in-der-ausbildung" ->
 * ["https://loehrning.ai/", "blog/", "ki-in-der-ausbildung"].
 */
function urlParts(url: string): string[] {
  return url.match(/^https:\/\/[^/]+\/?|[^/]+\/?/g) ?? [url];
}

/** A URL that wraps only after a slash (each part is white-space: nowrap). */
export function UrlText({ url }: { readonly url: string }): ReactNode {
  return urlParts(url).map((part, index) => (
    <Fragment key={index}>
      {index > 0 ? <wbr /> : null}
      <span className="wz-url__part">{part}</span>
    </Fragment>
  ));
}
