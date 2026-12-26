import { Button } from "@/components/shadcn/ui/button";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  FileText,
  Flag,
  Globe,
  Heart,
  ListChecks,
  MessageSquareText,
  PlaneTakeoff,
  PlayCircle,
  Rocket,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FeaturedScholarshipPopup } from "@/components/ai/study/FeaturedScholarshipPopup";
import { COUNTRY_PHOTO } from "@/lib/ai/country-photos";
import { BrandLockup } from "@/components/ai/Brand";
import { HeroVideo } from "@/components/ai/HeroVideo";
import { HERO_POSTER } from "@/lib/ai/hero-video";
import { preconnect, preload } from "react-dom";
import { ArticleCard } from "@/components/ai/articles/ArticleCard";
import { featuredGuides } from "@/lib/blog";

export const metadata = {
  title: "Nasuru AI — know your real route abroad",
  description:
    "Check the visas you actually qualify for, see only employers who can truly sponsor you, and get every application answer prepared. Free to start, no card.",
};

const HERO_PHOTO =
  "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=720&q=70";

/** The faces beside "Built for people planning their move from Nigeria." Free
 *  under the Unsplash License, cropped to the face by Unsplash. By Prince
 *  Akachi, Ian Pette, Dominic Uzoanya and Iwaria Inc. */
const COMMUNITY_FACES = [
  "photo-1530785602389-07594beb8b73",
  "photo-1771584969936-571ef1c3f130",
  "photo-1602342323893-b11f757957c9",
  "photo-1655720348592-126893a71778",
].map((id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&crop=faces&w=96&h=96&q=70`);

/** Icon tone → container colours. Keeps the tool/feature icons varied like the
 *  reference (red, gold, blue, green, navy) without hard-coding hexes. */
const TONES = {
  red: "bg-accent-soft text-accent",
  gold: "bg-brand-gold-soft text-brand-gold-deep",
  blue: "bg-info-bg text-info",
  green: "bg-success-bg text-success",
  navy: "bg-sunken text-ink",
} as const;
type Tone = keyof typeof TONES;

/** The destinations we cover, shown as landmark cards linking to each guide. */
const DESTINATIONS: { code: string; slug: string; name: string }[] = [
  { code: "DE", slug: "de", name: "Germany" },
  { code: "GB", slug: "gb", name: "United Kingdom" },
  { code: "CA", slug: "ca", name: "Canada" },
  { code: "IE", slug: "ie", name: "Ireland" },
  { code: "NL", slug: "nl", name: "Netherlands" },
  { code: "CH", slug: "ch", name: "Switzerland" },
  { code: "US", slug: "us", name: "United States" },
];

const FEATURES: { icon: LucideIcon; tone: Tone; title: string; text: string }[] = [
  {
    icon: ShieldCheck,
    tone: "red",
    title: "No false promises",
    text: "Honest, up-to-date advice.",
  },
  { icon: Zap, tone: "blue", title: "No job fees", text: "We never charge for job listings." },
  { icon: Heart, tone: "gold", title: "You stay in control", text: "Your data, your decisions." },
];

const TOOLS: { href: string; icon: LucideIcon; tone: Tone; label: string; description: string }[] =
  [
    {
      href: "/ai/tools/eligibility",
      icon: PlaneTakeoff,
      tone: "red",
      label: "Visa Eligibility Checker",
      description: "See which routes may fit you.",
    },
    {
      href: "/ai/tools/crs",
      icon: Globe,
      tone: "gold",
      label: "Canada CRS Score",
      description: "Estimate your Express Entry score.",
    },
    {
      href: "/ai/tools/uk-points",
      icon: Flag,
      tone: "blue",
      label: "UK Skilled Worker",
      description: "Check the route requirements.",
    },
    {
      href: "/ai/tools/opportunity-card",
      icon: Sparkles,
      tone: "navy",
      label: "Germany Opportunity Card",
      description: "Review the points-based route.",
    },
    {
      href: "/ai/tools/grade-converter",
      icon: FileText,
      tone: "blue",
      label: "Grade Converter",
      description: "Make sense of your qualifications.",
    },
    {
      href: "/ai/tools/offer-checker",
      icon: ShieldAlert,
      tone: "green",
      label: "Is this offer a scam?",
      description: "Paste a WhatsApp or email and check it.",
    },
  ];

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: MessageSquareText,
    title: "Tell us about you",
    text: "Answer a few questions about your profile and goals.",
  },
  {
    icon: ListChecks,
    title: "See your options",
    text: "Get matched with the routes and jobs that may fit.",
  },
  {
    icon: Rocket,
    title: "Take action",
    text: "Follow a plan you understand, with sources you can check.",
  },
];

const PLANS: { name: string; line: string; price: string; unit: string; popular?: boolean }[] = [
  { name: "Free", line: "Check eligibility, routes and jobs.", price: "$0", unit: "/forever" },
  {
    name: "Plus",
    line: "Unlock tailored CVs and more, each month.",
    price: "See pricing",
    unit: "",
    popular: true,
  },
  {
    name: "Pro",
    line: "Unlimited packs, coaching and priority support.",
    price: "See pricing",
    unit: "",
  },
];

/** The red-over-gold corner wave from the reference. */
function BrandWave({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 64" className={className} aria-hidden="true" preserveAspectRatio="none">
      <path d="M0 42 Q 42 12 120 30 L120 64 L0 64 Z" fill="var(--brand-gold-on-ink)" />
      <path d="M0 52 Q 52 22 120 44 L120 64 L0 64 Z" fill="var(--accent)" />
    </svg>
  );
}

function ToneIcon({
  icon: Icon,
  tone,
  className,
}: {
  icon: LucideIcon;
  tone: Tone;
  className?: string;
}) {
  return (
    <span
      className={`grid size-11 shrink-0 place-items-center rounded-2xl ${TONES[tone]} ${className ?? ""}`}
    >
      <Icon aria-hidden className="size-5" strokeWidth={2.2} />
    </span>
  );
}

/** The featured guides come from the blog; refreshed every few minutes. */
export const revalidate = 300;

export default async function AiLandingPage() {
  const guides = await featuredGuides();
  // The hero video's poster fills the first screen, so fetch it early.
  preconnect("https://res.cloudinary.com");
  preload(HERO_POSTER, { as: "image", fetchPriority: "high" });
  return (
    <div className="bg-canvas text-ink">
      <FeaturedScholarshipPopup />
      <main id="main">
        {/* ---------------------------------------------------------- Hero -- */}
        {/* On wide screens the video (under a 20% dark overlay) fills the whole
            hero and the copy over it is white: the video is fixed-colour in both
            themes, so it can't use theme tokens. When the hero stacks, a 16:9
            video stretched over the very tall block would be blown up, so it
            becomes a band across the top, under half the screen, and the copy
            sits below it in the normal theme colours. */}
        <section className="relative isolate overflow-hidden bg-canvas lg:bg-[#0b2447]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-14 sm:px-6 sm:pb-20 lg:grid-cols-[1fr_0.9fr] lg:gap-14 lg:py-20">
            <div className="text-ink lg:max-w-2xl lg:text-white lg:text-shadow-lg/40">
              <div
                aria-hidden="true"
                className="pointer-events-none relative -mx-4 mb-8 h-[45svh] max-h-[28rem] min-h-56 bg-[#0b2447] sm:-mx-6 sm:mb-10 lg:absolute lg:inset-0 lg:-z-10 lg:m-0 lg:h-auto lg:max-h-none"
              >
                <HeroVideo className="size-full object-cover" />
                <div className="absolute inset-0 bg-black/20" />
              </div>
              <p className="inline-flex items-center gap-2 rounded-full border border-brand-gold-line bg-brand-gold-soft px-3.5 py-1.5 text-caption font-bold text-brand-gold-deep text-shadow-none">
                <Star aria-hidden className="size-4 fill-brand-gold-deep" />
                Your global immigration companion
              </p>
              <h1 className="mt-6 text-display-xl text-balance">
                Plan your move abroad with{" "}
                <span className="relative whitespace-nowrap text-accent lg:text-[#f6b51e]">
                  confidence
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 320 22"
                    preserveAspectRatio="none"
                    className="absolute -bottom-2 left-0 h-3 w-full text-accent"
                  >
                    <path
                      d="M4 14 C 90 4, 230 4, 316 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-body-l leading-8 text-muted lg:text-white/90">
                Check your visa eligibility, explore opportunities, and get step-by-step guidance —
                all in one place, grounded in sources you can verify.
              </p>
              <div className="mt-8 flex flex-col gap-3 text-shadow-none sm:flex-row sm:items-center">
                <Button asChild size="lg" className="h-14 px-6 text-base shadow-e2">
                  <Link href="/ai/tools/eligibility">
                    <Search aria-hidden className="size-4" />
                    Check eligibility free
                    <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-14 px-6 text-base">
                  <Link href="/ai/how-it-works">
                    <PlayCircle aria-hidden className="size-5 text-accent" />
                    See how it works
                  </Link>
                </Button>
              </div>
              <div className="mt-7 flex items-center gap-3">
                <div className="flex -space-x-2.5" aria-hidden="true">
                  {COMMUNITY_FACES.map((src) => (
                    <span
                      key={src}
                      className="relative size-9 overflow-hidden rounded-full border-2 border-surface bg-sunken"
                    >
                      <Image src={src} alt="" fill sizes="36px" className="object-cover" />
                    </span>
                  ))}
                </div>
                <p className="text-body-s font-medium text-muted lg:text-white/90">
                  Built for people planning their move from Nigeria.
                </p>
              </div>
            </div>

            {/* Product-preview card, with a travel photo + wave behind it. */}
            <div className="relative mx-auto w-full max-w-[36rem] lg:ml-auto">
              <div
                aria-hidden="true"
                className="absolute -top-8 -right-4 hidden h-60 w-80 overflow-hidden rounded-[1.75rem] shadow-e2 lg:block"
              >
                <Image src={HERO_PHOTO} alt="" fill sizes="320px" className="object-cover" />
                <BrandWave className="absolute -bottom-px -left-px h-16 w-32" />
              </div>

              <div className="relative z-10 rounded-[1.75rem] border border-line bg-surface p-3 shadow-e3 sm:p-4">
                <div className="overflow-hidden rounded-[1.25rem] border border-line bg-canvas">
                  <div className="flex items-center justify-between border-b border-line bg-surface px-5 py-4">
                    <div className="flex items-center gap-3">
                      <BrandLockup name="Nasuru AI" size="sm" />
                      <span className="hidden text-body-s font-semibold text-muted sm:inline">
                        Your workspace
                      </span>
                    </div>
                    <span className="rounded-full border border-brand-gold-line bg-brand-gold-soft px-2.5 py-1 text-caption font-bold text-brand-gold-deep">
                      Example
                    </span>
                  </div>

                  <div className="p-5 sm:p-6">
                    <div className="rounded-2xl bg-ink p-5 text-ink-inverse sm:p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-caption font-bold tracking-[0.12em] text-ink-inverse/70 uppercase">
                            Your options
                          </p>
                          <p className="mt-2 text-h3 font-bold">
                            Understand the route before you take it.
                          </p>
                        </div>
                        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-ink-inverse/10">
                          <Globe aria-hidden className="size-6" />
                        </span>
                      </div>
                      <div className="mt-6 flex items-center gap-3">
                        <span className="grid size-7 place-items-center rounded-full bg-brand-gold-on-ink text-ink">
                          <Check aria-hidden className="size-4" strokeWidth={3} />
                        </span>
                        <span className="h-px flex-1 bg-ink-inverse/25" />
                        <span className="grid size-7 place-items-center rounded-full border border-ink-inverse/35 text-caption font-bold">
                          2
                        </span>
                        <span className="h-px flex-1 bg-ink-inverse/25" />
                        <span className="grid size-7 place-items-center rounded-full border border-ink-inverse/35 text-caption font-bold">
                          3
                        </span>
                      </div>
                      <div className="mt-3 flex justify-between text-caption font-medium text-ink-inverse/70">
                        <span>Check eligibility</span>
                        <span>Compare routes</span>
                        <span>Prepare answers</span>
                      </div>
                    </div>

                    <div className="mt-5">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="font-bold">Start with what matters</p>
                        <Link href="/ai/tools" className="text-caption font-bold text-accent">
                          See all tools →
                        </Link>
                      </div>
                      <ul className="space-y-2.5">
                        <li className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5">
                          <ToneIcon icon={ShieldCheck} tone="red" className="size-9 rounded-xl" />
                          <span className="min-w-0 flex-1">
                            <span className="block text-body-s font-semibold">
                              Check eligibility
                            </span>
                            <span className="mt-0.5 block text-caption text-muted">
                              Understand what may fit your profile
                            </span>
                          </span>
                          <ArrowRight aria-hidden className="size-4 text-subtle" />
                        </li>
                        <li className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5">
                          <ToneIcon
                            icon={BriefcaseBusiness}
                            tone="gold"
                            className="size-9 rounded-xl"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-body-s font-semibold">
                              Explore sponsor jobs
                            </span>
                            <span className="mt-0.5 block text-caption text-muted">
                              Search roles with clear requirements
                            </span>
                          </span>
                          <ArrowRight aria-hidden className="size-4 text-subtle" />
                        </li>
                      </ul>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-caption leading-relaxed text-subtle">
                      <ShieldCheck aria-hidden className="size-4 shrink-0 text-accent" />
                      Sources trusted. You decide. You submit.
                    </div>
                  </div>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="absolute -right-3 -bottom-5 hidden items-center gap-2 rounded-2xl border border-line bg-surface px-4 py-3 shadow-e2 sm:flex"
              >
                <span className="grid size-8 place-items-center rounded-full bg-success-bg text-success">
                  <Check aria-hidden className="size-4" strokeWidth={2.5} />
                </span>
                <span className="text-body-s font-bold">No job fees. Ever.</span>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ Features -- */}
        <section aria-label="How we work" className="bg-canvas">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid gap-5 rounded-3xl bg-sunken p-6 sm:grid-cols-3 sm:p-8">
              {FEATURES.map((item, index) => (
                <div
                  key={item.title}
                  className={`flex items-center gap-3.5 ${
                    index < 2 ? "sm:border-r sm:border-line sm:pr-6" : ""
                  }`}
                >
                  <ToneIcon icon={item.icon} tone={item.tone} />
                  <div>
                    <p className="font-bold">{item.title}</p>
                    <p className="mt-0.5 text-body-s text-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- Destinations -- */}
        <section aria-label="Where people go" className="bg-canvas">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-overline font-bold text-accent uppercase">Where people go</p>
                <h2 className="mt-3 text-h1 text-balance">
                  Seven destinations, checked route by route.
                </h2>
              </div>
              <Button asChild variant="tertiary">
                <Link href="/ai/countries/de">
                  <ArrowRight aria-hidden className="size-4" />
                  Explore destinations
                </Link>
              </Button>
            </div>
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {DESTINATIONS.map((place) => (
                <li key={place.code}>
                  <Link
                    href={`/ai/countries/${place.slug}`}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-2xl shadow-e1 transition duration-m-fast hover:-translate-y-0.5 hover:shadow-e2"
                  >
                    <Image
                      src={COUNTRY_PHOTO[place.code]}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 22vw, (min-width: 640px) 31vw, 46vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-4">
                      <span className="font-display text-h4 text-ink-inverse">{place.name}</span>
                      <ArrowRight
                        aria-hidden
                        className="size-4 shrink-0 text-ink-inverse/80 transition-transform group-hover:translate-x-0.5"
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* -------------------------------------------------------- Guides -- */}
        {guides.length > 0 && (
          <section aria-labelledby="guides-heading" className="bg-canvas">
            <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-overline font-bold text-accent uppercase">Route guides</p>
                  <h2 id="guides-heading" className="mt-3 text-h1 text-balance">
                    Exactly what each route takes.
                  </h2>
                  <p className="mt-3 max-w-xl text-body-l leading-relaxed text-muted">
                    Step-by-step visa guides for applying from Nigeria, every rule linked to its
                    official source.
                  </p>
                </div>
                <Button asChild variant="tertiary">
                  <Link href="/ai/articles">
                    <ArrowRight aria-hidden className="size-4" />
                    All visa guides
                  </Link>
                </Button>
              </div>
              <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {guides.slice(0, 4).map((post) => (
                  <li key={post.slug}>
                    <ArticleCard post={post} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* --------------------------------------------------------- Tools -- */}
        <section id="tools" className="bg-canvas">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div className="lg:sticky lg:top-24">
              <p className="text-overline font-bold text-accent uppercase">Powerful tools</p>
              <h2 className="mt-3 text-h1 text-balance">No shortcuts with your future.</h2>
              <p className="mt-4 max-w-md text-body-l leading-relaxed text-muted">
                Explore visa options, check your eligibility, and discover opportunities in top
                countries — every figure shows where it comes from.
              </p>
              <Button asChild size="lg" className="mt-6 px-6">
                <Link href="/ai/tools">
                  <ArrowRight aria-hidden className="size-4" />
                  Explore all tools
                </Link>
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {TOOLS.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-e1 transition duration-m-fast hover:-translate-y-0.5 hover:shadow-e2"
                >
                  <ToneIcon icon={tool.icon} tone={tool.tone} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-ink">{tool.label}</span>
                    <span className="mt-0.5 block text-body-s text-muted">{tool.description}</span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- How it works -- */}
        <section id="how-it-works" className="bg-canvas">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="text-overline font-bold text-accent uppercase">Simple by design</p>
              <h2 className="mt-3 text-h1 text-balance">
                From first question to a plan you understand.
              </h2>
              <p className="mt-4 max-w-md text-body-l leading-relaxed text-muted">
                Answer a few questions. Get clear, personalised advice and next steps — one at a
                time, at your pace.
              </p>
              <Button asChild size="lg" className="mt-6 px-6">
                <Link href="/ai/how-it-works">
                  <ArrowRight aria-hidden className="size-4" />
                  How it works
                </Link>
              </Button>
            </div>
            <ol className="grid gap-5 sm:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="relative text-center">
                  <div className="relative mx-auto grid size-20 place-items-center rounded-full bg-accent-soft">
                    <step.icon aria-hidden className="size-8 text-accent" strokeWidth={2} />
                    <span className="absolute -top-1 -right-1 grid size-7 place-items-center rounded-full bg-accent text-caption font-bold text-on-accent shadow-e1">
                      {index + 1}
                    </span>
                  </div>
                  <p className="mt-4 text-h4 font-bold">{step.title}</p>
                  <p className="mt-1.5 text-body-s leading-relaxed text-muted">{step.text}</p>
                  {index < STEPS.length - 1 && (
                    <ArrowRight
                      aria-hidden
                      className="absolute top-10 -right-3 hidden size-6 text-line-strong sm:block"
                    />
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ------------------------------------------------------- Pricing -- */}
        <section className="bg-canvas">
          <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20">
            <div className="grid gap-10 rounded-3xl bg-sunken p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div>
                <p className="text-overline font-bold text-accent uppercase">
                  Plans that grow with you
                </p>
                <h2 className="mt-3 text-h1 text-balance">Start free. Upgrade when it helps.</h2>
                <p className="mt-4 max-w-md leading-relaxed text-muted">
                  Explore the tools first. Choose a plan only when you need more support.
                </p>
                <Link
                  href="/ai/pricing"
                  className="mt-6 inline-flex items-center gap-1.5 text-body-s font-bold text-accent hover:gap-2.5"
                >
                  Compare plans
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {PLANS.map((plan) => (
                  <div
                    key={plan.name}
                    className={`relative rounded-2xl bg-surface p-5 shadow-e1 ${
                      plan.popular
                        ? "border-2 border-brand-gold-line ring-2 ring-brand-gold-soft"
                        : "border border-line"
                    }`}
                  >
                    {plan.popular && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-gold-on-ink px-3 py-1 text-caption font-bold whitespace-nowrap text-ink shadow-e1">
                        Most popular
                      </span>
                    )}
                    <p className="text-h4 font-extrabold">{plan.name}</p>
                    <p className="mt-1.5 min-h-10 text-body-s leading-relaxed text-muted">
                      {plan.line}
                    </p>
                    <p className="mt-3">
                      <span className={`text-h2 ${plan.popular ? "text-accent" : "text-ink"}`}>
                        {plan.price}
                      </span>
                      {plan.unit ? (
                        <span className="text-body-s text-muted"> {plan.unit}</span>
                      ) : null}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------- Final CTA -- */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20">
          <div className="relative isolate overflow-hidden rounded-3xl bg-ink px-6 py-12 text-ink-inverse sm:px-10 sm:py-14">
            <BrandWave className="absolute bottom-0 left-0 h-20 w-40 opacity-90" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-[-4rem] -z-10 size-80 rounded-full bg-accent/20 blur-3xl"
            />
            <div className="relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
              <div className="md:pl-24">
                <p className="text-overline font-bold text-brand-gold-on-ink uppercase">
                  Your next step is free
                </p>
                <h2 className="mt-3 max-w-2xl text-h1 text-balance">
                  Get a clearer picture of your options.
                </h2>
                <p className="mt-3 max-w-xl leading-relaxed text-ink-inverse/75">
                  Start with an eligibility check. No card, no pressure, and no promises we
                  can&apos;t keep.
                </p>
              </div>
              <Button asChild size="lg" className="h-14 shrink-0 px-6 text-base">
                <Link href="/ai/tools/eligibility">
                  <ArrowRight aria-hidden className="size-4" />
                  Check eligibility free
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
