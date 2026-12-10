"use client";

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
import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  type Journey,
  levelProgress,
  type Quest,
  useJourney,
  useMarkBadgesSeen,
} from "@/lib/ai/journey";
import { Button } from "../Button";
import { Pill } from "../Chip";
import { cx } from "../cx";
import { EmptyState, InlineAlert, Skeleton } from "../feedback";
import { PageHeader } from "../PageHeader";

const QUEST_ICON: Record<string, LucideIcon> = {
  profile: UserRound,
  plan_chosen: MapIcon,
  documents: FolderLock,
  german_b1: Languages,
  german_b2: Trophy,
  training_place: Briefcase,
  ready: Rocket,
};

function LevelMedal({ journey }: { journey: Journey }) {
  const percent = levelProgress(journey);
  return (
    <section
      aria-label="Your level"
      className="mb-8 flex flex-col items-center gap-5 rounded-r-md border border-accent/30 bg-accent-bg p-6 sm:flex-row sm:items-center"
    >
      <div className="flex size-24 shrink-0 flex-col items-center justify-center rounded-full bg-gradient-to-br from-brand-blue to-accent text-white shadow-e1">
        <span className="text-caption font-semibold uppercase opacity-80">Level</span>
        <span className="font-display text-metric-xl leading-none tabular-nums">
          {journey.level}
        </span>
      </div>
      <div className="min-w-0 flex-1 text-center sm:text-left">
        <p className="font-display text-h2 text-ink">{journey.level_name}</p>
        <p className="mt-1 text-body-s text-muted">
          <span className="text-metric-s tabular-nums text-ink">{journey.xp}</span> XP earned
          {journey.next_level_xp !== null && (
            <> · {journey.next_level_xp - journey.xp} XP to the next level</>
          )}
        </p>
        <div
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={`${percent}% to the next level`}
          className="mt-3 h-2 overflow-hidden rounded-full bg-surface"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-blue to-accent"
            style={{ width: `${percent}%`, transition: "width 500ms ease" }}
          />
        </div>
      </div>
    </section>
  );
}

function QuestCard({ quest, hero }: { quest: Quest; hero?: boolean }) {
  const Icon = QUEST_ICON[quest.code] ?? Sparkles;
  const done = quest.status === "done";
  const locked = quest.status === "locked";
  return (
    <article
      className={cx(
        "flex items-start gap-4 rounded-r-md border p-4",
        done && "border-line bg-sunken/40",
        locked && "border-line bg-surface opacity-70",
        !done && !locked && (hero ? "border-accent/40 bg-accent-bg" : "border-line bg-surface"),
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
          {hero && !done && <Pill tone="accent">Hardest gate</Pill>}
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
      <InlineAlert
        tone="danger"
        title="We couldn't load your journey."
        action={
          <Button size="sm" variant="secondary" onClick={() => void journey.refetch()}>
            Try again
          </Button>
        }
      >
        Check your connection. Nothing you&apos;ve earned is lost.
      </InlineAlert>
    );
  }

  const active = data.quests.filter((q) => q.status === "active");
  const locked = data.quests.filter((q) => q.status === "locked");
  const done = data.quests.filter((q) => q.status === "done");

  return (
    <>
      <PageHeader
        eyebrow="Your journey"
        title="Level up to Germany"
        lead="Every step to your move earns XP and a badge. Reaching German B2 is the big one — clear it and the Ausbildung and nursing routes open up."
      />

      {data.new_badges.length > 0 && (
        <InlineAlert tone="success" title="New badge unlocked!" className="mb-6">
          You just earned{" "}
          {data.new_badges.length === 1 ? "a badge" : `${data.new_badges.length} badges`}. Keep
          going.
        </InlineAlert>
      )}

      <LevelMedal journey={data} />

      {data.badges.length > 0 && (
        <section aria-labelledby="badges-heading" className="mb-8">
          <h2 id="badges-heading" className="mb-3 font-display text-h3 text-ink">
            Badges earned
          </h2>
          <ul className="flex flex-wrap gap-2">
            {data.badges.map((badge) => (
              <li key={badge.code}>
                <Pill tone="success" icon={<Trophy aria-hidden className="size-3.5" />}>
                  {badge.title}
                </Pill>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="quests-heading">
        <h2 id="quests-heading" className="mb-3 font-display text-h3 text-ink">
          Your quests
        </h2>
        {active.length > 0 ? (
          <ul className="space-y-3">
            {active.map((quest) => (
              <li key={quest.code}>
                <QuestCard quest={quest} hero={quest.code === "german_b2"} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={<Rocket />} title="Every quest is done — you're application-ready">
            There&apos;s nothing left on your journey. Head to your plan to apply.
          </EmptyState>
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
