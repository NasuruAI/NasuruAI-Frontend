import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ARTICLES, articlePath } from "@/lib/articles";
import ArticlePage, { generateMetadata, generateStaticParams } from "./[slug]/page";
import ArticlesPage from "./page";

const props = (slug: string) =>
  ({ params: Promise.resolve({ slug }), searchParams: Promise.resolve({}) }) as never;

describe("visa guide pages", () => {
  it("lists every guide, each linked by its own title", () => {
    render(<ArticlesPage />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    for (const article of ARTICLES) {
      const links = screen.getAllByRole("link", { name: article.title });
      expect(links[0]).toHaveAttribute("href", articlePath(article.slug));
    }
  });

  it("pre-renders one page per guide", () => {
    expect(generateStaticParams()).toHaveLength(ARTICLES.length);
  });

  it("renders the procedure, FAQs, official sources and structured data", async () => {
    const article = ARTICLES.find((a) => a.route === "gb-skilled-worker")!;
    const { container } = render(await ArticlePage(props(article.slug)));

    expect(screen.getByRole("heading", { level: 1, name: article.title })).toBeInTheDocument();
    const steps = screen.getByRole("region", { name: "Step-by-step procedure" });
    expect(within(steps).getAllByRole("listitem").length).toBeGreaterThanOrEqual(
      article.steps.length,
    );

    const sources = screen.getByRole("region", { name: "Official sources" });
    for (const source of article.sources) {
      expect(within(sources).getByRole("link", { name: new RegExp(source.name) })).toHaveAttribute(
        "href",
        source.url,
      );
    }

    // Each action links to the official page right where the step mentions it.
    expect(
      within(steps).getByRole("link", { name: "UKVI-approved clinic in Nigeria" }),
    ).toHaveAttribute(
      "href",
      "https://www.gov.uk/government/publications/tuberculosis-test-for-a-uk-visa-clinics-in-nigeria",
    );
    expect(container.textContent).not.toContain("](");

    const scripts = [...container.querySelectorAll('script[type="application/ld+json"]')].map(
      (node) => JSON.parse(node.textContent ?? "{}"),
    );
    expect(scripts.map((s) => s["@type"])).toEqual([
      "Article",
      "HowTo",
      "FAQPage",
      "BreadcrumbList",
    ]);
    // Structured data carries plain text, not link markup.
    expect(JSON.stringify(scripts[1])).not.toContain("](");
  });

  it("sets a canonical URL and article metadata", async () => {
    const article = ARTICLES[0];
    const meta = await generateMetadata(props(article.slug));
    expect(meta.alternates?.canonical).toBe(articlePath(article.slug));
    expect(meta.description).toBe(article.description);
    expect(meta.openGraph).toMatchObject({ type: "article" });
  });
});
