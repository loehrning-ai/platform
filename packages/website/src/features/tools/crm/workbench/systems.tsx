import { cx } from "@/components/werk/cx";
import type { Locale } from "@/lib/i18n/locale";
import { CRM_COPY } from "../crm-copy";
import { SYSTEMS, lineOf, type Access, type SystemId } from "../wishes";

interface SystemsProps {
  readonly connected: ReadonlySet<SystemId>;
  /** The systems of the wish that is being fulfilled right now. */
  readonly used: ReadonlySet<SystemId>;
  /** Those of them that had no line before. */
  readonly fresh: ReadonlySet<SystemId>;
  readonly locale: Locale;
}

/**
 * One line between a system above and the app below. Reading starts with a dot
 * at the system and runs into the window. Writing starts at the window, stops
 * at a gate and only then goes on to the system.
 */
function Line({ access, fresh, used }: { readonly access: Access; readonly fresh: boolean; readonly used: boolean }) {
  const reads = access === "reads";
  const way = reads ? "M6 6V60" : "M6 60V38";
  return (
    <svg
      viewBox="0 0 12 60"
      width="12"
      height="60"
      className="crm-line shrink-0 overflow-visible"
      data-fresh={fresh || undefined}
      fill="none"
      stroke="#fff"
      strokeWidth="2"
    >
      <path className="crm-line-first" d={way} pathLength={1} />
      {reads ? (
        <circle className="crm-line-start" cx="6" cy="7" r="5" fill="#fff" stroke="none" />
      ) : (
        <g className="crm-line-second">
          <path d="M6 28V6" strokeDasharray="3 3" />
          <path d="M1.5 8.5L6 3L10.5 8.5" />
          <rect x="-1" y="30" width="14" height="6" fill="#ddf45a" stroke="none" />
        </g>
      )}
      {used && !fresh ? <path className="crm-line-pulse" d={reads ? "M6 0V60" : "M6 60V0"} pathLength={1} strokeWidth="6" /> : null}
    </svg>
  );
}

/** The systems in a row over the app window, each above the line that leads into it. */
export function SystemsRow({ connected, used, fresh, locale }: SystemsProps) {
  return (
    <div aria-hidden="true" className="@container hidden sm:block">
      <ul className="grid grid-cols-7 gap-x-2 @min-[52rem]:gap-x-3">
        {SYSTEMS.map(({ id, access, text }) => {
          const on = connected.has(id) || used.has(id);
          const { name, line, what } = text[locale];
          return (
            <li key={id} className="min-w-0">
              <span
                className={cx(
                  "block whitespace-nowrap text-[0.9375rem] leading-6 @min-[46rem]:text-[1.0625rem]",
                  on ? "font-bold" : "text-[#bccbf5]",
                )}
              >
                {name}
              </span>
              <span className="flex h-15 gap-x-2">
                {on ? (
                  <>
                    <Line access={access} fresh={fresh.has(id)} used={used.has(id)} />
                    <span className="crm-line-text pt-0.5 text-[0.9375rem] leading-[1.2]">
                      {line}
                      {what ? <span className="hidden @min-[52rem]:inline"> {what}</span> : null}
                    </span>
                  </>
                ) : null}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The same for people who hear the page. */
export function SystemsText({ connected, locale }: Pick<SystemsProps, "connected" | "locale">) {
  const copy = CRM_COPY[locale].bench;
  const names = SYSTEMS.filter(({ id }) => !connected.has(id)).map(({ text }) => text[locale].name);
  return (
    <div className="sr-only">
      <h3>{copy.systems}</h3>
      {connected.size === 0 ? <p>{copy.systemNone}</p> : null}
      <ul>
        {SYSTEMS.filter(({ id }) => connected.has(id)).map(({ id, text }) => (
          <li key={id}>{copy.systemLine(text[locale].name, lineOf(text[locale]))}</li>
        ))}
      </ul>
      {names.length > 0 ? <p>{copy.systemOpen(names.join(", "))}</p> : null}
    </div>
  );
}

/** On a phone the systems hang below the app window, one row each. */
export function SystemsTree({ connected, used, fresh, locale }: SystemsProps) {
  const copy = CRM_COPY[locale].bench;
  const on = SYSTEMS.filter(({ id }) => connected.has(id) || used.has(id));
  const open = SYSTEMS.filter((system) => !on.includes(system));
  return (
    <div aria-hidden="true" className="sm:hidden">
      <ul>
        {on.map(({ id, access, text }, i) => {
          const reads = access === "reads";
          return (
            <li key={id} className="flex h-11 items-center gap-x-3">
              <svg
                viewBox="0 0 40 44"
                width="40"
                height="44"
                className="crm-line shrink-0 overflow-visible"
                data-fresh={fresh.has(id) || undefined}
                fill="none"
                stroke="#fff"
                strokeWidth="2"
              >
                {i < on.length - 1 ? <path d="M7 0V44" /> : null}
                {/* The first branch reaches up to the edge of the window. */}
                <path className="crm-line-first" d={reads ? "M7 0V22H34" : "M7 0V22H16"} pathLength={1} />
                {reads ? (
                  <circle className="crm-line-start" cx="34" cy="22" r="5" fill="#fff" stroke="none" />
                ) : (
                  <g className="crm-line-second">
                    <path d="M22 22H36" strokeDasharray="3 3" />
                    <path d="M33 17.5L37.5 22L33 26.5" />
                    <rect x="16" y="15" width="6" height="14" fill="#ddf45a" stroke="none" />
                  </g>
                )}
              </svg>
              <span className="crm-line-text">
                <span className="font-bold">{text[locale].name}</span> {lineOf(text[locale])}
              </span>
            </li>
          );
        })}
      </ul>
      {open.length > 0 ? (
        <p className="pt-4 leading-relaxed text-[#cfdaf8]">
          {copy.systemOpen(open.map(({ text }) => text[locale].name).join(", "))}
        </p>
      ) : null}
    </div>
  );
}
