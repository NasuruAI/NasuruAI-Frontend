import { describe, expect, it } from "vitest";
import { ARTICLES, featuredArticles, getArticle, readingMinutes, relatedArticles } from "./index";

/**
 * Official sources only: government sites and the portals governments run.
 * A guide that cites anything else fails here, before it can ship.
 */
const OFFICIAL_HOSTS = [
  "www.gov.uk",
  "www.gesetze-im-internet.de",
  "www.make-it-in-germany.com",
  "anabin.kmk.org",
  "www.anerkennung-in-deutschland.de",
  "digital.diplo.de",
  "www.federalregister.gov",
  "travel.state.gov",
  "studyinthestates.dhs.gov",
  "www.fmjfee.com",
  "ng.usembassy.gov",
  "www.uscis.gov",
];

const ROUTES = [
  "gb-skilled-worker",
  "gb-student",
  "gb-graduate",
  "de-blue-card",
  "de-opportunity-card",
  "de-ausbildung",
  "us-f1",
  "us-h1b",
];

describe("route guides", () => {
  it("covers every supported route exactly once", () => {
    expect(ARTICLES.map((a) => a.route).sort()).toEqual([...ROUTES].sort());
  });

  it("has unique, URL-safe slugs", () => {
    const slugs = ARTICLES.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it.each(ARTICLES.map((a) => [a.slug, a] as const))(
    "%s cites only official government sources over https",
    (_, article) => {
      expect(article.sources.length).toBeGreaterThanOrEqual(3);
      for (const source of article.sources) {
        const url = new URL(source.url);
        expect(url.protocol).toBe("https:");
        expect(OFFICIAL_HOSTS).toContain(url.host);
      }
    },
  );

  it.each(ARTICLES.map((a) => [a.slug, a] as const))(
    "%s has search-friendly metadata and a full procedure",
    (_, article) => {
      expect(article.title.length).toBeLessThanOrEqual(60);
      expect(article.description.length).toBeGreaterThanOrEqual(110);
      expect(article.description.length).toBeLessThanOrEqual(160);
      expect(article.steps.length).toBeGreaterThanOrEqual(4);
      expect(article.faqs.length).toBeGreaterThanOrEqual(3);
      expect(readingMinutes(article)).toBeGreaterThan(0);
    },
  );

  it("links related guides that exist, never itself", () => {
    for (const article of ARTICLES) {
      expect(relatedArticles(article)).toHaveLength(article.related.length);
      expect(article.related).not.toContain(article.slug);
    }
  });

  it("features a few guides for the home page", () => {
    expect(featuredArticles().length).toBeGreaterThanOrEqual(3);
    expect(getArticle("nope")).toBeUndefined();
  });
});
