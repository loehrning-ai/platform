"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { m, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { AuthStatus } from "@/components/auth/auth-status";
import { useFocusTrap } from "@/lib/a11y/use-focus-trap";
import {
  GLOBAL_NAVIGATION_COPY,
  type GlobalNavigationCopy,
} from "@/lib/i18n/global-copy";
import {
  localizeHref,
  parseLocalePathname,
  type Locale,
} from "@/lib/i18n/locale";
import { useLocale } from "@/components/i18n/locale-context";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { setNavModalOpen } from "@/lib/a11y/nav-modal-state";
import {
  NAV_MENU_INERT_ATTRIBUTE,
  setSharedInertOwner,
} from "@/lib/a11y/shared-inert";
import {
  LEARNING_ROUTES,
  matchesSection,
} from "@/lib/navigation/site-sections";

type NavigationLabel = keyof GlobalNavigationCopy;

interface NavItem {
  readonly href: string;
  readonly label: NavigationLabel;
}

// The test lab, the workshops and the apps are one tap away. Everything that
// teaches (courses, the diagnostic, the book, the worked examples and the
// articles) sits together in the one menu, Lernen.
const beforeMenuLinks: readonly NavItem[] = [
  { href: "/tests", label: "tests" },
  { href: "/workshops", label: "workshops" },
  { href: "/open-source", label: "apps" },
];

const afterMenuLinks: readonly NavItem[] = [
  { href: "/ueber-mich", label: "aboutTim" },
];

const lernenNavItems: readonly NavItem[] = [
  { href: "/kurse", label: "allCourses" },
  { href: "/ki-check", label: "aiCheck" },
  { href: "/buecher", label: "learningBooks" },
  { href: "/demos", label: "appliedExamples" },
  { href: "/blog", label: "blog" },
];

const primaryLinks: readonly NavItem[] = [
  ...beforeMenuLinks,
  ...afterMenuLinks,
];

const NO_SCRIPT_DIRECT_ITEMS: readonly NavItem[] = [
  ...primaryLinks,
  { href: "/login", label: "login" },
];

const LERNEN_MENU_ID = "lernen-nav-menu";

/**
 * A row in the phone sheet's link grid. The current page carries the copper
 * rule on its left edge plus ink text, so the state is a shape as well as a
 * colour. The focus ring is drawn inside the row because the scrolling sheet
 * clips anything outside it.
 */
const MOBILE_CELL_CLASS =
  "flex min-h-11 min-w-0 items-center border-l-[3px] px-3 py-1 text-sm leading-snug outline-none transition-[background-color,border-color,color] duration-150 hover:bg-card-hover hover:text-foreground focus-visible:bg-card-hover focus-visible:text-foreground focus-visible:inset-ring-2 focus-visible:inset-ring-brand-orange motion-reduce:transition-none";

/** A direct link or the menu trigger in the desktop row. */
const DESKTOP_ITEM_CLASS =
  "inline-flex min-h-11 min-w-11 items-center whitespace-nowrap border-y-[3px] border-t-transparent px-1 text-base text-foreground outline-none transition-colors duration-150 hover:border-b-foreground/40 focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none";

/**
 * The grid fills column by column, so a group reads down the left column
 * first and the tab order follows the eye. Static classes, one per row count
 * the menu uses, so Tailwind sees every one of them.
 */
const MOBILE_GRID_ROWS: Readonly<Record<number, string>> = {
  1: "grid-rows-1",
  2: "grid-rows-2",
  3: "grid-rows-3",
};

/**
 * Portrait phones get two-column grids, so the whole menu fits a 320x568
 * screen above the tab bar without scrolling inside the sheet. From sm
 * (landscape phones, tablets) the groups stand side by side as two
 * single-column lists, so the sheet is only as tall as its longest group.
 */
const MOBILE_GRID_CLASS =
  "mt-1 grid grid-flow-col grid-cols-2 gap-x-4 sm:grid-flow-row sm:grid-cols-1 sm:grid-rows-none";

// The sign-in button comes last on a portrait phone. Side by side it moves
// below the direct links, the shorter list, so a landscape phone shows the
// whole menu without scrolling.
const MOBILE_GROUPS_CLASS =
  "sm:grid sm:grid-cols-2 sm:grid-rows-[auto_1fr] sm:gap-x-6";

const MOBILE_FOOTER_CLASS = "sm:col-start-1 sm:row-start-2";

const MOBILE_SECTION_CLASS =
  "border-t border-border/60 pt-3 first:border-t-0 sm:border-t-0";

const MOBILE_GROUP_LABEL_CLASS =
  "text-sm font-bold text-foreground";

/** The brand link: the domain, set in the headline face. */
function Wordmark({
  locale,
  homeLabel,
  onNavigate,
}: {
  readonly locale: Locale;
  readonly homeLabel: string;
  readonly onNavigate?: () => void;
}) {
  return (
    <Link
      href={localizeHref("/", locale)}
      prefetch={false}
      onClick={onNavigate}
      aria-label={`loehrning.ai - ${homeLabel}`}
      // The equal padding and negative margin keep the focus ring clear of
      // the letters without moving them off the page's left edge.
      className="-mx-1.5 inline-flex min-h-11 min-w-0 shrink items-center rounded-md px-1.5 font-headline text-[1.375rem] font-semibold leading-none tracking-[-0.02em] text-foreground outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-brand-orange lg:text-[1.625rem]"
      data-wordmark=""
      translate="no"
    >
      <span>
        loehrning<span className="text-brand-orange">.ai</span>
      </span>
    </Link>
  );
}

/* ─── Nav ─────────────────────────────────────────────────────────────────── */

export function Nav() {
  const locale = useLocale();
  const copy = GLOBAL_NAVIGATION_COPY[locale];
  const pathname = usePathname() ?? "";
  const parsedPathname = parseLocalePathname(pathname || "/");
  const routePathname = parsedPathname.valid ? parsedPathname.pathname : "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileDialogLocked, setMobileDialogLocked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const restoreMobileToggleAfterExit = useRef(false);
  const openMobileMenu = useCallback(() => {
    setMobileDialogLocked(true);
    setMobileOpen(true);
  }, []);
  const closeMobileMenu = useCallback(() => {
    restoreMobileToggleAfterExit.current = true;
    setMobileOpen(false);
  }, []);
  const mobileMenuRef = useFocusTrap<HTMLDivElement>(
    mobileOpen,
    closeMobileMenu,
    { restoreFocus: false },
  );
  // The sheet's header row repeats the compact bar: the brand link, the
  // language pill, then the close button exactly where the menu button was.
  // The trap focuses the first control in DOM order; this effect runs after
  // it and hands initial focus to the close button, where it has always
  // landed.
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (mobileOpen) mobileCloseRef.current?.focus();
  }, [mobileOpen]);
  const hrefPathname = (href: string) => href.split(/[?#]/, 1)[0] || "/";
  const isActivePath = (href: string) => {
    if (href.includes("#")) return false;
    const target = hrefPathname(href);
    return routePathname === target || routePathname.startsWith(target + "/");
  };
  const isCurrentPage = (href: string) =>
    !href.includes("#") && routePathname === hrefPathname(href);
  const isLernenActive = matchesSection(LEARNING_ROUTES, routePathname);

  function openMenu() {
    clearTimeout(dropdownTimeout.current);
    setMenuOpen(true);
  }

  function closeMenu() {
    dropdownTimeout.current = setTimeout(() => setMenuOpen(false), 150);
  }

  useEffect(() => {
    return () => clearTimeout(dropdownTimeout.current);
  }, []);

  // Escape closes the desktop dropdown. The mobile dialog is handled by the
  // focus trap below so it has one keyboard listener and reliable restoration.
  useEffect(() => {
    if (!menuOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Keep the document behind the mobile dialog out of the accessibility tree
  // and lock body scroll until its exit animation has removed the dialog.
  useLayoutEffect(() => {
    setNavModalOpen(mobileDialogLocked);
    if (!mobileDialogLocked) {
      if (restoreMobileToggleAfterExit.current) {
        restoreMobileToggleAfterExit.current = false;
        mobileToggleRef.current?.focus();
      }
      return;
    }
    // Every landmark outside the dialog leaves the accessibility tree, the
    // companion shell's own fixed surfaces included. The bottom tab bar is a
    // second navigation landmark that the dialog covers rather than replaces,
    // so it is neutralised through its `data-mobile-tab-bar` hook. The query
    // simply finds nothing on a route that renders no tab bar.
    const toInert = Array.from(
      document.querySelectorAll<HTMLElement>(
        "main, footer, [data-nav-header-row], .no-js-mobile-nav, [data-mobile-tab-bar]",
      ),
    );
    for (const el of toInert) {
      setSharedInertOwner(el, NAV_MENU_INERT_ATTRIBUTE, true);
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      for (const el of toInert) {
        setSharedInertOwner(el, NAV_MENU_INERT_ATTRIBUTE, false);
      }
      document.body.style.overflow = previousOverflow;
      setNavModalOpen(false);
    };
  }, [mobileDialogLocked]);

  // Route changes and pointer/focus leaving a desktop disclosure both settle
  // the navigation state. A disclosure must never remain expanded after the
  // user has moved elsewhere on the page.
  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function closeWhenOutside(event: PointerEvent | FocusEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.closest("[data-nav-dropdown]")) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("pointerdown", closeWhenOutside);
    document.addEventListener("focusin", closeWhenOutside);
    return () => {
      document.removeEventListener("pointerdown", closeWhenOutside);
      document.removeEventListener("focusin", closeWhenOutside);
    };
  }, [menuOpen]);

  // ── WAI-ARIA disclosure keyboard support ──
  // Trigger: ArrowDown/ArrowUp opens the menu and moves focus to the
  // first/last item. Inside the menu: ArrowDown/ArrowUp cycle, Home/End
  // jump, Escape closes and returns focus to the trigger, Tab closes.
  const lernenTriggerRef = useRef<HTMLButtonElement>(null);
  const lernenMenuRef = useRef<HTMLDivElement>(null);
  const pendingMenuFocus = useRef<"first" | "last" | null>(null);

  function menuItemsOf(menu: HTMLElement | null): HTMLElement[] {
    if (!menu) return [];
    return Array.from(
      menu.querySelectorAll<HTMLElement>(
        '[data-nav-menu-item]:not([aria-disabled="true"])',
      ),
    );
  }

  // Focus the first/last dropdown link once a menu opened via keyboard.
  useEffect(() => {
    if (!menuOpen || pendingMenuFocus.current === null) return;
    const items = menuItemsOf(lernenMenuRef.current);
    const target =
      pendingMenuFocus.current === "last" ? items[items.length - 1] : items[0];
    target?.focus();
    pendingMenuFocus.current = null;
  }, [menuOpen]);

  function handleTriggerKeyDown(e: ReactKeyboardEvent<HTMLButtonElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const edge = e.key === "ArrowUp" ? "last" : "first";
    if (menuOpen) {
      const items = menuItemsOf(lernenMenuRef.current);
      const target = edge === "last" ? items[items.length - 1] : items[0];
      target?.focus();
    } else {
      pendingMenuFocus.current = edge;
      openMenu();
    }
  }

  function handleMenuKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    const items = menuItemsOf(lernenMenuRef.current);
    if (items.length === 0) return;
    const idx = items.indexOf(document.activeElement as HTMLElement);
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus();
        break;
      case "ArrowUp":
        e.preventDefault();
        items[idx <= 0 ? items.length - 1 : idx - 1]?.focus();
        break;
      case "Home":
        e.preventDefault();
        items[0]?.focus();
        break;
      case "End":
        e.preventDefault();
        items[items.length - 1]?.focus();
        break;
      case "Escape":
        e.preventDefault();
        setMenuOpen(false);
        lernenTriggerRef.current?.focus();
        break;
      case "Tab":
        // Let the browser move focus on; the menu must not linger open.
        setMenuOpen(false);
        break;
    }
  }

  function renderDesktopLink(link: NavItem) {
    return (
      <Link
        key={link.href}
        href={localizeHref(link.href, locale)}
        prefetch={false}
        aria-current={isCurrentPage(link.href) ? "page" : undefined}
        className={cn(
          DESKTOP_ITEM_CLASS,
          "justify-center",
          isActivePath(link.href)
            ? "border-b-brand-orange"
            : "border-b-transparent",
        )}
      >
        {copy[link.label]}
      </Link>
    );
  }

  function renderLernenMenu() {
    return (
      <div
        data-nav-dropdown="lernen"
        className="relative"
        onMouseEnter={openMenu}
        onMouseLeave={closeMenu}
      >
        <button
          type="button"
          ref={lernenTriggerRef}
          aria-controls={LERNEN_MENU_ID}
          aria-expanded={menuOpen}
          aria-current={isLernenActive ? "true" : undefined}
          onClick={() => setMenuOpen(!menuOpen)}
          onKeyDown={handleTriggerKeyDown}
          className={cn(
            DESKTOP_ITEM_CLASS,
            "cursor-pointer gap-1",
            isLernenActive ? "border-b-brand-orange" : "border-b-transparent",
          )}
        >
          {copy.learning}
          <ChevronDown
            size={15}
            aria-hidden="true"
            className={cn(
              "transition-transform duration-150 motion-reduce:transition-none",
              menuOpen && "rotate-180",
            )}
          />
        </button>

        <AnimatePresence>
          {menuOpen && (
            <m.div
              ref={lernenMenuRef}
              id={LERNEN_MENU_ID}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 2 }}
              transition={{ duration: 0.12 }}
              className="absolute left-0 top-full mt-1 w-60 rounded-md border border-foreground bg-background p-2 shadow-overlay"
              onKeyDown={handleMenuKeyDown}
            >
              {lernenNavItems.map((item) => {
                const itemLabel = copy[item.label];
                return (
                  <Link
                    key={item.href}
                    href={localizeHref(item.href, locale)}
                    prefetch={false}
                    data-nav-menu-item
                    onClick={() => setMenuOpen(false)}
                    aria-current={isCurrentPage(item.href) ? "page" : undefined}
                    className={cn(
                      // inset-ring, never ring-inset: with the --color-inset
                      // token, Tailwind v4 also reads `ring-inset` as a ring
                      // colour (Beton) and it wins over ring-brand-orange.
                      "flex min-h-11 items-center border-l-[3px] px-3 py-2 text-sm outline-none transition-[background-color,border-color,color] duration-150 hover:bg-card-hover focus-visible:bg-card-hover focus-visible:text-foreground focus-visible:inset-ring-2 focus-visible:inset-ring-brand-orange motion-reduce:transition-none",
                      isActivePath(item.href)
                        ? "border-brand-orange text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span>{itemLabel}</span>
                  </Link>
                );
              })}
            </m.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // The mobile dialog uses the same task groups as desktop, each as a
  // two-column grid of 44px rows, so the whole menu fits a 320x568 screen
  // above the tab bar without scrolling inside the sheet. The no-script
  // fallback renders the same groups, without the close handler.
  function renderMobileGroup(
    label: string | null,
    items: readonly NavItem[],
    onNavigate?: () => void,
  ) {
    return (
      <section
        className={cn(
          MOBILE_SECTION_CLASS,
          label !== null && "sm:col-start-2 sm:row-span-2 sm:row-start-1",
        )}
      >
        {label === null ? (
          // The direct links carry no heading. From sm their column still
          // starts on the same line as its neighbours' first rows.
          <p
            aria-hidden="true"
            className={cn(MOBILE_GROUP_LABEL_CLASS, "hidden sm:block")}
          >
            {"\u00a0"}
          </p>
        ) : (
          <p className={MOBILE_GROUP_LABEL_CLASS}>{label}</p>
        )}
        <div
          className={cn(
            MOBILE_GRID_CLASS,
            MOBILE_GRID_ROWS[Math.ceil(items.length / 2)],
          )}
        >
          {items.map((item) => {
            const itemLabel = copy[item.label];
            return (
              <Link
                key={item.href}
                href={localizeHref(item.href, locale)}
                prefetch={false}
                onClick={onNavigate}
                aria-current={isCurrentPage(item.href) ? "page" : undefined}
                className={cn(
                  MOBILE_CELL_CLASS,
                  isActivePath(item.href)
                    ? "border-brand-orange text-foreground"
                    : "border-transparent text-muted-foreground",
                )}
              >
                {itemLabel}
              </Link>
            );
          })}
        </div>
      </section>
    );
  }

  function renderMobileGroups(
    directItems: readonly NavItem[],
    onNavigate?: () => void,
    footer?: ReactNode,
  ) {
    return (
      <div className={MOBILE_GROUPS_CLASS}>
        {renderMobileGroup(null, directItems, onNavigate)}
        {renderMobileGroup(copy.learning, lernenNavItems, onNavigate)}
        {footer && <div className={MOBILE_FOOTER_CLASS}>{footer}</div>}
      </div>
    );
  }

  return (
    // One flat bar on the page's own ground, exactly as tall as the offset
    // <main> reserves: --nav-h-compact below lg, --nav-h from lg. It is opaque
    // at every width, because a backdrop blur on a fixed bar flickers in iOS
    // WebKit while the page scrolls under it.
    <nav
      aria-label={copy.mainNavigation}
      className="no-js-primary-nav fixed top-0 z-50 w-full border-b border-hairline bg-background text-foreground"
    >
      <div
        data-nav-header-row
        className="mx-auto flex h-[calc(var(--nav-h-compact)-1px)] w-full max-w-[80rem] items-center justify-between px-5 sm:px-8 lg:h-[calc(var(--nav-h)-1px)] lg:px-12"
      >
        <Wordmark locale={locale} homeLabel={copy.home} />

        {/* Interactive desktop navigation. The no-script stylesheet hides
            these dropdown triggers and exposes the complete static link list
            below instead.
            The cluster is a size container. At real desktop widths it is at
            least 44rem wide (1024px viewport), so nothing below changes. When
            the page is zoomed so far that the layout is narrower than that
            while the lg breakpoint still holds, the gaps tighten and the
            sign-in button drops to its icon, so nothing runs past the bar. */}
        <div className="js-desktop-nav @container/desktop-nav hidden lg:flex lg:min-w-0 lg:flex-1 lg:items-center lg:justify-end">
          <div className="ml-6 flex items-center gap-4 xl:gap-6 @max-[44rem]/desktop-nav:ml-3 @max-[44rem]/desktop-nav:gap-1.5">
            {beforeMenuLinks.map(renderDesktopLink)}
            {renderLernenMenu()}
            {afterMenuLinks.map(renderDesktopLink)}

            <LanguageSwitch />

            <AuthStatus />
          </div>
        </div>

        {/* The compact bar carries three controls and no fourth: the brand
            link above, the DE/EN pill, and the menu button that opens the
            complete navigation. Everything else lives inside that dialog, so
            the row stays inside 320px and every target keeps its 44px.
            The no-script stylesheet also exposes this compact group on wide
            screens while hiding its inert menu button. */}
        <div className="js-compact-nav flex items-center gap-1 lg:hidden">
          {/* Hidden, like the menu button, while the sheet is open: the
              sheet's own header row carries the same pill in the same
              place. */}
          <LanguageSwitch className={mobileOpen ? "invisible" : undefined} />
          <button
            type="button"
            ref={mobileToggleRef}
            onClick={openMobileMenu}
            tabIndex={mobileOpen ? -1 : undefined}
            aria-hidden={mobileOpen || undefined}
            className={cn(
              "js-mobile-nav-toggle inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center -mr-3 rounded-md p-2 text-foreground outline-none transition-colors duration-150 hover:bg-card-hover focus-visible:inset-ring-2 focus-visible:inset-ring-brand-orange motion-reduce:transition-none",
              mobileOpen && "pointer-events-none invisible",
            )}
            aria-label={copy.openMenu}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            <Menu size={22} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Complete server-rendered navigation for browsers without scripting.
          It remains hidden during normal operation and replaces the
          interactive desktop/mobile controls through the layout's
          <noscript> stylesheet. It is the menu sheet's own grid. Sign-in
          joins the direct links here, because at desktop widths without
          scripting neither the tab bar nor the desktop cluster shows. */}
      <div className="no-js-mobile-nav mx-2 mt-2 hidden rounded-md border border-foreground bg-background px-4 pb-3 sm:mx-3 sm:px-6 lg:mx-auto lg:max-w-6xl">
        {renderMobileGroups(NO_SCRIPT_DIRECT_ITEMS)}
      </div>

      {/* Mobile menu. A paper sheet that lies over the compact bar, so its
          close button sits exactly where the menu button was and the thumb
          opens and closes in one place. It ends above the tab bar band at
          every width, so the tab bar is never covered, and the paper veil
          behind it closes the menu on a tap outside the sheet. */}
      <AnimatePresence
        onExitComplete={() => {
          setMobileDialogLocked(false);
        }}
      >
        {mobileOpen && (
          <m.div
            key="mobile-menu-scrim"
            aria-hidden="true"
            data-mobile-menu-scrim
            onClick={closeMobileMenu}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-background/70 lg:hidden"
          />
        )}
        {mobileOpen && (
          <m.div
            key="mobile-menu"
            ref={mobileMenuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={copy.mainNavigation}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-x-0 top-0 flex max-h-[calc(100dvh-var(--tabbar-band-h))] flex-col overscroll-contain border-b border-foreground bg-background shadow-overlay lg:hidden"
          >
            {/* The bar again, on the sheet: same height token, same gutter,
                same brand link and the same pill, with the close button in
                the menu button's place. */}
            <div
              data-mobile-menu-header
              className="flex h-[var(--nav-h-compact)] shrink-0 items-center justify-between gap-2 border-b border-hairline px-5 sm:px-8"
            >
              <Wordmark
                locale={locale}
                homeLabel={copy.home}
                onNavigate={() => setMobileOpen(false)}
              />
              <div className="flex shrink-0 items-center gap-1">
                <LanguageSwitch />
                <button
                  type="button"
                  ref={mobileCloseRef}
                  onClick={closeMobileMenu}
                  className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center -mr-3 rounded-md p-2 text-foreground outline-none transition-colors duration-150 hover:bg-card-hover focus-visible:inset-ring-2 focus-visible:inset-ring-brand-orange motion-reduce:transition-none"
                  aria-label={copy.closeMenu}
                >
                  <X size={22} aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-4 sm:px-8 sm:pb-3">
              {renderMobileGroups(
                primaryLinks,
                () => setMobileOpen(false),
                <AuthStatus mobile onNavigate={() => setMobileOpen(false)} />,
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
