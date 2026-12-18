"use client";

/**
 * Profile (web.md §12 "/profile"): the confirmed facts the rules engine
 * sees, your occupation code, and how the questionnaire stands.
 */

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Progress } from "@/components/shadcn/ui/progress";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { Briefcase, FileSearch, MapPin, Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Combobox, type ComboboxOption } from "@/components/shadcn/ui/combobox";
import { COUNTRY_PHOTO } from "@/lib/ai/country-photos";
import { ApiError } from "@/lib/api";
import {
  type ProfileFact,
  searchOccupations,
  useFactAction,
  useFacts,
  useOccupation,
  useSetOccupation,
} from "@/lib/ai/onboarding";
import { useMe } from "@/lib/ai/shell";
import { FactCard } from "../evidence/cards";
import { COUNTRY_NAMES } from "../Flag";
import { factView, FactEditor, KIND_LABEL } from "../onboarding/facts";

const ORDER = ["work", "education", "certification", "test_score", "language", "skill"];
const SYSTEM_LABEL: Record<string, string> = { isco08: "ISCO-08", soc2020: "UK SOC" };

function key(system: string, code: string) {
  return `${system}:${code}`;
}

function OccupationCard() {
  const occupation = useOccupation();
  const choose = useSetOccupation();
  const [searched, setSearched] = useState<ComboboxOption | null>(null);
  const [error, setError] = useState<string | null>(null);

  function pick(system: string, code: string) {
    setError(null);
    choose.mutate(
      { system, code },
      { onError: (err) => setError(err instanceof ApiError ? err.message : "That didn't save.") },
    );
  }

  return (
    <section className="rounded-r-lg border border-line bg-surface p-5 shadow-e1">
      <h2 className="flex items-center gap-2 font-display text-h4 text-ink">
        <Briefcase aria-hidden className="size-5 text-subtle" /> Occupation
      </h2>
      {occupation.isPending ? (
        <Skeleton className="mt-3 h-10" />
      ) : occupation.data ? (
        <p className="mt-2 text-body text-ink">
          {occupation.data.title}{" "}
          <span className="font-mono text-body-s text-muted">
            {SYSTEM_LABEL[occupation.data.system] ?? occupation.data.system} {occupation.data.code}
          </span>
        </p>
      ) : (
        <p className="mt-2 text-body-s text-muted">Not set yet.</p>
      )}
      <div className="mt-3">
        <Combobox
          aria-label="Search for your occupation"
          placeholder="Search by job title…"
          value={searched}
          onValueChange={(option) => {
            setSearched(option);
            if (option) {
              const [system, code] = option.value.split(":");
              pick(system, code);
            }
          }}
          search={async (query) =>
            (await searchOccupations(query)).map((result) => ({
              value: key(result.system, result.code),
              label: result.title,
              code: `${SYSTEM_LABEL[result.system] ?? result.system} ${result.code}`,
            }))
          }
        />
      </div>
      {error && <ErrorToast title={error} />}
    </section>
  );
}

export function ProfileView() {
  const me = useMe();
  const facts = useFacts({});
  const act = useFactAction();
  const [editing, setEditing] = useState<ProfileFact | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onError = (err: Error) =>
    setError(
      err instanceof ApiError && err.status === 409
        ? "That changed on another device. We've loaded the latest version."
        : "That didn't save. Try again.",
    );

  const list = [...(facts.data ?? [])].sort(
    (a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind),
  );
  const confirmedCount = list.filter((fact) => fact.status === "confirmed").length;

  const name = me.data?.first_name?.trim() || "";
  const initial = (name || me.data?.email || "?").charAt(0).toUpperCase();
  const destination = me.data?.destination;
  const countryName = destination ? (COUNTRY_NAMES[destination] ?? destination) : undefined;
  const photo = destination ? COUNTRY_PHOTO[destination] : undefined;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-r-lg shadow-e2">
        {photo && (
          <Image
            src={photo}
            alt=""
            fill
            sizes="(min-width: 1024px) 60rem, 100vw"
            className="object-cover"
            priority
          />
        )}
        <div
          aria-hidden
          className={
            photo
              ? "absolute inset-0 bg-gradient-to-br from-ink via-ink/85 to-brand-blue-deep/70"
              : "absolute inset-0 bg-gradient-to-br from-ink to-brand-blue-deep"
          }
        />
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-blue via-accent to-brand-gold"
        />
        <div className="relative flex flex-col gap-4 p-6 text-ink-inverse sm:flex-row sm:items-center sm:gap-5 sm:p-8">
          <span
            aria-hidden
            className="flex size-16 shrink-0 items-center justify-center rounded-full bg-brand-gold-on-ink font-display text-display-s text-ink shadow-e1"
          >
            {initial}
          </span>
          <div className="min-w-0">
            <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-on-ink uppercase">
              Your profile
            </p>
            <h1 className="mt-1 truncate font-display text-display-m text-balance">
              {name ? `Hi, ${name}` : "Your profile"}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-body-s text-ink-inverse/80">
              {me.data?.email && <span className="truncate">{me.data.email}</span>}
              {countryName && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 ring-1 ring-white/20">
                  <MapPin aria-hidden className="size-3.5" />
                  Heading to {countryName}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <OccupationCard />

      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-h3 text-ink">Confirmed facts</h2>
          <Button size="sm" variant="outline" onClick={() => setEditing("new")}>
            <Plus aria-hidden className="size-4" />
            Add something
          </Button>
        </div>
        <p className="mt-1 text-body-s text-muted">
          What the rules engine sees. Unconfirmed details are never used.
        </p>
        {list.length > 0 && (
          <div className="mt-4">
            <Progress
              value={confirmedCount}
              max={list.length}
              label={`${confirmedCount} of ${list.length} confirmed`}
            />
          </div>
        )}
        {error && <ErrorToast title={error} />}

        <div className="mt-4">
          {facts.isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-36 w-full" />
              <Skeleton className="h-36 w-full" />
            </div>
          ) : list.length === 0 ? (
            <Empty>
              <EmptyMedia>
                <FileSearch aria-hidden />
              </EmptyMedia>
              <EmptyTitle>Nothing here yet</EmptyTitle>
              <EmptyDescription>
                Add your work, education and other details so the rules can see them.
              </EmptyDescription>
            </Empty>
          ) : (
            <ul className="space-y-3">
              {list.map((fact) => {
                const view = factView(fact);
                return (
                  <li key={fact.id}>
                    <FactCard
                      kindLabel={KIND_LABEL[fact.kind]}
                      title={view.title}
                      subtitle={view.subtitle}
                      detail={view.detail}
                      confirmed={fact.status === "confirmed"}
                      onConfirm={() => act.mutate({ type: "confirm", fact }, { onError })}
                      onEdit={() => setEditing(fact)}
                      onDelete={() => act.mutate({ type: "reject", fact }, { onError })}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <FactEditor
        open={editing !== null}
        onClose={() => setEditing(null)}
        fact={editing === "new" ? null : editing}
      />
    </div>
  );
}
