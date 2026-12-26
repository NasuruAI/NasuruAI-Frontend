import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Post, PostSummary } from "@/lib/blog";
import ArticlePage, { generateMetadata, generateStaticParams } from "./[slug]/page";
import ArticlesPage from "./page";

const props = (slug: string) =>
  ({ params: Promise.resolve({ slug }), searchParams: Promise.resolve({}) }) as never;

const CATEGORY = (slug: string, name: string) => ({
  id: slug,
  slug,
  name,
  description: "",
  display_order: 10,
  post_count: 1,
});
const TAG = (slug: string) => ({ id: slug, slug, name: slug, post_count: 1 });
const AUTHOR = {
  name: "Nasuru",
  job_title: "",
  slug: "",
  avatar: null,
  avatar_alt: "",
  has_page: false,
};

function summary(
  slug: string,
  title: string,
  category: [string, string],
  featured = false,
): PostSummary {
  return {
    id: slug,
    slug,
    title,
    excerpt: `About ${title}.`,
    published_at: "2026-05-01T00:00:00Z",
    reading_minutes: 9,
    category: CATEGORY(...category),
    tags: featured ? [TAG("route-guide"), TAG("featured")] : [TAG("route-guide")],
    author: AUTHOR,
    hero_image: `https://images.unsplash.com/photo-${slug}?w=1400`,
    hero_alt: "A photo",
    comment_count: 0,
  };
}

const UK = summary(
  "uk-skilled-worker-visa-from-nigeria",
  "UK Skilled Worker visa from Nigeria",
  ["united-kingdom", "United Kingdom"],
  true,
);
const DE = summary("germany-eu-blue-card-from-nigeria", "EU Blue Card Germany", [
  "germany",
  "Germany",
]);
const CA = summary("canada-express-entry-from-nigeria", "Canada Express Entry", [
  "canada",
  "Canada",
]);
const LIST = [UK, DE, CA];

const DETAIL: Post = {
  ...UK,
  body_html:
    '<h2 id="at-a-glance">At a glance</h2><ul><li><strong>Visa fee:</strong> £769</li></ul>' +
    '<h2 id="step-by-step-procedure">Step-by-step procedure</h2><h3 id="1-check">1. Check your job</h3>' +
    '<h2 id="official-sources">Official sources</h2><ul><li><a href="https://www.gov.uk/skilled-worker-visa">Skilled Worker visa</a> (GOV.UK)</li></ul>',
  toc: [
    { level: 2, text: "At a glance", anchor: "at-a-glance" },
    { level: 2, text: "Step-by-step procedure", anchor: "step-by-step-procedure" },
    { level: 3, text: "1. Check your job", anchor: "1-check" },
    { level: 2, text: "Official sources", anchor: "official-sources" },
  ],
  updated_at: "2026-06-01T00:00:00Z",
  seo_title: "UK Skilled Worker visa from Nigeria",
  seo_description: "Everything the Skilled Worker visa takes.",
  canonical_url: "",
  noindex: false,
  related: [DE as never],
  hero_caption: "",
  hero_credit: "",
  faqs: [
    {
      id: "f1",
      question: "Do I need a job offer?",
      answer: "Yes, from a [licensed sponsor](https://www.gov.uk/skilled-worker-visa).",
      display_order: 1,
    },
  ],
  comments_open: false,
  comments: [],
  author_bio: null,
};

function respond(body: unknown, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }));
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      if (url.includes("/api/blog/posts/?tag=featured")) return respond({ results: [UK] });
      if (url.includes("/api/blog/posts/?tag=route-guide")) return respond({ results: LIST });
      if (url.includes(`/api/blog/posts/${UK.slug}/`)) return respond(DETAIL);
      return respond({ detail: "Not found." }, 404);
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

describe("visa guide pages, from the blog", () => {
  it("lists every guide by country, each linked by its own title", async () => {
    render(await ArticlesPage());
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    for (const post of LIST) {
      const links = screen.getAllByRole("link", { name: post.title });
      expect(links[0]).toHaveAttribute("href", `/ai/articles/${post.slug}`);
    }
    const featured = screen.getByRole("region", { name: "Featured guides" });
    expect(within(featured).getByRole("link", { name: UK.title })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Germany" })).toBeInTheDocument();
  });

  it("pre-renders one page per guide", async () => {
    expect(await generateStaticParams()).toHaveLength(LIST.length);
  });

  it("renders the guide body, FAQs, related guides and structured data", async () => {
    const { container } = render(await ArticlePage(props(UK.slug)));
    expect(screen.getByRole("heading", { level: 1, name: UK.title })).toBeInTheDocument();
    expect(screen.getByText("United Kingdom route guide")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Skilled Worker visa" })).toHaveAttribute(
      "href",
      "https://www.gov.uk/skilled-worker-visa",
    );
    const contents = screen.getByRole("navigation", { name: "In this guide" });
    expect(within(contents).getByRole("link", { name: "Official sources" })).toHaveAttribute(
      "href",
      "#official-sources",
    );
    const faq = screen.getByRole("region", { name: "Frequently asked questions" });
    expect(within(faq).getByRole("link", { name: "licensed sponsor" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: DE.title })).toBeInTheDocument();

    const scripts = [...container.querySelectorAll('script[type="application/ld+json"]')].map(
      (node) => JSON.parse(node.textContent ?? "{}"),
    );
    expect(scripts.map((s) => s["@type"])).toEqual(["Article", "FAQPage", "BreadcrumbList"]);
    expect(JSON.stringify(scripts[1])).not.toContain("](");
  });

  it("sets a canonical URL and article metadata", async () => {
    const meta = await generateMetadata(props(UK.slug));
    expect(meta.alternates?.canonical).toBe(`/ai/articles/${UK.slug}`);
    expect(meta.description).toBe(DETAIL.seo_description);
    expect(meta.openGraph).toMatchObject({ type: "article" });
  });

  it("404s a guide the blog doesn't have", async () => {
    await expect(ArticlePage(props("no-such-guide"))).rejects.toThrow();
  });

  it("shows a note instead of crashing when the blog can't be reached", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.reject(new Error("offline"))),
    );
    render(await ArticlesPage());
    expect(screen.getByText(/being updated/)).toBeInTheDocument();
  });
});
