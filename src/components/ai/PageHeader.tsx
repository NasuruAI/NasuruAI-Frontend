/**
 * The standard page intro across the signed-in app (web.md §2): a quiet
 * overline, a display-face title, an optional lead, and a right-aligned slot
 * for the page's primary actions. Every section uses this so headings line up
 * and read as one product — the pattern each page used to hand-roll.
 */
import { cx } from "./cx";

export function PageHeader({
  eyebrow,
  title,
  lead,
  actions,
  className,
}: {
  /** Small uppercase label above the title, e.g. the section name. */
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lead?: React.ReactNode;
  /** Buttons/links for this page; wraps beneath the title on narrow screens. */
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cx("mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4", className)}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-deep uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 font-display text-h1 text-balance text-ink">{title}</h1>
        {lead && <p className="mt-2 max-w-2xl text-body-l leading-relaxed text-muted">{lead}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
