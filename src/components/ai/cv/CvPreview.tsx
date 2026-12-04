"use client";

import { Maximize2 } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";
import type { CoverLetterContent, CvContent, SectionKey } from "@/lib/ai/cv";
import { cx } from "../cx";

/** The two renders of a page: snug in the side panel, roomier in the dialog. */
type PreviewSize = "panel" | "full";
const PAGE_TEXT: Record<PreviewSize, string> = {
  panel: "text-[0.8rem]",
  full: "text-[1.02rem]",
};

/** US and Canada use Letter; every other format (per apps.answerpacks.documents.FORMATS) is A4. */
const LETTER_FORMATS = new Set(["us", "ca"]);
const paperFor = (format: string) => (LETTER_FORMATS.has(format) ? "letter" : "A4");
/** Height : width, so the page's proportions are right even though it just grows downward. */
const ASPECT: Record<string, number> = { A4: 1.4142, letter: 1.2941 };

const HEADING =
  "mb-0.5 border-b border-line-strong pb-0.5 text-[0.85em] font-bold uppercase tracking-wide";

function Bullets({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="mt-1 list-disc space-y-0.5 pl-4">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

function CvSection({ section, content }: { section: SectionKey; content: CvContent }) {
  const heading = content.headings[section === "summary" ? "profile" : section];
  switch (section) {
    case "summary":
      return content.summary ? (
        <section>
          <h3 className={HEADING}>{heading}</h3>
          <p>{content.summary}</p>
        </section>
      ) : null;
    case "experience":
      return content.experience.length ? (
        <section>
          <h3 className={HEADING}>{heading}</h3>
          <div className="space-y-2.5">
            {content.experience.map((role, index) => (
              <div key={index} className={content.tabular ? "flex gap-3" : undefined}>
                {content.tabular && (
                  <p className="w-20 shrink-0 text-[0.65em] text-muted">{role.dates}</p>
                )}
                <div className="flex-1">
                  <div
                    className={
                      content.tabular ? undefined : "flex items-baseline justify-between gap-3"
                    }
                  >
                    <p className="font-semibold">
                      {role.title}, {role.employer}
                    </p>
                    {!content.tabular && (
                      <p className="shrink-0 text-[0.85em] text-muted">{role.dates}</p>
                    )}
                  </div>
                  {role.place && <p className="text-[0.85em] text-muted">{role.place}</p>}
                  <Bullets items={role.bullets.filter((b) => b.included).map((b) => b.text)} />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null;
    case "education":
      return content.education.length ? (
        <section>
          <h3 className={HEADING}>{heading}</h3>
          <div className="space-y-1.5">
            {content.education.map((item, index) => (
              <div key={index} className="flex items-baseline justify-between gap-3">
                <div>
                  <p className="font-semibold">{item.qualification}</p>
                  <p className="text-[0.85em] text-muted">
                    {[item.institution, item.detail].filter(Boolean).join(", ")}
                  </p>
                </div>
                <p className="shrink-0 text-[0.85em] text-muted">{item.dates}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null;
    case "skills":
      return content.skills.length ? (
        <section>
          <h3 className={HEADING}>{heading}</h3>
          <p>{content.skills.join(", ")}</p>
        </section>
      ) : null;
    case "certifications":
      return content.certifications.length ? (
        <section>
          <h3 className={HEADING}>{heading}</h3>
          <Bullets items={content.certifications} />
        </section>
      ) : null;
    case "languages":
      return content.languages.length ? (
        <section>
          <h3 className={HEADING}>{heading}</h3>
          <p>{content.languages.join(", ")}</p>
        </section>
      ) : null;
    default:
      return null;
  }
}

function Page({
  paper,
  size = "panel",
  children,
}: {
  paper: string;
  size?: PreviewSize;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cx(
        "mx-auto w-full max-w-[46rem] space-y-3 rounded-sm border border-line bg-surface p-[6%] leading-snug text-ink shadow-e2",
        PAGE_TEXT[size],
      )}
      style={{ minHeight: `${(ASPECT[paper] ?? ASPECT.A4) * 100}%` }}
    >
      {children}
    </div>
  );
}

export function CvPagePreview({ content, size }: { content: CvContent; size?: PreviewSize }) {
  return (
    <Page paper={paperFor(content.format)} size={size}>
      <header>
        {content.format === "de" && (
          <p className="text-[0.75em] font-semibold tracking-wide text-muted uppercase">
            {content.title}
          </p>
        )}
        <p className="text-[1.4em] font-bold">{content.name}</p>
        <p className="text-[0.85em] text-muted">{content.contact.join("  ·  ")}</p>
      </header>
      {content.personal.length > 0 && (
        <section>
          <h3 className={HEADING}>{content.headings.personal}</h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
            {content.personal.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {content.section_order.map((section) => (
        <CvSection key={section} section={section} content={content} />
      ))}
      {content.place_and_date && (
        <p className="pt-4 text-[0.85em]">
          {content.place_and_date}
          <br />
          <br />
          {content.name}
        </p>
      )}
    </Page>
  );
}

export function LetterPagePreview({
  content,
  size,
}: {
  content: CoverLetterContent;
  size?: PreviewSize;
}) {
  return (
    <Page paper={paperFor(content.format)} size={size}>
      <p className="text-[1.2em] font-bold">{content.name}</p>
      <p className="text-[0.85em] text-muted">{content.contact.join("  ·  ")}</p>
      <p className="pt-3 text-[0.85em]">{content.date}</p>
      <p>{content.recipient}</p>
      <p className="font-semibold">{content.subject}</p>
      <p>{content.salutation}</p>
      {content.paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
      <p className="pt-2">
        {content.closing}
        <br />
        <br />
        {content.name}
      </p>
    </Page>
  );
}

/**
 * The live A4/Letter preview (web.md §9): true page width, grows with the
 * content. Page breaks aren't simulated — the exported PDF is the one place
 * pagination is exact, so `pages`/`overLength` (the same figures the PDF was
 * fitted against) carry that signal instead.
 */
function PagePreview({
  content,
  size,
}: {
  content: CvContent | CoverLetterContent;
  size?: PreviewSize;
}) {
  return content.kind === "cv" ? (
    <CvPagePreview content={content} size={size} />
  ) : (
    <LetterPagePreview content={content} size={size} />
  );
}

export function CvPreview({
  content,
  pages,
  overLength,
  title,
  actions,
}: {
  content: CvContent | CoverLetterContent;
  pages: number | null;
  overLength: boolean;
  /** Dialog heading when expanded (e.g. "Master CV"). */
  title?: string;
  /** Optional controls (e.g. download) shown in the expanded view. */
  actions?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pageLabel = pages ? `${pages} page${pages === 1 ? "" : "s"}` : "Preview";

  return (
    <div className="sticky top-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className={cx("text-body-s", overLength ? "font-semibold text-warning" : "text-muted")}>
          {pageLabel}
          {overLength && " — longer than usual for this format"}
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-r-md px-2 py-1 text-caption font-semibold text-accent transition hover:bg-brand-blue-soft focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-hidden"
        >
          <Maximize2 aria-hidden className="size-3.5" />
          Expand
        </button>
      </div>

      {/* The live, grows-downward preview that sits beside the editor. A
          full-cover overlay button opens the dialog — kept a sibling of the
          page (not its parent) so the page's own headings and lists stay valid
          markup rather than being nested inside a button. */}
      <div className="group relative rounded-r-lg bg-sunken p-4">
        <PagePreview content={content} />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Expand preview"
          className="absolute inset-0 flex cursor-zoom-in items-start justify-center rounded-r-lg focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-hidden"
        >
          <span className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1.5 text-caption font-semibold text-surface opacity-0 shadow-e2 transition group-hover:opacity-100 group-focus-within:opacity-100">
            <Maximize2 aria-hidden className="size-3.5" />
            Expand
          </span>
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex max-h-[94vh] w-[96vw] max-w-[60rem] flex-col gap-4 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 pr-8">
            <div>
              <DialogTitle>{title ?? "Preview"}</DialogTitle>
              <DialogDescription>
                {pageLabel}
                {overLength && " — longer than usual for this format"}
              </DialogDescription>
            </div>
            {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto rounded-r-lg bg-sunken p-4 sm:p-6">
            <PagePreview content={content} size="full" />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
