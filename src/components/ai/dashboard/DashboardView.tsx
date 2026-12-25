"use client";

/**
 * The dashboard: everything the candidate is doing, in summary. A row of
 * headline numbers (plan progress, applications, deadlines, level), then one
 * card per area with the few things worth knowing and a link to the full page.
 * Every card stands alone: a section the server couldn't read shows a quiet
 * note instead of taking the page down.
 */

import {
  Activity,
  ArrowRight,
  Award,
  Bookmark,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  FolderLock,
  GraduationCap,
  type LucideIcon,
  Map as MapIcon,
  Mic,
  Trophy,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/shadcn/ui/alert";
import { Badge, type BadgeVariant } from "@/components/shadcn/ui/badge";
import { Button } from "@/components/shadcn/ui/button";
import { Progress } from "@/components/shadcn/ui/progress";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { countryName } from "@/lib/ai/countries";
import { type Dashboard, timeAgo, useDashboard } from "@/lib/ai/dashboard";
import { Flag } from "../Flag";
import { PageHeader } from "../PageHeader";
import { cx } from "../cx";

const ACTIVITY_ICON: Record<string, LucideIcon> = {
  todo: CheckCircle2,
  application: ClipboardCheck,
  document: FolderLock,
  writing: FileText,
  pack: FolderLock,
  practice: Mic,
  badge: Award,
};

const STATE_VARIANT: Record<string, BadgeVariant> = {
  saved: "neutral",
  pack_ready: "info",
  applied: "info",
  interview: "warning",
  offer: "success",
  visa_filed: "accent",
  visa_decided: "success",
};

function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}

function formatDay(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** A headline number at the top of the page. */
function Stat({
  icon: Icon,
  label,
  value,
  detail,
  href,
  children,
}: {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
  href: string;
  children?: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-1 rounded-r-lg border border-line bg-surface p-4 shadow-e1 transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <span className="flex items-center gap-2 text-body-s font-semibold text-muted">
        <Icon aria-hidden className="size-4 text-subtle" />
        {label}
      </span>
      <span className="font-display text-h2 text-ink">{value}</span>
      {detail && <span className="text-body-s text-muted">{detail}</span>}
      {children}
    </Link>
  );
}

/** One area of the app: a title, what's worth knowing, and a link onwards. */
function Panel({
  icon: Icon,
  title,
  href,
  linkLabel,
  className,
  children,
}: {
  icon: LucideIcon;
  title: string;
  href: string;
  linkLabel: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={cx(
        "flex flex-col rounded-r-lg border border-line bg-surface p-5 shadow-e1",
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-h4 font-semibold text-ink">
          <Icon aria-hidden className="size-5 text-subtle" />
          {title}
        </h2>
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 text-body-s font-semibold text-accent underline-offset-3 hover:underline"
        >
          {linkLabel}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
      <div className="flex-1 text-body-s">{children}</div>
    </section>
  );
}

function Unavailable() {
  return <p className="text-muted">We couldn&apos;t load this just now.</p>;
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-muted">{children}</p>;
}

/** Small "label: number" facts in a row. */
function Figures({ items }: { items: [string, number | string][] }) {
  return (
    <dl className="grid grid-cols-3 gap-2">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-r-md bg-sunken px-3 py-2">
          <dt className="text-caption text-muted">{label}</dt>
          <dd className="text-body-l font-semibold text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function NextSteps({ todos }: { todos: Dashboard["todos"] }) {
  if (!todos) return <Unavailable />;
  if (todos.total === 0) {
    return <Empty>Choose a pathway and your to-do list appears here.</Empty>;
  }
  return (
    <div className="space-y-3">
      <Progress
        value={todos.done}
        max={todos.total}
        label={`${todos.done} of ${todos.total} done`}
      />
      {todos.next.length > 0 ? (
        <ul className="space-y-2">
          {todos.next.map((todo) => (
            <li key={todo.id} className="flex items-start gap-2">
              <span
                aria-hidden
                className="mt-1.5 size-2 shrink-0 rounded-full border-2 border-line-strong"
              />
              <span className="text-ink">{todo.title}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="font-semibold text-success">Everything on your list is done.</p>
      )}
    </div>
  );
}

function Deadlines({ deadlines }: { deadlines: Dashboard["deadlines"] }) {
  if (!deadlines) return <Unavailable />;
  if (deadlines.next.length === 0) {
    return <Empty>No upcoming deadlines. Programmes you track add theirs here.</Empty>;
  }
  return (
    <ul className="divide-y divide-line">
      {deadlines.next.map((deadline) => (
        <li key={deadline.id} className="flex items-center justify-between gap-3 py-2">
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{deadline.title}</p>
            <p className="truncate text-muted">{deadline.organisation}</p>
          </div>
          <div className="shrink-0 text-right">
            <Badge variant={deadline.days_left <= 14 ? "warning" : "neutral"}>
              {deadline.days_left === 0
                ? "Today"
                : deadline.days_left === 1
                  ? "Tomorrow"
                  : `${deadline.days_left} days`}
            </Badge>
            <p className="mt-1 text-caption text-muted">{formatDay(deadline.date)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Applications({
  tracker,
  study,
}: {
  tracker: Dashboard["tracker"];
  study: Dashboard["study"];
}) {
  if (!tracker) return <Unavailable />;
  return (
    <div className="space-y-3">
      <Figures
        items={[
          ["Applied", tracker.applied],
          ["Interviews", tracker.interviews],
          ["Offers", tracker.offers],
        ]}
      />
      {tracker.recent.length > 0 ? (
        <ul className="divide-y divide-line">
          {tracker.recent.map((card) => (
            <li key={card.id} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">{card.title}</p>
                <p className="truncate text-muted">{card.organisation}</p>
              </div>
              <Badge variant={STATE_VARIANT[card.state] ?? "neutral"}>{card.state_label}</Badge>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>Save a job or programme to start tracking your applications.</Empty>
      )}
      {study && study.active > 0 && (
        <Link
          href="/ai/my-application"
          className="flex items-center gap-2 rounded-r-md bg-sunken px-3 py-2 text-ink hover:bg-accent-soft"
        >
          <GraduationCap aria-hidden className="size-4 text-subtle" />
          {plural(study.active, "study application")} in progress
          {study.offers > 0 && ` · ${plural(study.offers, "offer")}`}
        </Link>
      )}
    </div>
  );
}

function Documents({ documents }: { documents: Dashboard["documents"] }) {
  if (!documents) return <Unavailable />;
  return (
    <div className="space-y-3">
      <Figures
        items={[
          ["Uploaded", documents.uploaded],
          ["CVs", documents.cvs],
          ["Letters", documents.cover_letters + documents.statements],
        ]}
      />
      {documents.expiring.length > 0 ? (
        <ul className="space-y-1">
          {documents.expiring.map((doc) => (
            <li key={doc.id} className="flex items-center justify-between gap-3">
              <span className="truncate text-ink">{doc.name}</span>
              <Badge variant={doc.expired ? "danger" : "warning"}>
                {doc.expired ? "Expired" : `Expires ${formatDay(doc.expires_on)}`}
              </Badge>
            </li>
          ))}
        </ul>
      ) : documents.uploaded === 0 ? (
        <Empty>Upload your passport, degree and CV once; they&apos;re reused everywhere.</Empty>
      ) : (
        <p className="text-muted">Nothing is running out in the next 3 months.</p>
      )}
    </div>
  );
}

function JobsAndPractice({
  jobs,
  practice,
}: {
  jobs: Dashboard["jobs"];
  practice: Dashboard["practice"];
}) {
  if (!jobs && !practice) return <Unavailable />;
  return (
    <ul className="space-y-2">
      {jobs && (
        <>
          <li className="flex items-center justify-between gap-3">
            <Link
              href="/ai/jobs/saved"
              className="flex items-center gap-2 text-ink hover:underline"
            >
              <Bookmark aria-hidden className="size-4 text-subtle" />
              Saved jobs
            </Link>
            <span className="font-semibold text-ink">{jobs.saved}</span>
          </li>
          <li className="flex items-center justify-between gap-3">
            <Link href="/ai/packs" className="flex items-center gap-2 text-ink hover:underline">
              <FolderLock aria-hidden className="size-4 text-subtle" />
              Answer packs ready
            </Link>
            <span className="font-semibold text-ink">{jobs.answer_packs}</span>
          </li>
          <li className="flex items-center justify-between gap-3">
            <Link
              href="/ai/jobs/alerts"
              className="flex items-center gap-2 text-ink hover:underline"
            >
              <Briefcase aria-hidden className="size-4 text-subtle" />
              Job alerts
            </Link>
            <Badge variant={jobs.alerts_on ? "success" : "neutral"}>
              {jobs.alerts_on ? "On" : "Off"}
            </Badge>
          </li>
        </>
      )}
      {practice && (
        <li className="flex items-center justify-between gap-3">
          <Link href="/ai/interview" className="flex items-center gap-2 text-ink hover:underline">
            <Mic aria-hidden className="size-4 text-subtle" />
            Interview practice
          </Link>
          <span className="text-right text-muted">
            {practice.completed > 0
              ? `${plural(practice.completed, "session")} done${
                  practice.last_at ? ` · last ${timeAgo(practice.last_at)}` : ""
                }`
              : "Not started"}
          </span>
        </li>
      )}
    </ul>
  );
}

function Profile({
  profile,
  subscription,
}: {
  profile: Dashboard["profile"];
  subscription: Dashboard["subscription"];
}) {
  if (!profile) return <Unavailable />;
  return (
    <ul className="space-y-2">
      <li className="flex items-center justify-between gap-3">
        <span className="text-ink">Confirmed details</span>
        <span className="font-semibold text-ink">{profile.confirmed}</span>
      </li>
      {profile.to_check > 0 && (
        <li className="flex items-center justify-between gap-3">
          <span className="text-ink">Waiting for you to check</span>
          <Badge variant="warning">{profile.to_check}</Badge>
        </li>
      )}
      <li className="flex items-center justify-between gap-3">
        <span className="text-ink">Shareable profile</span>
        {profile.shared ? (
          <span className="text-muted">
            On · {profile.views === 1 ? "1 view" : `${profile.views} views`}
          </span>
        ) : (
          <Badge>Off</Badge>
        )}
      </li>
      {subscription && (
        <li className="flex items-center justify-between gap-3">
          <Link href="/ai/billing" className="text-ink hover:underline">
            Subscription
          </Link>
          <span className="text-muted">
            {subscription.plan}
            {subscription.ends_at && ` · until ${formatDay(subscription.ends_at)}`}
          </span>
        </li>
      )}
    </ul>
  );
}

function RecentActivity({ activity }: { activity: Dashboard["activity"] }) {
  if (!activity) return <Unavailable />;
  if (activity.length === 0) {
    return <Empty>What you do across Nasuru shows up here.</Empty>;
  }
  return (
    <ol className="space-y-3">
      {activity.map((item, index) => {
        const Icon = ACTIVITY_ICON[item.kind] ?? Activity;
        return (
          <li key={`${item.kind}-${item.at}-${index}`} className="flex items-start gap-3">
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-sunken">
              <Icon aria-hidden className="size-4 text-subtle" />
            </span>
            <div className="min-w-0 flex-1">
              <Link href={item.href} className="text-ink hover:underline">
                {item.text}
              </Link>
              <p className="text-caption text-muted">{timeAgo(item.at)}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function PlanLead({ plan }: { plan: Dashboard["plan"] }) {
  if (!plan) {
    return (
      <>
        You haven&apos;t chosen where you&apos;re moving yet.{" "}
        <Link href="/ai/plan/pathways" className="font-semibold text-accent hover:underline">
          Choose a pathway
        </Link>
      </>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Flag country={plan.country} />
      Your move to {countryName(plan.country)}
      {plan.steps.length > 0 && <>: {plan.steps.map((step) => step.name).join(" → ")}</>}
    </span>
  );
}

export function DashboardView() {
  const dashboard = useDashboard();

  if (dashboard.isPending) {
    return (
      <div aria-busy="true" aria-label="Loading your dashboard" className="space-y-4">
        <Skeleton className="h-16 w-2/3" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (dashboard.isError || !dashboard.data) {
    return (
      <Alert variant="danger">
        <AlertTitle>We couldn&apos;t load your dashboard.</AlertTitle>
        <AlertDescription>Check your connection and try again.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={() => void dashboard.refetch()}>
            Try again
          </Button>
        </AlertAction>
      </Alert>
    );
  }

  const data = dashboard.data;
  const { todos, tracker, deadlines, journey } = data;
  const nextDeadline = deadlines?.next[0];

  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title={data.first_name ? `Welcome back, ${data.first_name}` : "Welcome back"}
        lead={<PlanLead plan={data.plan} />}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={MapIcon}
          label="Plan"
          href="/ai/plan"
          value={todos ? `${todos.done}/${todos.total}` : "–"}
          detail={todos ? (todos.open > 0 ? `${todos.open} to do` : "steps done") : undefined}
        />
        <Stat
          icon={ClipboardCheck}
          label="Applications"
          href="/ai/track"
          value={tracker ? tracker.active : "–"}
          detail={
            tracker
              ? tracker.offers > 0
                ? plural(tracker.offers, "offer")
                : `${tracker.interviews} in interview`
              : undefined
          }
        />
        <Stat
          icon={CalendarClock}
          label="Deadlines"
          href="/ai/deadlines"
          value={deadlines ? deadlines.upcoming : "–"}
          detail={
            nextDeadline
              ? `Next in ${plural(nextDeadline.days_left, "day")}`
              : deadlines
                ? "None coming up"
                : undefined
          }
        />
        <Stat
          icon={Trophy}
          label="Journey"
          href="/ai/journey"
          value={journey ? journey.level_name : "–"}
          detail={journey ? `${journey.xp} XP · ${plural(journey.badges, "badge")}` : undefined}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          icon={MapIcon}
          title="Next steps"
          href="/ai/plan"
          linkLabel="Your plan"
          className="lg:col-span-2"
        >
          <NextSteps todos={todos} />
          {journey?.next_quest && (
            <Link
              href={journey.next_quest.href}
              className="mt-4 flex items-center gap-2 rounded-r-md bg-accent-soft px-3 py-2 font-semibold text-ink"
            >
              <Trophy aria-hidden className="size-4 text-accent" />
              Next quest: {journey.next_quest.title}
              <ArrowRight aria-hidden className="ml-auto size-4" />
            </Link>
          )}
        </Panel>
        <Panel icon={CalendarClock} title="Deadlines" href="/ai/deadlines" linkLabel="All">
          <Deadlines deadlines={deadlines} />
        </Panel>
        <Panel
          icon={ClipboardCheck}
          title="Applications"
          href="/ai/track"
          linkLabel="Tracker"
          className="lg:col-span-2"
        >
          <Applications tracker={tracker} study={data.study} />
        </Panel>
        <Panel
          icon={Activity}
          title="Recent activity"
          href="/ai/journey"
          linkLabel="Journey"
          className="lg:row-span-2"
        >
          <RecentActivity activity={data.activity} />
        </Panel>
        <Panel icon={FolderLock} title="Documents" href="/ai/documents" linkLabel="Vault">
          <Documents documents={data.documents} />
        </Panel>
        <Panel icon={Briefcase} title="Jobs & practice" href="/ai/jobs" linkLabel="Jobs">
          <JobsAndPractice jobs={data.jobs} practice={data.practice} />
        </Panel>
        <Panel
          icon={UserRound}
          title="Profile"
          href="/ai/profile"
          linkLabel="Profile"
          className="lg:col-span-3"
        >
          <Profile profile={data.profile} subscription={data.subscription} />
        </Panel>
      </div>
    </>
  );
}
