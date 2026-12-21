"use client";

import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/shadcn/ui/empty";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  ExternalLink,
  GraduationCap,
  HandHeart,
  PlusCircle,
  Send,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";
import { Checkbox } from "@/components/shadcn/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/shadcn/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shadcn/ui/tabs";
import { Textarea } from "@/components/shadcn/ui/textarea";
import { ApiError } from "@/lib/api";
import { MD, useMediaQuery } from "@/lib/ai/media";
import { useCreateMyApplication, useMyApplicationFor } from "@/lib/ai/my-application";
import {
  ADMISSIBILITY_STATUS,
  admissibilityCheckRows,
  programmeCostLines,
  useAddToBoard,
  useHandoffDisclosure,
  useProgramme,
  useProgrammeCard,
  useRequestHandoff,
} from "@/lib/ai/study";

import { cx } from "../cx";

import { CostBreakdown } from "../evidence/Money";
import { CountdownChip, StatusPill } from "../evidence/Status";
import { CheckList } from "../evidence/Trust";

/** A campus / study scene for the programme detail hero (same as the catalogue). */
const PROGRAMME_PHOTO =
  "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=70";

import { toast } from "sonner";

type Tab = "overview" | "admissibility" | "cost" | "deadlines" | "apply" | "after";

type IntakeOption = { id: string; starts_on: string; deadline?: string | null };

/** "2027-10-01" → "October 2027", read as a calendar date (no timezone shift). */
export function intakeLabel(startsOn: string): string {
  const [year, month] = startsOn.split("-").map(Number);
  return new Date(year, (month || 1) - 1, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

/**
 * "Apply": opens an application for this programme — the same one the agency
 * works from — and lists every document the school needs, to upload and have
 * checked here. The candidate picks an intake when there's more than one.
 */
function ApplyDialog({
  programmeId,
  schoolId,
  schoolName,
  intakes,
  onClose,
}: {
  programmeId: string;
  schoolId: string;
  schoolName: string;
  intakes: IntakeOption[];
  onClose: () => void;
}) {
  const router = useRouter();
  const create = useCreateMyApplication();
  const today = new Date().toISOString().slice(0, 10);
  const open = intakes.filter((intake) => (intake.deadline ?? intake.starts_on) >= today);
  const [intakeId, setIntakeId] = useState(open[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);

  function start() {
    const chosen = open.find((intake) => intake.id === intakeId);
    setError(null);
    create.mutate(
      {
        school: schoolId,
        programme: programmeId,
        intake: chosen ? intakeLabel(chosen.starts_on) : "",
      },
      {
        onSuccess: (application) => router.push(`/ai/my-application/${application.id}`),
        onError: (err) =>
          setError(
            err instanceof ApiError
              ? (err.fieldErrors.programme?.[0] ?? err.message)
              : "That didn't go through. Check your connection and try again.",
          ),
      },
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Start your application</DialogTitle>
          <DialogDescription>
            We&apos;ll list every document {schoolName} needs. Upload each one, and our team checks
            it before your application goes to the school.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pb-2">
          {error && <ErrorToast title={error} />}
          {open.length > 1 ? (
            <FieldSet>
              <FieldLegend variant="label">Which intake?</FieldLegend>
              <RadioGroup value={intakeId} onValueChange={setIntakeId}>
                {open.map((intake) => (
                  <Field
                    key={intake.id}
                    orientation="horizontal"
                    className="min-h-11 items-start py-2.5"
                  >
                    <RadioGroupItem value={intake.id} aria-label={intakeLabel(intake.starts_on)} />
                    <FieldContent>
                      <FieldLabel className="text-body font-normal">
                        {intakeLabel(intake.starts_on)}
                      </FieldLabel>
                      {intake.deadline && (
                        <FieldDescription>Apply by {intake.deadline}</FieldDescription>
                      )}
                    </FieldContent>
                  </Field>
                ))}
              </RadioGroup>
            </FieldSet>
          ) : (
            <p className="rounded-r-md border border-line bg-sunken p-3 text-body-s text-ink">
              {open.length === 1
                ? `Intake: ${intakeLabel(open[0].starts_on)}`
                : "No intake dates are published yet. Your counsellor confirms the intake with you."}
            </p>
          )}
          <ul className="space-y-2 text-body-s text-muted">
            <li className="flex gap-2">
              <ClipboardList aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
              Your document checklist is ready straight away.
            </li>
            <li className="flex gap-2">
              <Send aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
              Nothing is sent to the school until everything required has been checked.
            </li>
          </ul>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={create.isPending}>
            Cancel
          </Button>
          <Button loading={create.isPending} onClick={start}>
            Start application
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** "Want a person to handle this application?" — only after reading the disclosure. */
function HandoffDialog({ programmeId, onClose }: { programmeId: string; onClose: () => void }) {
  const disclosure = useHandoffDisclosure();
  const request = useRequestHandoff();
  const [read, setRead] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  function send() {
    if (!disclosure.data) return;
    if (!read) {
      setError("Read and agree to the disclosure first.");
      return;
    }
    setError(null);
    request.mutate(
      {
        consent: true,
        disclosure_version: disclosure.data.version,
        programme_ids: [programmeId],
        message: message.trim(),
      },
      {
        onSuccess: () => {
          onClose();
          toast("Sent. The agency will follow up with you directly.");
        },
        onError: (err) =>
          setError(err instanceof ApiError ? err.message : "That didn't send. Try again."),
      },
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Want a person to handle this?</DialogTitle>
          <DialogDescription>
            The agency only sees what you choose to share, only after you agree below.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pb-2">
          {error && <ErrorToast title={error} />}
          {disclosure.isPending ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <>
              <div className="max-h-48 overflow-y-auto rounded-r-md border border-line bg-sunken p-3 text-body-s whitespace-pre-line text-ink">
                {disclosure.data?.text}
              </div>
              <Field orientation="horizontal" className="min-h-11 items-start py-2.5">
                <Checkbox checked={read} onCheckedChange={(checked) => setRead(checked === true)} />
                <FieldLabel className="text-body font-normal">
                  {
                    "I've read this and agree to share my details with the agency for this programme."
                  }
                </FieldLabel>
              </Field>
              <Field>
                <FieldLabel>
                  Anything you want them to know
                  <span className="font-normal text-muted"> (optional)</span>
                </FieldLabel>
                <Textarea
                  rows={3}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />
              </Field>
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={request.isPending} disabled={disclosure.isPending} onClick={send}>
            Send to the agency
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** /ai/study/[id] (web.md §10.2-10.5). */
export function ProgrammeDetailView({ id }: { id: string }) {
  const programme = useProgramme(id);
  const card = useProgrammeCard(id);
  const addToBoard = useAddToBoard();
  const existing = useMyApplicationFor(id);
  const sideRail = useMediaQuery(MD);
  const [tab, setTab] = useState<Tab>("overview");
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);

  if (programme.isPending) {
    return (
      <div aria-busy="true" aria-label="Loading the programme" className="space-y-3">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (programme.isError) {
    return (
      <Empty>
        <EmptyMedia>
          <GraduationCap />
        </EmptyMedia>
        <EmptyTitle>{"We couldn't find that programme"}</EmptyTitle>
        <EmptyDescription>
          It may no longer be offered.{" "}
          <Link href="/ai/study" className="text-accent underline underline-offset-3">
            See programmes
          </Link>
        </EmptyDescription>
      </Empty>
    );
  }

  const data = programme.data;
  const costLines = programmeCostLines(data.cost);
  const flags = data.flags;

  function addProgrammeToBoard(intakeId?: string) {
    addToBoard.mutate(
      { programmeId: id, intakeId },
      { onSuccess: () => toast("Added to your board.") },
    );
  }

  const tabs = [
    { value: "overview" as const, label: "Overview" },
    { value: "admissibility" as const, label: "Can I get in?" },
    { value: "cost" as const, label: "Total cost" },
    { value: "deadlines" as const, label: "Deadlines" },
    { value: "apply" as const, label: "Apply" },
    { value: "after" as const, label: "After graduating" },
  ];

  const application = existing.data;
  const applyButton = application ? (
    <Button asChild size="sm">
      <Link href={`/ai/my-application/${application.id}`}>
        View your application
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    </Button>
  ) : (
    <Button size="sm" onClick={() => setApplyOpen(true)} disabled={existing.isPending}>
      <Send aria-hidden className="size-4" />
      Apply
    </Button>
  );

  return (
    <>
      <Link
        href="/ai/study"
        className="mb-4 inline-flex items-center gap-1 text-body-s font-semibold text-accent hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" /> Programmes
      </Link>
      <header className="mb-6 overflow-hidden rounded-r-lg border border-line shadow-e1">
        {/* Photo hero, like a destination detail screen. */}
        <div className="relative aspect-[16/9] w-full sm:aspect-[24/7]">
          <Image
            src={PROGRAMME_PHOTO}
            alt=""
            fill
            sizes="(min-width: 1024px) 60rem, 100vw"
            className="object-cover"
            priority
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/20"
          />
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-blue via-accent to-brand-gold"
          />
          <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-7">
            <h1 className="font-display text-h1 text-balance text-ink-inverse">{data.name}</h1>
            <p className="mt-1 text-body text-ink-inverse/85">
              {data.institution.name} · {data.institution.city}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 bg-surface p-4">
          <StatusPill status={ADMISSIBILITY_STATUS[data.admissibility]} />
          <span className="flex-1" />
          <Button
            variant="outline"
            size="sm"
            disabled={Boolean(card.data)}
            loading={addToBoard.isPending}
            onClick={() => addProgrammeToBoard(data.intakes?.[0]?.id)}
          >
            <PlusCircle aria-hidden className="size-4" />
            {card.data ? "On your board" : "Add to board"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setHandoffOpen(true)}>
            <HandHeart aria-hidden className="size-4" />
            Want a person to handle this?
          </Button>
          {applyButton}
        </div>
      </header>

      {/* Tablet and up: the sections run down a side rail beside the content,
          like an application portal; on a phone they scroll across the top. */}
      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as Tab)}
        orientation={sideRail ? "vertical" : "horizontal"}
        className="gap-6 md:items-start md:gap-8"
      >
        <TabsList
          variant="line"
          aria-label="Programme details"
          className={cx(
            sideRail
              ? "sticky top-20 w-52 shrink-0 items-stretch gap-1 border-r border-border pr-2"
              : "w-full justify-start overflow-x-auto border-b border-border",
          )}
        >
          {tabs.map((item) => (
            <TabsTrigger
              key={item.value}
              value={item.value}
              className={cx("flex-none px-3", sideRail && "min-h-10 justify-start text-left")}
            >
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {/* One panel for the active tab; Radix mounts only the active one anyway. */}
        <TabsContent value={tab} className="min-w-0 flex-1">
          {tab === "overview" && (
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-body-s text-muted">Level</dt>
                <dd className="text-body text-ink">{data.level}</dd>
              </div>
              {data.subject && (
                <div>
                  <dt className="text-body-s text-muted">Subject</dt>
                  <dd className="text-body text-ink">{data.subject}</dd>
                </div>
              )}
              <div>
                <dt className="text-body-s text-muted">Duration</dt>
                <dd className="text-body text-ink">{data.duration_months} months</dd>
              </div>
              <div>
                <dt className="text-body-s text-muted">Language of instruction</dt>
                <dd className="text-body text-ink">{data.language}</dd>
              </div>
              {flags.shortage_subject && (
                <div className="sm:col-span-2">
                  <p className="inline-flex items-center gap-1.5 text-body-s font-semibold text-accent">
                    <BadgeCheck aria-hidden className="size-4" /> A shortage subject in{" "}
                    {data.institution.country}
                  </p>
                </div>
              )}
            </dl>
          )}

          {tab === "admissibility" && (
            <CheckList checks={admissibilityCheckRows(data.admissibility_checks)} />
          )}

          {tab === "cost" &&
            (costLines.length ? (
              <div className="space-y-3">
                <CostBreakdown lines={costLines} />
                {!data.cost.complete && (
                  <p className="text-body-s text-muted">
                    Some costs aren&apos;t priced yet, so this total is a floor:{" "}
                    {data.cost.missing.join(", ")}.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-body text-muted">Our researchers haven&apos;t priced this yet.</p>
            ))}

          {tab === "deadlines" &&
            (data.intakes.length ? (
              <ul className="space-y-3">
                {data.intakes.map((intake) => (
                  <li
                    key={intake.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-r-md border border-line p-4"
                  >
                    <div>
                      <p className="font-semibold text-ink">Starts {intake.starts_on}</p>
                      {intake.deadline_note && (
                        <p className="text-body-s text-muted">{intake.deadline_note}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {intake.deadline && <CountdownChip date={intake.deadline} label="Deadline" />}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => addProgrammeToBoard(intake.id)}
                        disabled={Boolean(card.data)}
                      >
                        Track this intake
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-body text-muted">No intake dates published yet.</p>
            ))}

          {tab === "apply" && (
            <div className="space-y-4">
              <div className="rounded-r-lg border border-line border-l-4 border-l-accent bg-surface p-5 shadow-e1">
                <h2 className="text-h4 text-ink">
                  {application ? "Your application is open" : "Apply with Nasuru"}
                </h2>
                <p className="mt-1 text-body-s text-muted">
                  {application
                    ? `${application.status_display}${application.intake ? ` · ${application.intake}` : ""}. Upload what's still needed and follow each step.`
                    : `Get the list of documents ${data.institution.name} needs, upload them here, and our team checks each one before it goes to the school.`}
                </p>
                <div className="mt-3">{applyButton}</div>
              </div>
              {data.url ? (
                <a
                  href={data.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-r-md border border-field-line px-4 text-body font-semibold text-ink hover:bg-sunken"
                >
                  Apply on the official page
                  <ExternalLink aria-hidden className="size-4" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <p className="text-body text-muted">We don&apos;t have an application link yet.</p>
              )}
              <div className="rounded-r-md border border-line bg-surface p-5">
                <h2 className="text-h4 text-ink">Prefer a person to handle it?</h2>
                <p className="mt-1 text-body-s text-muted">
                  Hand this programme to the agency, with your consent, and they&apos;ll take it
                  from here.
                </p>
                <Button
                  className="mt-3"
                  variant="outline"
                  size="sm"
                  onClick={() => setHandoffOpen(true)}
                >
                  <HandHeart aria-hidden className="size-4" />
                  Want a person to handle this?
                </Button>
              </div>
            </div>
          )}

          {tab === "after" && (
            <div className="space-y-2">
              <p className={cx("text-body", flags.post_study_work ? "text-ink" : "text-muted")}>
                {flags.post_study_work
                  ? "This programme leads to a post-study work route."
                  : "This programme hasn't been confirmed to lead to post-study work."}
              </p>
              {flags.pgwp_eligible !== null && (
                <p className="text-body-s text-muted">
                  PGWP eligible: {flags.pgwp_eligible ? "yes" : "no"}
                </p>
              )}
              {flags.licensed_student_sponsor !== null && (
                <p className="text-body-s text-muted">
                  Licensed student sponsor: {flags.licensed_student_sponsor ? "yes" : "no"}
                </p>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {handoffOpen && <HandoffDialog programmeId={id} onClose={() => setHandoffOpen(false)} />}
      {applyOpen && (
        <ApplyDialog
          programmeId={id}
          schoolId={data.institution.id}
          schoolName={data.institution.name}
          intakes={data.intakes}
          onClose={() => setApplyOpen(false)}
        />
      )}
    </>
  );
}
