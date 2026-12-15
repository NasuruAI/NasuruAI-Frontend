import { ArrowRight, Scale, ShieldCheck, Target } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How ranking works · Nasuru AI",
  description: "How Nasuru AI checks jobs, decides which to show, and ranks them for you.",
};

const CHECKS = [
  "The company exists and is active on its official register",
  "The employer is licensed to sponsor visas",
  "The job is posted on the employer's own site",
  "The salary meets the visa threshold",
  "No scam red flags in the posting",
];

const TIERS = [
  ["80 or more", "high trust."],
  ["60 to 79", "verified. Shown to everyone."],
  ["40 to 59", "caution. Shown only if you ask, with the warnings."],
  ["Below 40", "never shown."],
] as const;

const FIT = [
  ["Job title", "45 points", "against your work history and chosen occupation."],
  ["Skills", "40 points", "your confirmed skills found in the posting."],
  ["Salary", "15 points", "whether it clears the visa threshold."],
] as const;

/**
 * The ranking method, in plain words (principles A4, A6). Written from what
 * the API does (apps/jobs/checks.py and fit.py); the public, server-rendered
 * version with sources is web-build F16.
 */
export default function HowRankingWorksPage() {
  return (
    <div className="bg-canvas text-ink">
      <main id="main" className="mx-auto max-w-3xl px-4 py-12 lg:py-16">
        <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-deep uppercase">
          Our method
        </p>
        <h1 className="mt-3 font-display text-display-xl text-balance leading-[1.05]">
          How ranking works
        </h1>
        <p className="mt-4 max-w-2xl text-body-l leading-relaxed text-muted">
          Every job is checked before you see it, and every point of its ranking is explained.
        </p>

        <section className="mt-10 rounded-r-lg border border-line bg-surface p-6 shadow-e1 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-blue-soft text-accent">
              <ShieldCheck aria-hidden className="size-5" />
            </span>
            <h2 className="font-display text-h3">1. Can you trust it?</h2>
          </div>
          <p className="mt-4 text-body">Each job gets a trust score out of 100 from five checks:</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {CHECKS.map((check) => (
              <li
                key={check}
                className="flex items-start gap-2.5 rounded-xl bg-sunken p-3 text-body-s"
              >
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-gold" />
                {check}
              </li>
            ))}
          </ul>
          <dl className="mt-5 divide-y divide-line rounded-xl border border-line">
            {TIERS.map(([score, meaning]) => (
              <div key={score} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 p-3">
                <dt className="font-semibold tabular-nums">{score}:</dt>
                <dd className="text-body text-muted">{meaning}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-body-s leading-relaxed text-muted">
            We never drop jobs quietly: the job count always says how many were left out and why.
            After three independent scam reports, a job is hidden while our team checks it.
          </p>
        </section>

        <section className="mt-6 rounded-r-lg border border-line bg-surface p-6 shadow-e1 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-blue-soft text-accent">
              <Target aria-hidden className="size-5" />
            </span>
            <h2 className="font-display text-h3">2. How well does it fit you?</h2>
          </div>
          <p className="mt-4 text-body">
            Fit is worked out only from the details you confirmed, out of 100:
          </p>
          <ul className="mt-3 space-y-2">
            {FIT.map(([label, points, detail]) => (
              <li
                key={label}
                className="flex flex-wrap items-baseline gap-x-2 rounded-xl bg-sunken p-3 text-body"
              >
                <span className="font-semibold">{label},</span>
                <span className="font-semibold text-accent tabular-nums">{points}:</span>
                <span className="text-muted">{detail}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-body-s leading-relaxed text-muted">
            One job is left out entirely: one that needs German at B2 or above when your profile
            doesn&apos;t show it. Those are counted too.
          </p>
        </section>

        <section className="mt-6 rounded-r-lg border border-line bg-surface p-6 shadow-e1 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-gold-soft text-brand-gold-deep">
              <Scale aria-hidden className="size-5" />
            </span>
            <h2 className="font-display text-h3">3. What never changes the order</h2>
          </div>
          <p className="mt-4 text-body leading-relaxed">
            Some partners may pay us a commission. It never changes a job&apos;s trust score, its
            fit or its place in the list, and partner content is always labelled.
          </p>
        </section>

        <p className="mt-10">
          <Link
            href="/ai/jobs"
            className="inline-flex items-center gap-2 font-semibold text-accent transition-colors hover:text-accent-hover"
          >
            Back to jobs
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </p>
      </main>
    </div>
  );
}
