import Link from "next/link";
import { Children, type ReactNode } from "react";
import { ArrowRightIcon, ArrowUpRightIcon } from "../icons/InterfaceIcons";

type CalloutKind = "note" | "tip" | "warn" | "bug";

const CALLOUT_META: Readonly<
  Record<CalloutKind, { label: string; border: string; accent: string }>
> = {
  note: { label: "Note", border: "border-white/30", accent: "text-white" },
  tip: { label: "Tip", border: "border-emerald-400/60", accent: "text-emerald-300" },
  warn: { label: "Warning", border: "border-amber-400/60", accent: "text-amber-300" },
  bug: { label: "Gotcha", border: "border-red-400/60", accent: "text-red-300" },
};

export function Callout({
  type = "note",
  title,
  children,
}: {
  type?: CalloutKind;
  title?: string;
  children: ReactNode;
}) {
  const meta = CALLOUT_META[type] ?? CALLOUT_META.note;

  return (
    <aside
      className={`my-5 border border-white/16 border-l-2 ${meta.border} bg-[#080808] px-4 py-3.5 sm:my-6 sm:px-5 sm:py-4`}
    >
      <p
        className={`m-0 text-xs font-semibold uppercase tracking-[.06em] ${meta.accent}`}
      >
        {title ?? meta.label}
      </p>
      <div className="mt-2 text-sm leading-[1.65] text-[#d4d4d4] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
        {children}
      </div>
    </aside>
  );
}

export function Steps({ children }: { children: ReactNode }) {
  return (
    <div className="my-6 border-l border-white/20 pl-5 sm:my-8 sm:pl-6 space-y-6">
      {children}
    </div>
  );
}

export function Step({
  number,
  title,
  children,
}: {
  number?: string | number;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <div className="flex items-baseline gap-2.5">
        {number !== undefined && (
          <span className="text-xs font-semibold uppercase tracking-[.06em] text-[#8a8a8a]">
            {String(number).padStart(2, "0")}
          </span>
        )}
        <h3 className="m-0 text-base font-semibold tracking-[-.02em] text-white sm:text-lg">
          {title}
        </h3>
      </div>
      <div className="mt-2 text-sm leading-[1.65] text-[#d4d4d4] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
        {children}
      </div>
    </div>
  );
}

export function Compare({
  leftTitle = "Before",
  rightTitle = "After",
  left,
  right,
  children,
}: {
  leftTitle?: string;
  rightTitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  children?: ReactNode;
}) {
  const childPair = children ? Children.toArray(children) : [];
  const leftSlot = left ?? childPair[0] ?? null;
  const rightSlot = right ?? childPair[1] ?? null;

  return (
    <div className="my-6 grid grid-cols-1 divide-y divide-white/16 border border-white/16 bg-[#080808] sm:my-8 md:grid-cols-2 md:divide-x md:divide-y-0">
      <div className="p-4 sm:p-5">
        <p className="m-0 border-b border-white/12 pb-2 text-xs font-semibold uppercase tracking-[.06em] text-[#8a8a8a]">
          {leftTitle}
        </p>
        <div className="mt-3 text-sm leading-[1.6] text-[#d4d4d4] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
          {leftSlot}
        </div>
      </div>
      <div className="p-4 sm:p-5">
        <p className="m-0 border-b border-white/12 pb-2 text-xs font-semibold uppercase tracking-[.06em] text-white">
          {rightTitle}
        </p>
        <div className="mt-3 text-sm leading-[1.6] text-[#d4d4d4] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
          {rightSlot}
        </div>
      </div>
    </div>
  );
}

export function LinkCard({
  title,
  description,
  href,
  badge,
}: {
  title: string;
  description?: string;
  href: string;
  badge?: string;
}) {
  const isExternal = /^https?:\/\//i.test(href);
  const className =
    "group my-5 block border border-white/16 bg-[#080808] p-4 no-underline transition-colors hover:border-white/40 hover:bg-[#0d0d0d] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 sm:my-6 sm:p-5";

  const body = (
    <>
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {badge && (
            <span className="border border-white/25 px-2 py-0.5 text-xs font-semibold uppercase tracking-[.06em] text-white">
              {badge}
            </span>
          )}
          <span className="font-display text-base font-semibold tracking-[-.02em] text-white">
            {title}
          </span>
        </div>
        <span
          className="text-sm text-[#8a8a8a] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
        >
          {isExternal ? <ArrowUpRightIcon /> : <ArrowRightIcon />}
        </span>
      </div>
      {description && (
        <p className="m-0 mt-2 text-sm leading-[1.55] text-[#aaa]">{description}</p>
      )}
    </>
  );

  return isExternal ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {body}
    </a>
  ) : (
    <Link href={href} className={className}>
      {body}
    </Link>
  );
}

/**
 * Compact link action pill accepting `label`, `href`/`link`, and optional custom `icon` SVG.
 * Renders cleanly without emojis and works standalone or grouped inside `<LinkRow>`.
 */
export function ActionLink({
  label,
  href,
  link,
  icon,
}: {
  label: string;
  href?: string;
  link?: string;
  icon?: ReactNode;
}) {
  const target = href ?? link;
  if (!target) {
    throw new Error(`[ActionLink] Missing \`href\` or \`link\` prop for "${label}".`);
  }

  const isExternal = /^https?:\/\//i.test(target);
  const className =
    "group inline-flex min-h-9 items-center gap-2 shrink-0 whitespace-nowrap border border-white/20 bg-[#080808] px-3 py-1.5 text-xs font-semibold uppercase tracking-[.06em] text-[#e5e5e5] no-underline transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2";

  const content = (
    <>
      {icon && (
        <span
          aria-hidden="true"
          className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center [&>svg]:h-full [&>svg]:w-full"
        >
          {icon}
        </span>
      )}
      <span>{label}</span>
      {!icon && (isExternal ?
        <svg xmlns="http://w3.org" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 3h6v6" />
          <path d="M10 14 21 3" />
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        </svg>
        : <svg xmlns="http://w3.org" width="18" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h18" />
          <path d="m16 5 7 7-7 7" />
        </svg>
      )}
    </>
  );

  return isExternal ? (
    <a href={target} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <Link href={target} className={className}>
      {content}
    </Link>
  );
}

/**
 * Single-row horizontal container for `<ActionLink />` pills placed directly above videos or media.
 */
export function LinkRow({ children }: { children: ReactNode }) {
  return (
    <nav
      aria-label="Related links"
      className="mt-5 mb-3 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-2.5 [&+figure]:mt-3 [&+section]:mt-3"
    >
      {children}
    </nav>
  );
}

/**
 * Two-column side-by-side layout pairing media with prose/lists.
 * Stacks vertically on mobile and trims child margins for crisp top alignment.
 */
export function MediaSplit({
  mediaWidth = "half",
  mediaSide = "left",
  align = "start",
  children,
}: {
  mediaWidth?: "narrow" | "half";
  mediaSide?: "left" | "right";
  align?: "start" | "center";
  children: ReactNode;
}) {
  const pair = Children.toArray(children).filter(Boolean);
  const leftSlot = pair[0] ?? null;
  const rightSlot = pair[1] ?? null;

  const gridCols =
    mediaWidth === "narrow"
      ? mediaSide === "right"
        ? "md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,19rem)]"
        : "md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]"
      : "md:grid-cols-2";
  const alignClass = align === "center" ? "md:items-center" : "md:items-start";
  const slotClass =
    "min-w-0 w-full [&_figure]:m-0 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0";

  return (
    <div
      className={`my-6 grid grid-cols-1 gap-5 sm:my-8 md:gap-7 ${gridCols} ${alignClass}`}
    >
      <div className={slotClass}>{leftSlot}</div>
      <div
        className={`${slotClass} ${mediaSide === "right" ? "md:justify-self-end" : ""}`}
      >
        {rightSlot}
      </div>
    </div>
  );
}
