"use client";

import Link from "next/link";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  ErrorToast,
} from "@/components/shadcn/ui/alert";
import { Badge } from "@/components/shadcn/ui/badge";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import {
  ArrowUpRight,
  Clock,
  Coins,
  ExternalLink,
  GraduationCap,
  Languages,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trophy,
  Wallet,
} from "lucide-react";
import { AUSBILDUNG_COUNTRY, orderedForBoard, useAusbildungPrograms } from "@/lib/ai/ausbildung";
import { useJobOfferGuide } from "@/lib/ai/jobs";
import { useMe } from "@/lib/ai/shell";
import type { ProgrammeResult } from "@/lib/ai/study";
import { ADMISSIBLE_PILL } from "@/lib/ai/study";
import { PageHeader } from "../PageHeader";
import { COUNTRY_NAMES } from "../Flag";
import { ProgrammeCard } from "../evidence/cards";
import { SourceLine } from "../evidence";

/** The Make it in Germany vocational-training page, behind every figure here. */
const MIIG = {
  name: "Make it in Germany: Vocational training",
  url: "https://www.make-it-in-germany.com/en/visa-residence/types/vocational-training",
};

const FACTS = [
  { icon: Coins, label: "Paid every month", detail: "You earn a training salary while you learn." },
  {
    icon: Wallet,
    label: "No tuition",
    detail: "The employer trains you; you don't pay for the place.",
  },
  { icon: Clock, label: "About 3 years", detail: "To a recognised German qualification." },
  {
    icon: TrendingUp,
    label: "Leads to skilled work",
    detail: "Then a residence permit and a path to settlement.",
  },
];

function ProgrammeGridCard({ programme }: { programme: ProgrammeResult }) {
  return (
    <ProgrammeCard
      name={programme.name}
      institution={programme.institution.name}
      city={programme.institution.city || "Across Germany"}
      totalNaira={Number(programme.cost.after_scholarships_ngn)}
      admissible={ADMISSIBLE_PILL[programme.admissibility]}
      deadline={programme.next_intake?.deadline ?? undefined}
      recommended={programme.recommended}
      trainingPay={programme.training_pay || undefined}
      germanLevel={programme.german_level || undefined}
      href={`/ai/study/${programme.id}`}
    />
  );
}

/** /ai/jobs/ausbildung — the German vocational-training board in the Job Portal. */
export function AusbildungView() {
  const me = useMe();
  const programmes = useAusbildungPrograms();
  const guide = useJobOfferGuide(AUSBILDUNG_COUNTRY);

  const destination = me.data?.destination;
  const notGermany = Boolean(destination) && destination !== AUSBILDUNG_COUNTRY;

  const results = orderedForBoard(programmes.data?.results ?? []);
  const recommended = results.find((programme) => programme.recommended);
  const rest = results.filter((programme) => programme !== recommended);
  const portals = guide.data?.portals ?? [];

  return (
    <>
      <PageHeader
        eyebrow="Find work"
        title="Ausbildung: get paid to train in Germany"
        lead="Dual vocational training — a German employer pays you while you learn a trade. The one real gate is German at B2."
      />

      {notGermany && (
        <Alert className="mb-5">
          <AlertTitle>Ausbildung is a route to Germany</AlertTitle>
          <AlertDescription>
            You&apos;re set to {COUNTRY_NAMES[destination!] ?? destination}. These training places
            are in Germany; switch your destination to plan the rest of the move around them.
          </AlertDescription>
        </Alert>
      )}

      {/* Why Ausbildung — the hook, in four facts. */}
      <section
        aria-label="Why Ausbildung"
        className="overflow-hidden rounded-r-lg border border-brand-blue-soft bg-brand-blue-soft/40 p-5 shadow-e1"
      >
        <div className="flex items-start gap-3">
          <GraduationCap aria-hidden className="mt-0.5 size-6 shrink-0 text-brand-blue-deep" />
          <div>
            <h2 className="font-display text-h3 text-ink">
              Train for a job that&apos;s short of people — and get paid for it
            </h2>
            <p className="mt-1 max-w-2xl text-body-s text-muted">
              Nursing, trades and technical fields across Germany take on trainees from abroad. You
              sign a training contract, draw a monthly salary, and qualify in a recognised
              occupation.
            </p>
          </div>
        </div>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map((fact) => (
            <div key={fact.label} className="rounded-r-md border border-line bg-surface p-3">
              <dt className="flex items-center gap-2 text-body-s font-semibold text-ink">
                <fact.icon aria-hidden className="size-4 text-brand-blue-deep" />
                {fact.label}
              </dt>
              <dd className="mt-1 text-caption text-muted">{fact.detail}</dd>
            </div>
          ))}
        </dl>
        <SourceLine source={MIIG} className="mt-3" />
      </section>

      {/* The gate: German at B2, linked to the gamified Journey. */}
      <section
        aria-label="The German requirement"
        className="mt-5 flex flex-col gap-4 rounded-r-lg border border-accent/40 bg-accent-soft/40 p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <Languages aria-hidden className="mt-0.5 size-6 shrink-0 text-accent" />
          <div>
            <h2 className="font-display text-h3 text-ink">One gate: German at B2</h2>
            <p className="mt-1 max-w-2xl text-body-s text-muted">
              Nursing and most Ausbildung schools need German at CEFR B2 (a Goethe or telc
              certificate proves it); a few trades start at B1. It&apos;s the hardest step, so start
              the language early — your Journey tracks it from A1 to B2.
            </p>
          </div>
        </div>
        <Button asChild variant="outline" className="shrink-0">
          <Link href="/ai/journey">
            <Trophy aria-hidden className="size-4" />
            Track German in your Journey
          </Link>
        </Button>
      </section>

      {programmes.isPending ? (
        <div className="mt-8 space-y-3" aria-busy="true" aria-label="Loading training places">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      ) : programmes.isError ? (
        <>
          <ErrorToast title="We couldn't load training places." />
          <Alert variant="danger" className="mt-8">
            <AlertTitle>{"We couldn't load training places."}</AlertTitle>
            <AlertAction>
              <Button asChild variant="outline" size="sm">
                <Link href="/ai/jobs/ausbildung">Reload</Link>
              </Button>
            </AlertAction>
          </Alert>
        </>
      ) : !results.length ? (
        <div className="mt-8">
          <Empty>
            <EmptyMedia>
              <GraduationCap />
            </EmptyMedia>
            <EmptyTitle>No training places loaded yet</EmptyTitle>
            <EmptyDescription>
              Our curated Ausbildung set isn&apos;t in yet. Use the official portals below to search
              in the meantime.
            </EmptyDescription>
          </Empty>
        </div>
      ) : (
        <>
          {recommended && (
            <section aria-label="Recommended pick" className="mt-8">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles aria-hidden className="size-5 text-accent" />
                <h2 className="font-display text-h3 text-ink">Recommended for Nigerians</h2>
                <Badge variant="accent">Best shot</Badge>
              </div>
              <p className="mb-3 max-w-2xl text-body-s text-muted">
                Nursing (Pflegefachkraft) is in acute shortage, pays the most while you train, and
                leads straight to skilled work.
              </p>
              <ProgrammeGridCard programme={recommended} />
            </section>
          )}

          {rest.length > 0 && (
            <section aria-label="Other in-demand trades" className="mt-8">
              <h2 className="mb-3 font-display text-h3 text-ink">Other in-demand trades</h2>
              <ol className="grid gap-3 sm:grid-cols-2">
                {rest.map((programme) => (
                  <li key={programme.id}>
                    <ProgrammeGridCard programme={programme} />
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}

      {/* Where the real openings are — we don't invent vacancies. */}
      <section
        aria-label="Where to find real training places"
        className="mt-10 rounded-r-lg border border-line bg-surface p-5 shadow-e1"
      >
        <div className="flex items-start gap-3">
          <ShieldCheck aria-hidden className="mt-0.5 size-6 shrink-0 text-success" />
          <div>
            <h2 className="font-display text-h3 text-ink">Find a real training place</h2>
            <p className="mt-1 max-w-2xl text-body-s text-muted">
              We don&apos;t list individual Ausbildung vacancies yet — these official portals do. A
              genuine training place <strong className="text-ink">pays you</strong>; never pay an
              employer, school or &ldquo;agent&rdquo; for one.
            </p>
          </div>
        </div>
        {portals.length > 0 && (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {portals.map((portal) => (
              <li key={portal.url}>
                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-2 rounded-r-md border border-line bg-sunken px-3 py-2.5 text-body-s font-semibold text-ink transition-colors hover:border-brand-blue-soft hover:text-brand-blue-deep"
                >
                  <span className="min-w-0 truncate">{portal.name}</span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 shrink-0 text-muted group-hover:text-brand-blue-deep"
                  />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-caption text-subtle">
          Checked an offer already?{" "}
          <Button asChild variant="tertiary" size="sm">
            <Link href="/ai/check-offer">
              <ExternalLink aria-hidden className="size-3.5" />
              Run it through the offer checker
            </Link>
          </Button>
        </p>
      </section>
    </>
  );
}
