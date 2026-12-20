/**
 * The route guides: one long-form article per route Nasuru checks. Written by
 * hand, server-rendered, and sourced only from official government pages
 * (GOV.UK, the German federal law and portals, US federal agencies, the
 * Government of Canada and Quebec) so every
 * figure can be checked at the link beside it.
 */

export type CountryCode = "GB" | "DE" | "US" | "CA";

/** An official source. Only government (or government-run) pages belong here. */
export interface Source {
  name: string;
  publisher: string;
  url: string;
}

export interface Step {
  title: string;
  text: string;
  /** Optional bullet points under the step. */
  points?: string[];
}

export interface Cost {
  item: string;
  amount: string;
  note?: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface Section {
  heading: string;
  paragraphs: string[];
  points?: string[];
}

export interface Article {
  slug: string;
  /**
   * The route this guide explains: a rules-engine route code where Nasuru
   * checks it, otherwise a descriptive code (Canada's routes).
   */
  route: string;
  country: CountryCode;
  countryName: string;
  /** Shown as the H1 and in search results (keep under ~60 characters). */
  title: string;
  /** Meta description (keep 120–160 characters). */
  description: string;
  /** One or two sentences for cards. */
  excerpt: string;
  keywords: string[];
  /** ISO dates. */
  published: string;
  updated: string;
  featured: boolean;
  /** A time-sensitive warning shown above everything else. */
  alert?: { title: string; text: string };
  intro: string[];
  glance: { label: string; value: string }[];
  steps: Step[];
  documents: string[];
  costs: Cost[];
  costNote?: string;
  sections: Section[];
  faqs: Faq[];
  sources: Source[];
  /** Slugs of related guides. */
  related: string[];
  /** The call to action at the end; defaults to the eligibility checker. */
  cta?: { title: string; text: string; label: string; href: string };
}
