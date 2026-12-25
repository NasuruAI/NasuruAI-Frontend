import Link from "next/link";

export default function ProfileNotFound() {
  return (
    <main id="main" className="mx-auto max-w-[640px] px-4 py-16 text-ink">
      <p className="text-overline font-bold tracking-[0.12em] text-brand-gold-deep uppercase">
        Nasuru AI
      </p>
      <h1 className="mt-1 font-display text-h2 text-ink">This profile isn&apos;t shared</h1>
      <p className="mt-2 text-body text-muted">
        Its owner may have turned sharing off or replaced the link. Ask them for the current one.
      </p>
      <Link
        href="/ai"
        className="mt-6 inline-block font-semibold text-accent underline underline-offset-3"
      >
        Go to Nasuru AI
      </Link>
    </main>
  );
}
