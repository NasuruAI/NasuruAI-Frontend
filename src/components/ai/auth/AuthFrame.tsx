/**
 * The frame every sign-in and sign-up page shares — across both the Nasuru AI
 * product and the legacy Agency stack, so auth looks like one product.
 *
 * A "premium split": a layered, token-driven backdrop, an elevated form card
 * with a hairline brand edge, and a trust panel on the right. No app chrome — a
 * signed-out visitor has no plan yet. Server component: no hooks, no client JS;
 * the backdrop is static, so it needs no reduced-motion handling.
 */
import { Check, Lock, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BrandLockup } from "@/components/ui/Brand";

/** A calm, on-brand travel image for the auth split — a journey, not a product shot. */
const AUTH_PHOTO =
  "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=70";

/** The promises that hold on both products — shown as cards on the right (lg)
 * and as a compact strip under the card on small screens. */
const PROMISES = [
  {
    title: "No one can guarantee your visa.",
    detail: "We show your real chances and where the rules come from — never false certainty.",
  },
  {
    title: "We never charge for a job or introduction.",
    detail: "You only ever pay for guidance you can see. Nothing hidden, no commission.",
  },
  {
    title: "You review and submit everything yourself.",
    detail: "Your account, your documents, your decisions — start to finish.",
  },
] as const;

/** The default right-hand panel: a full-height branded travel image with the
 * trust promises laid over a deep-navy gradient — a journey you can picture,
 * with the facts that keep it honest. Hidden below lg (phones get the strip). */
export function AuthTrustAside() {
  return (
    <aside className="relative hidden h-[40rem] max-h-[80vh] overflow-hidden rounded-r-lg shadow-e2 lg:block">
      <Image
        src={AUTH_PHOTO}
        alt=""
        fill
        sizes="(min-width: 1024px) 42vw, 0px"
        className="object-cover"
        priority={false}
      />
      {/* Deep-navy wash so white copy stays legible over any photo region. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-ink via-ink/85 to-ink/20"
      />
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-blue via-accent to-brand-gold"
      />

      <div className="relative flex h-full flex-col justify-end p-8 text-ink-inverse xl:p-10">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-overline uppercase backdrop-blur-sm">
          <ShieldCheck aria-hidden className="size-4" />A more transparent way forward
        </span>
        <h2 className="mt-5 max-w-md font-display text-display-l text-balance">
          Your next step, with the facts in view.
        </h2>
        <p className="mt-3 max-w-md text-body leading-relaxed text-ink-inverse/80">
          Understand your options, see where every rule comes from, and stay in control of each
          decision along the way.
        </p>
        <ul className="mt-7 space-y-3">
          {PROMISES.map((promise) => (
            <li key={promise.title} className="flex items-start gap-3">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-brand-gold-on-ink text-ink">
                <Check aria-hidden className="size-4" strokeWidth={2.75} />
              </span>
              <div className="min-w-0">
                <p className="font-semibold">{promise.title}</p>
                <p className="mt-0.5 text-body-s leading-relaxed text-ink-inverse/70">
                  {promise.detail}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

/** The same promises, condensed to one reassuring line for phones (the aside is
 * hidden below lg, so without this a mobile visitor sees a form and nothing else). */
function MobileTrustStrip() {
  return (
    <ul className="mx-auto mt-6 flex max-w-md flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-caption text-muted lg:hidden">
      <li className="inline-flex items-center gap-1.5">
        <Lock aria-hidden className="size-3.5 text-brand-gold-deep" />
        No visa promises
      </li>
      <li aria-hidden className="text-line-strong">
        ·
      </li>
      <li>We never charge for a job</li>
      <li aria-hidden className="text-line-strong">
        ·
      </li>
      <li>You stay in control</li>
    </ul>
  );
}

export function AuthFrame({
  title,
  lead,
  children,
  footer,
  aside = <AuthTrustAside />,
  brandName = "Nasuru AI",
  brandHref = "/ai",
  brandDescriptor,
}: {
  title: string;
  lead?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** The right-hand panel (lg+). Defaults to the trust panel. */
  aside?: React.ReactNode;
  brandName?: string;
  brandHref?: string;
  brandDescriptor?: string;
}) {
  return (
    <main id="main" className="relative isolate min-h-screen overflow-hidden bg-canvas">
      {/* Layered, token-driven glow — reads in both themes, no motion. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 right-[-12rem] size-[40rem] rounded-full bg-brand-blue-soft/50 blur-3xl" />
        <div className="absolute top-1/4 left-[-14rem] size-[34rem] rounded-full bg-accent-soft/40 blur-3xl" />
        <div className="absolute right-1/4 bottom-[-18rem] size-[32rem] rounded-full bg-brand-gold-soft/40 blur-3xl" />
      </div>

      <div className="mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_0.85fr] lg:gap-20 lg:py-16">
        <section className="mx-auto w-full max-w-md lg:mx-0">
          <Link
            href={brandHref}
            aria-label={`${brandName} home`}
            className="mb-8 inline-flex rounded-r-sm"
          >
            <BrandLockup name={brandName} descriptor={brandDescriptor} size="lg" />
          </Link>

          <div className="relative overflow-hidden rounded-r-lg border border-line bg-surface shadow-e2">
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-blue via-accent to-brand-gold"
            />
            <div className="p-6 sm:p-8">
              <h1 className="font-display text-h2 text-balance text-ink">{title}</h1>
              {lead && <p className="mt-2 text-body leading-relaxed text-muted">{lead}</p>}
              <div className="mt-6">{children}</div>
            </div>
          </div>

          {footer && (
            <div className="mt-6 space-y-2 text-center text-body-s text-muted">{footer}</div>
          )}

          <MobileTrustStrip />
        </section>

        {aside}
      </div>
    </main>
  );
}
