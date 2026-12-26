/**
 * A photo per guide, so the article grid isn't the same landmark over and
 * over. Each one fits its route (a nurse for Ausbildung, a construction site
 * for skilled trades, Peggy's Cove for the Atlantic program); a guide without
 * one falls back to its country's photo. Unsplash CDN, allow-listed in
 * next.config.ts.
 */

import { COUNTRY_PHOTO } from "@/lib/ai/country-photos";
import type { Article } from "./types";

const BASE = "https://images.unsplash.com/photo-";
const Q = "?auto=format&fit=crop&w=1400&q=70";

const PHOTO_IDS: Record<string, string> = {
  // United Kingdom
  "uk-skilled-worker-visa-from-nigeria": "1520986606214-8b456906c813", // Big Ben and a red bus
  "uk-student-visa-from-nigeria": "1606761568499-6d2451b23c66", // a lecture hall
  "uk-graduate-visa-guide": "1627556704302-624286467c65", // a graduation cap
  // Germany
  "germany-ausbildung-visa-from-nigeria": "1576765608535-5f04d1e3f289", // a nurse with a patient
  "germany-eu-blue-card-from-nigeria": "1573164713988-8665fc963095", // engineers in a data centre
  "germany-opportunity-card-guide": "1554072675-66db59dba46f", // the Brandenburg Gate
  // United States
  "us-f1-student-visa-nigeria": "1517486808906-6ca8b3f04846", // students together
  "us-h1b-visa-guide": "1531482615713-2afd69097998", // developers at a laptop
  // Canada
  "canada-express-entry-from-nigeria": "1517090504586-fde19ea6066f", // the Toronto skyline
  "canada-federal-skilled-worker-program": "1581092160562-40aa08e78837", // an engineer's drawings
  "canada-experience-class-guide": "1556761175-b413da4baf72", // a team at work in an office
  "canada-federal-skilled-trades-program": "1504307651254-35680f356dfd", // a construction site
  "canada-provincial-nominee-program": "1559511260-66a654ae982a", // Vancouver
  "canada-study-permit-from-nigeria": "1574958269340-fa927503f3dd", // a university building
  "canada-pgwp-guide": "1564981797816-1043664bf78d", // a campus library
  "canada-work-permit-lmia": "1450101499163-c8848c66ca85", // signing a contract
  "canada-atlantic-immigration-program": "1565465685025-9b00dc77ad52", // Peggy's Cove, Nova Scotia
  "canada-rural-francophone-pilots": "1500382017468-9049fed747ef", // farmland at sunset
  "canada-spousal-sponsorship": "1522673607200-164d1b6ce486", // a wedding setting
  "quebec-skilled-worker-program-pstq": "1519178614-68673b201f36", // Montreal at dusk
  "canada-start-up-visa-and-caregiver-pilots": "1522071820081-009f0129c71c", // a start-up team
};

export const ARTICLE_PHOTO: Record<string, string> = Object.fromEntries(
  Object.entries(PHOTO_IDS).map(([slug, id]) => [slug, `${BASE}${id}${Q}`]),
);

/** The guide's own photo, or its country's when it has none. */
export function articlePhoto(article: Pick<Article, "slug" | "country">): string {
  return ARTICLE_PHOTO[article.slug] ?? COUNTRY_PHOTO[article.country];
}
