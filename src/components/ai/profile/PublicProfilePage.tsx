/**
 * The shareable profile: a portfolio page on screen and a clean, one-column
 * resume in print (the "Save as PDF" button). Rendered on the server from
 * what the candidate chose to share; only their confirmed details reach it.
 */

import { Mail, Phone } from "lucide-react";
import Link from "next/link";
import {
  dateRange,
  initials,
  LANGUAGE_LEVEL_NAMES,
  monthYear,
  testName,
  text,
} from "@/lib/ai/profile-format";
import type { ProfileSection, PublicProfile } from "@/lib/ai/public-profile";
import { ProfileActions } from "./ProfileActions";

type Entry = Record<string, unknown>;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="break-inside-avoid-page border-t border-line pt-6 print:pt-4">
      <h2 className="text-overline font-bold tracking-[0.12em] text-muted uppercase print:text-ink">
        {title}
      </h2>
      <div className="mt-4 print:mt-2">{children}</div>
    </section>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-body-s text-ink print:border-ink/30 print:px-2 print:py-0.5">
      {children}
    </li>
  );
}

function Experience({ roles }: { roles: Entry[] }) {
  return (
    <ol className="space-y-6 print:space-y-3">
      {roles.map((role, index) => {
        const place = [text(role.employer), text(role.city)].filter(Boolean).join(" · ");
        const duties = Array.isArray(role.duties) ? role.duties.map(text).filter(Boolean) : [];
        return (
          <li key={index} className="relative break-inside-avoid pl-6 print:pl-0">
            <span
              aria-hidden
              className={`absolute top-1.5 left-0 size-[11px] rounded-full border-2 print:hidden ${
                role.current ? "border-accent bg-accent" : "border-line-strong bg-surface"
              }`}
            />
            {index < roles.length - 1 && (
              <span
                aria-hidden
                className="absolute top-5 -bottom-6 left-[5px] w-px bg-line print:hidden"
              />
            )}
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
              <h3 className="font-semibold text-ink">{text(role.title) || "Role"}</h3>
              <p className="text-body-s text-muted tabular-nums">{dateRange(role)}</p>
            </div>
            {place && <p className="text-body-s text-ink">{place}</p>}
            {duties.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-body-s text-muted print:text-ink">
                {duties.map((duty, at) => (
                  <li key={at}>{duty}</li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Education({ entries }: { entries: Entry[] }) {
  return (
    <ul className="space-y-4 print:space-y-2">
      {entries.map((entry, index) => {
        const subject = text(entry.field);
        const where = [text(entry.institution), dateRange(entry)].filter(Boolean).join(" · ");
        return (
          <li key={index} className="break-inside-avoid">
            <h3 className="font-semibold text-ink">
              {text(entry.qualification) || "Qualification"}
              {subject && <span className="font-normal text-muted"> in {subject}</span>}
            </h3>
            {where && <p className="text-body-s text-ink">{where}</p>}
            {text(entry.grade) && <p className="text-body-s text-muted">{text(entry.grade)}</p>}
          </li>
        );
      })}
    </ul>
  );
}

function Pills({ section, entries }: { section: ProfileSection; entries: Entry[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {entries.map((entry, index) => {
        if (section === "language") {
          const level = text(entry.level);
          return (
            <Pill key={index}>
              <span className="font-medium">{text(entry.language)}</span>
              {level && (
                <span className="text-muted">· {LANGUAGE_LEVEL_NAMES[level] ?? level}</span>
              )}
            </Pill>
          );
        }
        if (section === "certification") {
          const meta = [text(entry.issuer), monthYear(entry.issued)].filter(Boolean).join(", ");
          return (
            <Pill key={index}>
              <span className="font-medium">{text(entry.name)}</span>
              {meta && <span className="text-muted">· {meta}</span>}
            </Pill>
          );
        }
        if (section === "test_score") {
          const taken = monthYear(entry.taken);
          return (
            <Pill key={index}>
              <span className="font-medium">
                {testName(entry.test)} {text(entry.overall)}
              </span>
              {taken && <span className="text-muted">· {taken}</span>}
            </Pill>
          );
        }
        return (
          <Pill key={index}>
            <span className="font-medium">{text(entry.name)}</span>
          </Pill>
        );
      })}
    </ul>
  );
}

const TITLES: Record<ProfileSection, string> = {
  work: "Experience",
  education: "Education",
  certification: "Certifications",
  skill: "Skills",
  language: "Languages",
  test_score: "Test scores",
};

export function PublicProfilePage({ profile }: { profile: PublicProfile }) {
  const sections = Object.entries(profile.sections).filter(
    ([, entries]) => entries && entries.length > 0,
  ) as [ProfileSection, Entry[]][];

  return (
    <main
      id="main"
      className="mx-auto max-w-3xl px-4 py-10 text-ink sm:px-6 print:max-w-none print:p-0 print:text-[11pt]"
    >
      <article className="rounded-r-lg border border-line bg-surface p-6 shadow-sm sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <span
            aria-hidden
            className="flex size-20 shrink-0 items-center justify-center rounded-full bg-brand-gold-on-ink font-display text-h2 text-ink print:hidden"
          >
            {initials(profile.name)}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-h1 text-ink">{profile.name}</h1>
            {profile.headline && <p className="mt-1 text-body-l text-muted">{profile.headline}</p>}
            {(profile.email || profile.phone) && (
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-body-s">
                {profile.email && (
                  <li>
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex items-center gap-1.5 text-ink underline-offset-3 hover:underline"
                    >
                      <Mail aria-hidden className="size-4 text-muted" />
                      {profile.email}
                    </a>
                  </li>
                )}
                {profile.phone && (
                  <li>
                    <a
                      href={`tel:${profile.phone}`}
                      className="inline-flex items-center gap-1.5 text-ink underline-offset-3 hover:underline"
                    >
                      <Phone aria-hidden className="size-4 text-muted" />
                      {profile.phone}
                    </a>
                  </li>
                )}
              </ul>
            )}
          </div>
          <ProfileActions />
        </header>

        <div className="mt-8 space-y-8 print:mt-4 print:space-y-4">
          {profile.about && (
            <Section title="About">
              <p className="text-body whitespace-pre-line text-ink">{profile.about}</p>
            </Section>
          )}
          {sections.map(([section, entries]) => (
            <Section key={section} title={TITLES[section]}>
              {section === "work" ? (
                <Experience roles={entries} />
              ) : section === "education" ? (
                <Education entries={entries} />
              ) : (
                <Pills section={section} entries={entries} />
              )}
            </Section>
          ))}
          {sections.length === 0 && !profile.about && (
            <p className="text-body text-muted">
              {profile.first_name || "This person"} hasn&apos;t added details to share yet.
            </p>
          )}
        </div>
      </article>

      <footer className="mt-6 text-center text-caption text-muted print:mt-4">
        Shared with{" "}
        <Link href="/ai" className="font-semibold text-ink underline-offset-3 hover:underline">
          Nasuru AI
        </Link>
        <span className="print:hidden">
          {" "}
          · Planning your own move?{" "}
          <Link href="/ai/start" className="underline underline-offset-3">
            Start free
          </Link>
        </span>
      </footer>
    </main>
  );
}
