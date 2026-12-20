import { ArrowRight, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Flag } from "@/components/ai/Flag";
import { COUNTRY_PHOTO } from "@/lib/ai/country-photos";
import { type Article, articlePath, readingMinutes } from "@/lib/articles";

/**
 * A guide in a grid. The whole card is one link whose text is the article's
 * own title, so crawlers and screen readers get a descriptive anchor, never
 * "read more".
 */
export function ArticleCard({
  article,
  headingLevel = "h3",
  priority = false,
}: {
  article: Article;
  headingLevel?: "h2" | "h3";
  priority?: boolean;
}) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-e1 transition duration-m-fast hover:-translate-y-0.5 hover:shadow-e2">
      <div className="relative aspect-[16/9] overflow-hidden bg-sunken">
        <Image
          src={COUNTRY_PHOTO[article.country]}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-2 text-caption font-semibold text-muted">
          <Flag country={article.country} size={18} />
          {article.countryName}
        </p>
        <Heading className="mt-2 text-h4 font-semibold text-balance text-ink">
          <Link href={articlePath(article.slug)} className="after:absolute after:inset-0">
            {article.title}
          </Link>
        </Heading>
        <p className="mt-2 flex-1 text-body-s leading-relaxed text-muted">{article.excerpt}</p>
        <p className="mt-4 flex items-center justify-between text-caption text-subtle">
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden className="size-3.5" />
            {readingMinutes(article)} min read
          </span>
          <ArrowRight
            aria-hidden
            className="size-4 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
          />
        </p>
      </div>
    </article>
  );
}
