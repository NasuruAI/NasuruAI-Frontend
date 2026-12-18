"use client";

import Link from "next/link";
import { ErrorToast } from "@/components/shadcn/ui/alert";
import { Button } from "@/components/shadcn/ui/button";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { Check } from "lucide-react";
import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/shadcn/ui/toggle-group";
import { type BillingPeriod, type Plan, usePlans } from "@/lib/ai/account";
import { formatNaira } from "../evidence/format";

const PERIODS: { value: BillingPeriod; label: string }[] = [
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];

const PERIOD_UNIT: Record<BillingPeriod, string> = {
  week: "/week",
  month: "/month",
  year: "/year",
};

/** The price, pre-discount "full" price, and discount % of a plan for a period. */
function priceFor(plan: Plan, period: BillingPeriod) {
  const num = (v: unknown) => (v == null ? null : Number(v));
  if (period === "week") return { price: num(plan.weekly_price), full: null, discount: 0 };
  if (period === "year")
    return {
      price: num(plan.yearly_price),
      full: num(plan.yearly_full_price),
      discount: num(plan.yearly_discount_percent) ?? 0,
    };
  return {
    price: num(plan.monthly_price),
    full: num(plan.monthly_full_price),
    discount: num(plan.monthly_discount_percent) ?? 0,
  };
}

function planHighlights(plan: Plan): string[] {
  const out: string[] = [];
  const limits = (plan.limits ?? {}) as Record<string, number | null>;
  const packs = limits.answer_pack;
  out.push(
    packs == null
      ? "Unlimited answer packs"
      : `${packs} answer pack${packs === 1 ? "" : "s"} a month`,
  );
  if (limits.cv == null) out.push("Unlimited tailored CVs");
  else if (limits.cv) out.push(`${limits.cv} tailored CVs a month`);
  if (limits.coaching_session) out.push(`${limits.coaching_session} interview sessions a month`);
  const features = (plan.features ?? []) as string[];
  if (features.includes("extension")) out.push("Browser extension");
  if (features.includes("email_tracking")) out.push("Email tracking");
  if (features.includes("priority_alerts")) out.push("Priority alerts");
  return out;
}

export function PricingView() {
  const plans = usePlans();
  const [period, setPeriod] = useState<BillingPeriod>("month");

  const rows = (plans.data ?? []) as Plan[];
  const free = rows.find((p) => p.code === "free");
  const paid = rows.filter((p) => p.purchasable);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <main id="main" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="rounded-r-lg border border-line bg-gradient-to-br from-brand-blue-soft via-surface to-brand-gold-soft px-5 py-10 text-center sm:px-10 sm:py-14">
          <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-deep uppercase">
            Straightforward plans
          </p>
          <h1 className="mt-3 font-display text-display-xl text-balance leading-[1.05]">
            Simple pricing.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-body-l leading-relaxed text-muted">
            Start free. Pay only when it helps. Longer plans cost less, and jobs are never
            paywalled.
          </p>
        </div>

        {/* Period toggle */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <span className="text-sm font-semibold text-muted">Billing period</span>
          <ToggleGroup
            type="single"
            aria-label="Billing period"
            value={period}
            // A single-select group can be emptied by clicking the active item;
            // a billing period must always be chosen, so ignore that.
            onValueChange={(value) => value && setPeriod(value as BillingPeriod)}
            className="rounded-full border border-line bg-sunken p-1"
          >
            {PERIODS.map((p) => (
              <ToggleGroupItem
                key={p.value}
                value={p.value}
                className="h-9 rounded-full px-4 text-body-s font-semibold data-[state=on]:shadow-e1"
              >
                {p.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {plans.isError ? (
          <ErrorToast title="We couldn't load pricing." />
        ) : plans.isPending ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-80" />
            <Skeleton className="h-80" />
            <Skeleton className="h-80" />
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {free && <FreeCard plan={free} />}
            {paid.map((plan) => (
              <PaidCard key={plan.code} plan={plan} period={period} />
            ))}
          </div>
        )}

        <section className="mt-12 rounded-r-lg border border-line bg-sunken p-6 text-center sm:p-8">
          <h2 className="font-display text-h3">What we never charge for</h2>
          <p className="mt-2 text-body text-muted">
            Jobs. Introductions. Offers. Those are always free.
          </p>
        </section>
      </main>
    </div>
  );
}

function Highlights({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-2">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-body-s">
          <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function FreeCard({ plan }: { plan: Plan }) {
  return (
    <div className="flex flex-col rounded-r-lg border border-line bg-surface p-6 shadow-e1 transition-shadow hover:shadow-e2 sm:p-7">
      <div className="flex min-h-7 items-center justify-between">
        <p className="font-display text-h3">{plan.name}</p>
        <span className="rounded-full bg-brand-blue-soft px-2.5 py-1 text-caption font-semibold text-accent">
          Start free
        </span>
      </div>
      <p className="mt-2 text-metric-xl tabular-nums">₦0</p>
      <p className="text-body-s text-muted">free forever</p>
      <Highlights items={planHighlights(plan)} />
      <Button asChild variant="outline" className="mt-6">
        <Link href="/ai/signup">Get started</Link>
      </Button>
    </div>
  );
}

function PaidCard({ plan, period }: { plan: Plan; period: BillingPeriod }) {
  const { price, full, discount } = priceFor(plan, period);
  const pro = plan.code === "pro";
  return (
    <div
      className={
        pro
          ? "relative flex flex-col rounded-r-lg border border-brand-gold-line bg-surface p-6 shadow-e2 ring-1 ring-brand-gold-line sm:p-7"
          : "flex flex-col rounded-r-lg border border-line bg-surface p-6 shadow-e1 transition-shadow hover:shadow-e2 sm:p-7"
      }
    >
      <div className="flex items-center justify-between">
        <p className="font-display text-h3">{plan.name}</p>
        {pro && (
          <span className="rounded-full bg-brand-gold-soft px-2.5 py-1 text-caption font-semibold text-brand-gold-deep">
            Most features
          </span>
        )}
        {discount > 0 && (
          <span className="rounded-full bg-success-bg px-2.5 py-1 text-caption font-semibold text-success">
            save {Math.round(discount)}%
          </span>
        )}
      </div>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="text-metric-xl tabular-nums">
          {price == null ? "—" : formatNaira(price)}
        </span>
        <span className="text-body-s text-muted">{PERIOD_UNIT[period]}</span>
      </p>
      {full != null && full > (price ?? 0) ? (
        <p className="text-body-s text-subtle">
          <span className="line-through tabular-nums">{formatNaira(full)}</span> at the weekly rate
        </p>
      ) : (
        <p className="text-body-s text-muted">
          billed {period === "week" ? "weekly" : period === "month" ? "monthly" : "yearly"}
        </p>
      )}
      <Highlights items={planHighlights(plan)} />
      <Button asChild variant="outline" className="mt-6">
        <Link href="/ai/signup">Get {plan.name}</Link>
      </Button>
    </div>
  );
}
