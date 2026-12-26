import { ArrowRight, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Flag } from "@/components/ai/Flag";
import { articlePath, type PostSummary, postCountry } from "@/lib/blog";

/** Unsplash goes through the image optimiser; uploads from the blog are used as they are. */
export function optimisable(src: string): boolean {
  return src.startsWith("https://images.unsplash.com/");
}

/**
 * A guide in a grid. The whole card is one link whose text is the article's
 * own title, so crawlers and screen readers get a descriptive anchor, never
 * "read more".
 */
export function ArticleCard({
  post,
  headingLevel = "h3",
  priority = false,
}: {
  post: PostSummary;
  headingLevel?: "h2" | "h3";
  priority?: boolean;
}) {
  const Heading = headingLevel;
  const country = postCountry(post);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-e1 transition duration-m-fast hover:-translate-y-0.5 hover:shadow-e2">
      <div className="relative aspect-[16/9] overflow-hidden bg-sunken">
        {post.hero_image && (
          <Image
            src={post.hero_image}
            alt=""
            fill
            priority={priority}
            unoptimized={!optimisable(post.hero_image)}
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {post.category && (
          <p className="flex items-center gap-2 text-caption font-semibold text-muted">
            {country && <Flag country={country} size={18} />}
            {post.category.name}
          </p>
        )}
        <Heading className="mt-2 text-h4 font-semibold text-balance text-ink">
          <Link href={articlePath(post.slug)} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </Heading>
        <p className="mt-2 flex-1 text-body-s leading-relaxed text-muted">{post.excerpt}</p>
        <p className="mt-4 flex items-center justify-between text-caption text-subtle">
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden className="size-3.5" />
            {post.reading_minutes ?? 1} min read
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
