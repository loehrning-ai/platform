"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/*
 * BrandButton — loehrning.ai signature button
 *
 * The same shape as SITE_BUTTON: flat, 6px radius, the colour deepens on hover.
 *
 * variant:
 *   "primary"  — Kupfer (#A5370F) fill, white text
 *   "outline"  — transparent fill, brand-colored border
 *   "ghost"    — no border, flat text link style
 *
 * surface:
 *   "dark"  — kept for callers inside a poster scene; renders like "light",
 *             because the site has no dark grounds any more
 *   "light" — Schiefer structural boundary on Kalkweiß
 *
 * No state fills black: the primary deepens to Mennige tief on hover (paper
 * text 7.14:1, white 7.7:1), the outline takes a Bogen tint.
 */

interface BrandButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "outline" | "ghost";
  surface?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  className?: string;
  external?: boolean;
  prefetch?: boolean;
}

const sizeMap = {
  sm: "px-4 py-2 text-xs gap-2",
  md: "px-6 py-3 text-sm gap-2",
  lg: "px-8 py-3 text-base gap-3",
};

export function BrandButton({
  children,
  href,
  onClick,
  variant = "primary",
  surface = "light",
  size = "md",
  disabled = false,
  className,
  external,
  prefetch,
}: BrandButtonProps) {
  const base = cn(
    // Layout
    "inline-flex min-h-11 items-center justify-center font-bold",
    // Gate nowrap: long German CTAs (+ arrow + lg padding) could exceed a ~320px
    // column and leak a horizontal scrollbar. Wrap on phones, nowrap from sm up.
    "select-none max-w-full whitespace-normal text-center sm:whitespace-nowrap",
    // Shape: the site's button, 6px radius, flat
    "rounded-md border",
    // Transition
    "transition-[background-color,border-color,color,opacity] duration-150 motion-reduce:transition-none",
    sizeMap[size],
    // Disabled
    disabled && "pointer-events-none opacity-40",
  );

  const variants: Record<string, Record<string, string>> = {
    primary: {
      dark: cn(
        "border-mennige bg-mennige text-white",
        "hover:border-kupfer-dark hover:bg-kupfer-dark",
      ),
      light: cn(
        "border-brand-orange bg-brand-orange text-white",
        "hover:border-kupfer-dark hover:bg-kupfer-dark",
      ),
    },
    outline: {
      dark: cn(
        "border-border bg-background text-foreground",
        "hover:border-foreground hover:bg-card",
      ),
      light: cn(
        "border-border bg-background text-foreground",
        "hover:border-foreground hover:bg-card",
      ),
    },
    ghost: {
      dark: cn(
        "border-transparent bg-transparent text-muted-foreground",
        "hover:text-foreground hover:underline underline-offset-4",
      ),
      light: cn(
        "border-transparent bg-transparent text-muted-foreground",
        "hover:text-foreground hover:underline underline-offset-4",
      ),
    },
  };

  const classes = cn(base, variants[variant][surface], className);

  if (href && disabled) {
    return (
      <span className={classes} aria-disabled="true">
        {children}
      </span>
    );
  }

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        prefetch={prefetch}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={classes}
    >
      {children}
    </button>
  );
}
