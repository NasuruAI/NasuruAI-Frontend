"use client";

/**
 * Profile (web.md §12 "/profile"): the facts the rules engine sees, grouped
 * the way a CV is (work, education, …), with what still needs checking up
 * front and the supporting pieces (strength, occupation, documents) beside it.
 */

import Link from "next/link";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  ErrorToast,
} from "@/components/shadcn/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/shadcn/ui/alert-dialog";
import { Badge } from "@/components/shadcn/ui/badge";
import { Button, buttonVariants } from "@/components/shadcn/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/ui/card";
import { Combobox, type ComboboxOption } from "@/components/shadcn/ui/combobox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/shadcn/ui/dropdown-menu";
import { Progress } from "@/components/shadcn/ui/progress";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import {
  Award,
  Briefcase,
  Check,
  Circle,
  CircleCheck,
  FileText,
  GraduationCap,
  Languages,
  MapPin,
  MoreHorizontal,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  type LucideIcon,
  X,
} from "lucide-react";
import { useState } from "react";
import { ApiError } from "@/lib/api";
import {
  type FactKind,
  type ProfileFact,
  searchOccupations,
  useDocuments,
  useFactAction,
  useFacts,
  useOccupation,
  useSetOccupation,
} from "@/lib/ai/onboarding";
import { useMe } from "@/lib/ai/shell";
import { COUNTRY_NAMES } from "../Flag";
import { cx } from "../cx";
import { factView, FactEditor, KIND_LABEL } from "../onboarding/facts";
import { ShareProfileCard } from "./ShareProfileCard";

const SECTIONS: { kind: FactKind; title: string; icon: LucideIcon; empty: string }[] = [
  {
    kind: "work",
    title: "Work experience",
    icon: Briefcase,
    empty: "Add the jobs you've held. Most routes weigh skilled work heavily.",
  },
  {
    kind: "education",
    title: "Education",
    icon: GraduationCap,
    empty: "Add your highest qualification, and any others that matter.",
  },
  {
    kind: "certification",
    title: "Certifications",
    icon: Award,
    empty: "Professional licences and certificates, if you have any.",
  },
  {
    kind: "test_score",
    title: "Test scores",
    icon: Trophy,
    empty: "IELTS, TOEFL, Goethe and similar results.",
  },
  {
    kind: "language",
    title: "Languages",
    icon: Languages,
    empty: "The languages you speak, and how well.",
  },
  {
    kind: "skill",
    title: "Skills",
    icon: Sparkles,
    empty: "Skills an employer or a points test would look for.",
  },
];

/** The sections a strong profile has at least one confirmed entry in. */
const CORE: FactKind[] = ["work", "education", "language"];

const SYSTEM_LABEL: Record<string, string> = { isco08: "ISCO-08", soc2020: "UK SOC" };

const sectionId = (kind: FactKind) => `profile-${kind}`;

type Editing = { fact: ProfileFact } | { kind: FactKind } | null;

type Data = Record<string, unknown>;
const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : "");

/** Work experience as a timeline: role, employer, dates, and what they did. */
function WorkRow({
  fact,
  last,
  onConfirm,
  onEdit,
  onDelete,
}: {
  fact: ProfileFact;
  last: boolean;
  onConfirm: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const view = factView(fact);
  const data = (fact.data ?? {}) as Data;
  const confirmed = fact.status === "confirmed";
  const current = Boolean(data.current);
  const role = text(data.title) || "Role";
  const place = [text(data.employer), text(data.city)].filter(Boolean).join(" · ");
  const dates = view.subtitle?.split(" · ")[0];
  const detail = view.detail ?? "";
  const long = detail.length > 180;
  const [open, setOpen] = useState(false);

  return (
    <li className="relative pb-6 pl-6 last:pb-0">
      {/* The timeline: a line through every role, a dot on each; current roles are filled. */}
      {!last && <span aria-hidden className="absolute top-2 bottom-0 left-[5px] w-px bg-line" />}
      <span
        aria-hidden
        className={cx(
          "absolute top-1.5 left-0 size-[11px] rounded-full border-2",
          current ? "border-accent bg-accent" : "border-line-strong bg-surface",
        )}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="font-semibold text-ink">{role}</p>
            {current && <Badge variant="success">Current</Badge>}
            {!confirmed && <Badge variant="info">Needs checking</Badge>}
          </div>
          {place && <p className="mt-0.5 text-body-s text-ink">{place}</p>}
          {dates && <p className="mt-0.5 text-body-s text-muted tabular-nums">{dates}</p>}
          {detail && (
            <>
              <p className={cx("mt-2 text-body-s text-muted", long && !open && "line-clamp-2")}>
                {detail}
              </p>
              {long && (
                <button
                  type="button"
                  onClick={() => setOpen((value) => !value)}
                  aria-expanded={open}
                  className="mt-1 text-body-s font-semibold text-accent underline-offset-3 hover:underline"
                >
                  {open ? "Show less" : "Show more"}
                </button>
              )}
            </>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {!confirmed && (
            <Button size="sm" onClick={onConfirm}>
              <Check aria-hidden className="size-4" />
              Confirm
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon-sm"
                variant="tertiary"
                aria-label={`More actions for ${view.title}`}
              >
                <MoreHorizontal aria-hidden className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onEdit}>
                <Pencil aria-hidden />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={onDelete}>
                <Trash2 aria-hidden />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </li>
  );
}

/** Solid discs for a chip's mark; every pair is in scripts/check-contrast.mjs. */
const CHIP_DISCS = [
  "bg-muted text-ink-inverse",
  "bg-info text-ink-inverse",
  "bg-success text-ink-inverse",
  "bg-accent text-on-accent",
];

/** The same name always gets the same colour, so the row doesn't reshuffle. */
export function chipDisc(name: string): string {
  let hash = 0;
  for (const char of name.toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return CHIP_DISCS[hash % CHIP_DISCS.length];
}

const LEVEL_NAMES: Record<string, string> = {
  native: "Native",
  C2: "Proficient",
  C1: "Advanced",
  B2: "Upper intermediate",
  B1: "Intermediate",
  A2: "Elementary",
  A1: "Beginner",
};

/** What a chip shows: the name, a short mark on its disc, and a muted second part. */
export function chipView(fact: Pick<ProfileFact, "kind" | "data">): {
  name: string;
  mark: string;
  meta?: string;
  /** The whole entry, for the tooltip. */
  full: string;
} {
  const view = factView(fact);
  const data = (fact.data ?? {}) as Data;
  const initial = (name: string) => name.trim().charAt(0).toUpperCase() || "?";
  const full = [view.title, view.subtitle, view.detail].filter(Boolean).join(" · ");
  switch (fact.kind) {
    case "language": {
      const name = view.title;
      const level = text(data.level);
      return {
        name,
        mark: level === "native" ? "N" : level.length && level.length <= 3 ? level : initial(name),
        meta: LEVEL_NAMES[level] ?? (level || undefined),
        full,
      };
    }
    case "test_score": {
      const name = String(data.test ?? "Test").replace("_", " ");
      const overall = text(data.overall);
      return {
        name,
        mark: overall && overall.length <= 4 ? overall : initial(name),
        meta:
          [overall && overall.length > 4 ? overall : "", view.subtitle ?? ""]
            .filter(Boolean)
            .join(" · ") || undefined,
        full,
      };
    }
    case "certification":
    case "education":
      return { name: view.title, mark: initial(view.title), meta: view.subtitle, full };
    default:
      return { name: view.title, mark: initial(view.title), full };
  }
}

/**
 * Details as removable chips: a short mark on a coloured disc (an initial, a
 * language level, a test score), the name and a muted second part (tap to
 * edit), and an ×. Ones read from a document and not yet checked are dashed,
 * with a tick to confirm them.
 */
function FactChips({
  facts,
  onConfirm,
  onEdit,
  onDelete,
}: {
  facts: ProfileFact[];
  onConfirm: (fact: ProfileFact) => void;
  onEdit: (fact: ProfileFact) => void;
  onDelete: (fact: ProfileFact) => void;
}) {
  const unchecked = facts.some((fact) => fact.status !== "confirmed");
  return (
    <div className="space-y-3">
      <ul className="flex flex-wrap gap-2">
        {facts.map((fact) => {
          const { name, mark, meta, full } = chipView(fact);
          const confirmed = fact.status === "confirmed";
          return (
            <li
              key={fact.id}
              title={full}
              className={cx(
                "inline-flex h-9 max-w-full items-center gap-1 rounded-full border bg-surface py-1 pr-1 pl-1 text-body-s text-ink transition-colors",
                confirmed
                  ? "border-line-strong hover:bg-sunken"
                  : "border-dashed border-info-line bg-info-bg",
              )}
            >
              <span
                aria-hidden
                className={cx(
                  "grid h-7 min-w-7 shrink-0 place-items-center rounded-full px-1 font-semibold tabular-nums",
                  mark.length > 1 ? "text-caption" : "text-body-s",
                  chipDisc(name),
                )}
              >
                {mark}
              </span>
              <button
                type="button"
                onClick={() => onEdit(fact)}
                className="min-w-0 truncate rounded-full px-1.5 text-left font-medium"
                aria-label={`Edit ${name}${meta ? `, ${meta}` : ""}${confirmed ? "" : " (needs checking)"}`}
              >
                {name}
                {meta && <span className="font-normal text-muted"> · {meta}</span>}
              </button>
              {!confirmed && (
                <button
                  type="button"
                  onClick={() => onConfirm(fact)}
                  aria-label={`Confirm ${name}`}
                  className="grid size-7 shrink-0 place-items-center rounded-full text-success hover:bg-success-bg"
                >
                  <Check aria-hidden className="size-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onDelete(fact)}
                aria-label={`Remove ${name}`}
                className="grid size-7 shrink-0 place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink"
              >
                <X aria-hidden className="size-4" />
              </button>
            </li>
          );
        })}
      </ul>
      {unchecked && (
        <p className="text-caption text-muted">
          Dashed ones were read from your documents. Tick the ones that are right.
        </p>
      )}
    </div>
  );
}

function OccupationCard() {
  const occupation = useOccupation();
  const choose = useSetOccupation();
  const [changing, setChanging] = useState(false);
  const [searched, setSearched] = useState<ComboboxOption | null>(null);
  const [error, setError] = useState<string | null>(null);
  const current = occupation.data;
  const searching = changing || (!occupation.isPending && !current);

  function pick(system: string, code: string) {
    setError(null);
    choose.mutate(
      { system, code },
      {
        onSuccess: () => {
          setChanging(false);
          setSearched(null);
        },
        onError: (err) => setError(err instanceof ApiError ? err.message : "That didn't save."),
      },
    );
  }

  return (
    <Card className="gap-3">
      <CardHeader>
        <CardTitle>Occupation</CardTitle>
        <CardDescription>Matches you to jobs and shortage lists.</CardDescription>
        {current && !changing && (
          <CardAction>
            <Button size="sm" variant="tertiary" onClick={() => setChanging(true)}>
              Change
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {occupation.isPending ? (
          <Skeleton className="h-10" />
        ) : (
          current &&
          !changing && (
            <div>
              <p className="font-semibold text-ink">{current.title}</p>
              <p className="font-mono text-caption text-muted">
                {SYSTEM_LABEL[current.system] ?? current.system} {current.code}
              </p>
            </div>
          )
        )}
        {searching && (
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
                value: `${result.system}:${result.code}`,
                label: result.title,
                code: `${SYSTEM_LABEL[result.system] ?? result.system} ${result.code}`,
              }))
            }
          />
        )}
        {changing && (
          <Button size="sm" variant="tertiary" onClick={() => setChanging(false)}>
            Cancel
          </Button>
        )}
        {error && <ErrorToast title={error} />}
      </CardContent>
    </Card>
  );
}

function StrengthCard({ facts }: { facts: ProfileFact[] }) {
  const confirmed = facts.filter((fact) => fact.status === "confirmed");
  const covered = (kind: FactKind) => confirmed.some((fact) => fact.kind === kind);
  const done = CORE.filter(covered).length;
  return (
    <Card className="gap-3">
      <CardHeader>
        <CardTitle>Profile strength</CardTitle>
        <CardDescription>Only confirmed details count towards your routes.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Progress
          value={confirmed.length}
          max={Math.max(facts.length, 1)}
          label={`${confirmed.length} of ${facts.length} confirmed`}
        />
        <ul
          className="space-y-2 text-body-s"
          aria-label={`${done} of ${CORE.length} essentials covered`}
        >
          {CORE.map((kind) => {
            const section = SECTIONS.find((entry) => entry.kind === kind)!;
            const ok = covered(kind);
            return (
              <li key={kind}>
                <a
                  href={`#${sectionId(kind)}`}
                  className="flex items-center gap-2 rounded-r-sm text-ink hover:underline"
                >
                  {ok ? (
                    <CircleCheck aria-hidden className="size-4 text-success" />
                  ) : (
                    <Circle aria-hidden className="size-4 text-subtle" />
                  )}
                  {section.title}
                  <span className="sr-only">{ok ? "(done)" : "(missing)"}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

function DocumentsCard() {
  const documents = useDocuments();
  const count = documents.data?.length ?? 0;
  return (
    <Card className="gap-3">
      <CardHeader>
        <CardTitle>Documents</CardTitle>
        <CardDescription>
          {documents.isPending
            ? "Loading…"
            : count
              ? `${count} file${count === 1 ? "" : "s"} we read to build your profile.`
              : "Upload a CV and we'll fill most of this in for you."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href="/ai/documents"
          className={buttonVariants({ size: "sm", variant: "outline", className: "w-full" })}
        >
          <FileText aria-hidden className="size-4" />
          {count ? "View documents" : "Upload a document"}
        </Link>
      </CardContent>
    </Card>
  );
}

export function ProfileView() {
  const me = useMe();
  const facts = useFacts({});
  const act = useFactAction();
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<ProfileFact | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onError = (err: Error) =>
    setError(
      err instanceof ApiError && err.status === 409
        ? "That changed on another device. We've loaded the latest version."
        : "That didn't save. Try again.",
    );

  const list = facts.data ?? [];
  const pending = list.filter((fact) => fact.status !== "confirmed");

  const name = me.data?.first_name?.trim() || "";
  const initial = (name || me.data?.email || "?").charAt(0).toUpperCase();
  const destination = me.data?.destination;
  const countryName = destination ? (COUNTRY_NAMES[destination] ?? destination) : undefined;

  function confirmAll() {
    setError(null);
    for (const fact of pending) act.mutate({ type: "confirm", fact }, { onError });
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center gap-4">
        <span
          aria-hidden
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-gold-on-ink font-display text-h3 text-ink"
        >
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-h1 text-ink">{name || "Your profile"}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-body-s text-muted">
            {me.data?.email && <span className="truncate">{me.data.email}</span>}
            {countryName && (
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden className="size-3.5" />
                Heading to {countryName}
              </span>
            )}
          </div>
        </div>
        <Button onClick={() => setEditing({ kind: "work" })}>
          <Plus aria-hidden className="size-4" />
          Add a detail
        </Button>
      </header>

      {error && <ErrorToast title={error} />}

      {pending.length > 0 && (
        <Alert variant="info">
          <AlertTitle>
            {pending.length === 1 ? "1 detail needs" : `${pending.length} details need`} checking
          </AlertTitle>
          <AlertDescription>
            We read these from your documents. Confirm what&apos;s right, and edit what isn&apos;t —
            your routes only use confirmed details.
          </AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={confirmAll} disabled={act.isPending}>
              Confirm all
            </Button>
          </AlertAction>
        </Alert>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          {facts.isPending
            ? SECTIONS.slice(0, 3).map((section) => (
                <Skeleton key={section.kind} className="h-32 w-full" />
              ))
            : SECTIONS.map((section) => {
                const entries = list.filter((fact) => fact.kind === section.kind);
                const Icon = section.icon;
                return (
                  <Card
                    key={section.kind}
                    id={sectionId(section.kind)}
                    className="scroll-mt-20 gap-4"
                    aria-labelledby={`${sectionId(section.kind)}-title`}
                    role="region"
                  >
                    <CardHeader>
                      <CardTitle
                        id={`${sectionId(section.kind)}-title`}
                        className="flex items-center gap-2"
                      >
                        <Icon aria-hidden className="size-5 text-subtle" />
                        {section.title}
                        {entries.length > 0 && (
                          <span className="font-sans text-body-s font-normal text-muted">
                            {entries.length}
                          </span>
                        )}
                      </CardTitle>
                      <CardAction>
                        <Button
                          size="sm"
                          variant="tertiary"
                          aria-label={`Add ${KIND_LABEL[section.kind].toLowerCase()}`}
                          onClick={() => setEditing({ kind: section.kind })}
                        >
                          <Plus aria-hidden className="size-4" />
                          Add
                        </Button>
                      </CardAction>
                    </CardHeader>
                    <CardContent>
                      {entries.length && section.kind !== "work" ? (
                        <FactChips
                          facts={entries}
                          onConfirm={(fact) => act.mutate({ type: "confirm", fact }, { onError })}
                          onEdit={(fact) => setEditing({ fact })}
                          onDelete={(fact) => setDeleting(fact)}
                        />
                      ) : entries.length ? (
                        <ul>
                          {entries.map((fact, index) => (
                            <WorkRow
                              key={fact.id}
                              fact={fact}
                              last={index === entries.length - 1}
                              onConfirm={() => act.mutate({ type: "confirm", fact }, { onError })}
                              onEdit={() => setEditing({ fact })}
                              onDelete={() => setDeleting(fact)}
                            />
                          ))}
                        </ul>
                      ) : (
                        <p className="text-body-s text-muted">{section.empty}</p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20" aria-label="Profile summary">
          <StrengthCard facts={list} />
          <ShareProfileCard />
          <OccupationCard />
          <DocumentsCard />
        </aside>
      </div>

      <FactEditor
        key={editing ? ("fact" in editing ? editing.fact.id : `new-${editing.kind}`) : "closed"}
        open={editing !== null}
        onClose={() => setEditing(null)}
        fact={editing && "fact" in editing ? editing.fact : null}
        initialKind={editing && "kind" in editing ? editing.kind : undefined}
      />

      <AlertDialog
        open={deleting !== null}
        onOpenChange={(next) => {
          if (!next) setDeleting(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {deleting ? factView(deleting).title : "this detail"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              It comes off your profile and stops counting towards your routes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (deleting) act.mutate({ type: "reject", fact: deleting }, { onError });
                setDeleting(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
