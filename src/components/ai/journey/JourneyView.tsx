"use client";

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
  ArrowRight,
  Briefcase,
  Check,
  FolderLock,
  Languages,
  Lock,
  Map as MapIcon,
  Rocket,
  Sparkles,
  Trophy,
  type LucideIcon,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  type Journey,
  levelProgress,
  type Quest,
  useJourney,
  useMarkBadgesSeen,
} from "@/lib/ai/journey";
import { cx } from "../cx";

/** An aspirational "moving abroad" image for the journey hero backdrop. */
const JOURNEY_PHOTO =
  "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=70";

const QUEST_ICON: Record<string, LucideIcon> = {
  profile: UserRound,
  plan_chosen: MapIcon,
  documents: FolderLock,
  german_b1: Languages,
  german_b2: Trophy,
  training_place: Briefcase,
  ready: Rocket,
};

/** The journey hero: an immersive banner with the level medal, name, XP and a
 * progress bar — the profile header of the whole quest line. */
function JourneyHero({ journey }: { journey: Journey }) {
  const percent = levelProgress(journey);
  const toNext = journey.next_level_xp !== null ? journey.next_level_xp - journey.xp : null;
  return (
    <section
      aria-label="Your level"
      className="relative mb-6 overflow-hidden rounded-r-lg shadow-e2"
    >
      <Image
        src={JOURNEY_PHOTO}
        alt=""
        fill
        sizes="(min-width: 1024px) 60rem, 100vw"
        className="object-cover"
        priority
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-br from-ink via-brand-blue-deep/90 to-accent/85"
      />
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-blue via-accent to-brand-gold"
      />
      <div className="relative p-6 text-ink-inverse sm:p-8">
        <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-on-ink uppercase">
          Your journey
        </p>
        <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <div className="relative grid size-24 shrink-0 place-items-center rounded-full bg-ink-inverse/10 ring-2 ring-brand-gold-on-ink/60 backdrop-blur-sm">
            <span className="text-caption font-bold tracking-wide uppercase opacity-80">Level</span>
            <span className="font-display text-metric-xl leading-none tabular-nums">
              {journey.level}
            </span>
          </div>
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <h1 className="font-display text-display-l text-balance">{journey.level_name}</h1>
            <p className="mt-1 text-body text-ink-inverse/80">
              <span className="font-bold text-ink-inverse tabular-nums">{journey.xp}</span> XP
              earned
              {toNext !== null && <> · {toNext} XP to go</>}
            </p>
            <div
              role="meter"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-label={`${percent}% to the next level`}
              className="mt-3 h-2.5 overflow-hidden rounded-full bg-ink-inverse/20"
            >
              <div
                className="h-full rounded-full bg-brand-gold-on-ink"
                style={{ width: `${percent}%`, transition: "width 500ms ease" }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** One headline number about the journey, in a compact tile. */
function StatTile({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-r-lg border border-line bg-surface p-4 text-center shadow-e1">
      <p className="font-display text-metric-l tabular-nums text-ink">{value}</p>
      <p className="mt-0.5 text-caption text-muted">{label}</p>
    </div>
  );
}

function QuestCard({ quest, hero }: { quest: Quest; hero?: boolean }) {
  const Icon = QUEST_ICON[quest.code] ?? Sparkles;
  const done = quest.status === "done";
  const locked = quest.status === "locked";
  return (
    <article
      className={cx(
        "flex items-start gap-4 rounded-r-lg border p-4 shadow-e1 sm:p-5",
        done && "border-line bg-sunken/40",
        locked && "border-line bg-surface opacity-70",
        !done &&
          !locked &&
          (hero ? "border-accent/40 bg-accent-bg ring-1 ring-accent/20" : "border-line bg-surface"),
      )}
    >
      <span
        className={cx(
          "flex size-10 shrink-0 items-center justify-center rounded-full",
          done
            ? "bg-success text-on-success"
            : locked
              ? "bg-sunken text-muted"
              : "bg-accent text-on-accent",
        )}
      >
        {done ? (
          <Check aria-hidden className="size-5" />
        ) : locked ? (
          <Lock aria-hidden className="size-4" />
        ) : (
          <Icon aria-hidden className="size-5" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-ink">{quest.title}</h3>
          <span className="text-caption font-semibold text-accent tabular-nums">
            +{quest.xp} XP
          </span>
          {hero && !done && <Badge variant="accent">The big one</Badge>}
        </div>
        <p className="mt-1 text-body-s text-muted">{quest.why}</p>
        {done ? (
          <p className="mt-2 flex items-center gap-1.5 text-body-s font-semibold text-success">
            <Trophy aria-hidden className="size-3.5" /> {quest.badge} earned
          </p>
        ) : locked ? (
          <p className="mt-2 text-body-s text-subtle">Unlocks once you clear the step before it.</p>
        ) : (
          quest.href && (
            <Link
              href={quest.href}
              className="mt-2 inline-flex items-center gap-1 text-body-s font-semibold text-accent hover:underline"
            >
              {hero ? "Work on it" : "Do this"} <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          )
        )}
      </div>
    </article>
  );
}

export function JourneyView() {
  const journey = useJourney();
  const markSeen = useMarkBadgesSeen();
  const celebrated = useRef(false);

  const data = journey.data;
  useEffect(() => {
    if (data && data.new_badges.length > 0 && !celebrated.current) {
      celebrated.current = true;
      markSeen.mutate();
    }
  }, [data, markSeen]);

  if (journey.isPending) {
    return (
      <div aria-busy="true" aria-label="Loading your journey" className="space-y-4">
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }
  if (journey.isError || !data) {
    return (
      <>
        <ErrorToast title="We couldn't load your journey.">
          Check your connection. Nothing you&apos;ve earned is lost.
        </ErrorToast>
        <Alert variant="danger">
          <AlertTitle>{"We couldn't load your journey."}</AlertTitle>
          <AlertDescription>
            Check your connection. Nothing you&apos;ve earned is lost.
          </AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={() => void journey.refetch()}>
              Try again
            </Button>
          </AlertAction>
        </Alert>
      </>
    );
  }

  const active = data.quests.filter((q) => q.status === "active");
  const locked = data.quests.filter((q) => q.status === "locked");
  const done = data.quests.filter((q) => q.status === "done");
  const total = data.quests.length;

  return (
    <>
      {data.new_badges.length > 0 && (
        <Alert variant="success" className="mb-6">
          <AlertTitle>New badge unlocked!</AlertTitle>
          <AlertDescription>
            You just earned{" "}
            {data.new_badges.length === 1 ? "a badge" : `${data.new_badges.length} badges`}.
            That&apos;s real progress toward your move.
          </AlertDescription>
        </Alert>
      )}

      <JourneyHero journey={data} />

      <div className="mb-8 grid grid-cols-3 gap-3">
        <StatTile value={`${done.length}/${total}`} label="Quests cleared" />
        <StatTile value={data.badges.length} label="Badges won" />
        <StatTile value={data.xp} label="XP earned" />
      </div>

      {data.badges.length > 0 && (
        <section aria-labelledby="badges-heading" className="mb-8">
          <h2 id="badges-heading" className="mb-3 font-display text-h3 text-ink">
            Your badge shelf
          </h2>
          <ul className="flex flex-wrap gap-2">
            {data.badges.map((badge) => (
              <li key={badge.code}>
                <Badge variant="success">
                  <Trophy aria-hidden className="size-3.5" />
                  {badge.title}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="quests-heading">
        <h2 id="quests-heading" className="font-display text-h3 text-ink">
          What&apos;s next
        </h2>
        <p className="mt-1 mb-4 max-w-2xl text-body-s text-muted">
          Every step toward your move earns XP and a badge. German B2 is the big one — clear it and
          the Ausbildung and nursing routes open up.
        </p>
        {active.length > 0 ? (
          <ul className="space-y-3">
            {active.map((quest) => (
              <li key={quest.code}>
                <QuestCard quest={quest} hero={quest.code === "german_b2"} />
              </li>
            ))}
          </ul>
        ) : (
          <Empty>
            <EmptyMedia>
              <Rocket />
            </EmptyMedia>
            <EmptyTitle>{"Every quest is done — you're application-ready"}</EmptyTitle>
            <EmptyDescription>
              There&apos;s nothing left on your journey. Head to your plan to apply.
            </EmptyDescription>
          </Empty>
        )}

        {locked.length > 0 && (
          <ul className="mt-3 space-y-3">
            {locked.map((quest) => (
              <li key={quest.code}>
                <QuestCard quest={quest} hero={quest.code === "german_b2"} />
              </li>
            ))}
          </ul>
        )}

        {done.length > 0 && (
          <details className="mt-4 rounded-r-md border border-line">
            <summary className="cursor-pointer px-4 py-3 text-body-s font-semibold text-muted">
              Completed ({done.length})
            </summary>
            <ul className="space-y-3 p-4 pt-0">
              {done.map((quest) => (
                <li key={quest.code}>
                  <QuestCard quest={quest} />
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>
    </>
  );
}
