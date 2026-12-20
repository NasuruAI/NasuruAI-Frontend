"use client";

/** /ai/help: the chat inline, with every way to reach a person beside it. */

import { Mail, Phone } from "lucide-react";
import { CONTACT } from "@/lib/company";
import { HelpChat, WhatsAppButton } from "./HelpChat";

export function HelpView() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-h1 text-ink">Help &amp; support</h1>
        <p className="max-w-[70ch] text-body text-muted">
          Ask our assistant about visas, study, work or using Nasuru. It answers only from pages our
          researchers have verified and shows you the exact words. If it can&apos;t help, a person
          on our team will.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section
          aria-label="Ask the assistant"
          className="flex h-[min(70dvh,40rem)] flex-col overflow-hidden rounded-r-lg border border-line bg-surface shadow-e1"
        >
          <HelpChat className="flex-1" />
        </section>

        <aside className="space-y-4 rounded-r-lg border border-line bg-surface p-4 shadow-e1">
          <h2 className="text-h4 text-ink">Talk to a person</h2>
          <p className="text-body-s text-muted">{CONTACT.hours}.</p>
          <WhatsAppButton label="Chat on WhatsApp" size="default" className="w-full" />
          <ul className="space-y-2 text-body-s">
            <li>
              <a
                href={CONTACT.phoneHref}
                className="inline-flex items-center gap-2 text-ink hover:underline"
              >
                <Phone aria-hidden className="size-4 text-subtle" /> {CONTACT.phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${CONTACT.email}`}
                className="inline-flex items-center gap-2 text-ink hover:underline"
              >
                <Mail aria-hidden className="size-4 text-subtle" /> {CONTACT.email}
              </a>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
