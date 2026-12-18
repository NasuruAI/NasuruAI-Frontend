/**
 * SEO plumbing: one absolute site origin and the site's one-sentence
 * description. Canonical tags, Open Graph URLs, robots.txt and the sitemap
 * all need the origin, and a site reachable on two hostnames splits its own
 * ranking — `NEXT_PUBLIC_SITE_URL` is the single answer.
 */

import { COMPANY } from "@/lib/company";
import type { Pricing } from "@/lib/pricing";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);

export const SITE_NAME = COMPANY.tradingName;

/**
 * What the site is, in one sentence, for search results and share cards.
 *
 * A function rather than a constant because it quotes the fee, and the fee is a
 * database row. Callers that have the pricing pass it; the ones that genuinely
 * cannot — the root layout's static metadata — get the sentence without a
 * number, which is accurate rather than approximately right.
 */
const SITE_DESCRIPTION_BASE =
  "We find international schools you can actually afford, tell you exactly what each one requires, " +
  "write your CV and motivation letter with you, and guide the visa once you have an admission letter.";

export function siteDescription(pricing?: Pricing): string {
  const fee = pricing?.access_fee;
  if (!fee || fee.major_units <= 0) {
    return `${SITE_DESCRIPTION_BASE} One fee, from the first shortlist to landing on campus.`;
  }
  return `${SITE_DESCRIPTION_BASE} One fee of ${fee.formatted}, from the first shortlist to landing on campus.`;
}

/** The no-price form, for the root layout's static metadata. */
export const SITE_DESCRIPTION = siteDescription();

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
