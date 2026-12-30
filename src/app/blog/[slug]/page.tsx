import { ProgressiveImage } from "@/components/progressive-image";
import articles from "@/data/articles.json";
import { ArticleContent, type ArticleNode } from "@/components/article-content";
import { notFound } from "next/navigation";
import { portfolio } from "@/data/portfolio";
import { profile } from "@/data/profile";
import { createPageMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return portfolio.articles.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = portfolio.articles.find((article) => article.slug === slug);
  if (!article) notFound();
  return createPageMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/blog/${article.slug}`,
    image: article.shareImage,
    imageAlt: `${article.title} — an article by ${profile.name}`,
    article: true,
  });
}
export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = portfolio.articles.find((article) => article.slug === slug);
  if (!article) notFound();
  const content = (articles as Record<string, ArticleNode[]>)[slug];
  if (!content) notFound();
  return (
    <article className="px-4">
      <ProgressiveImage
        src={article.image}
        alt={
          "imageAlt" in article
            ? article.imageAlt
            : `Concept illustration for ${article.title}`
        }
        width={1280}
        height={900}
        loading="eager"
        fetchPriority="high"
        sizes="(max-width: 735px) calc(100vw - 64px), 672px"
        frameClassName="mx-auto mb-20 aspect-[2246/1308] max-h-96 w-full max-w-2xl overflow-hidden rounded-2xl shadow-xl"
        className="h-full w-full object-cover"
      />
      <div className="prose prose-sm mx-auto dark:prose-invert">
        <ArticleContent nodes={content} />
      </div>
    </article>
  );
}
