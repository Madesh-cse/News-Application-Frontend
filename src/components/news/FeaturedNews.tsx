
import Link from "next/link";

import type { Article } from "@/types/article.types";

import ArticleImage from "@/components/news/shared/ArticleImage";
import ArticleMeta, {
  formatArticleDate,
} from "@/components/news/shared/ArticleMeta";
import SectionHeading from "@/components/news/shared/SectionHeading";
import EmptyMessage from "@/components/news/shared/EmptyMessage";

interface FeaturedNewsProps {
  articles: Article[];
}

const SECONDARY_LIMIT = 4;
const EXCERPT_LENGTH = 220;

const fHeadline = "font-[family-name:var(--font-headline)]";
const fLabel = "font-[family-name:var(--font-label)]";
const fBody = "font-[family-name:var(--font-body)]";

const headlineHover =
  "decoration-[#C62828] underline-offset-4 group-hover:underline";

const kickerClass = `${fLabel} font-bold uppercase text-[#C62828]`;

const getCategoryName = (article: Article) =>
  article.category?.name ?? "News";

const getExcerpt = (article: Article) =>
  article.content
    ? `${article.content.slice(0, EXCERPT_LENGTH)}...`
    : article.description;

const articleHref = (article: Article) => `/news/${article.slug}`;

function MainFeaturedArticle({ article }: { article: Article }) {
  return (
    <article className="group">
      <Link href={articleHref(article)}>
        <div className="relative">
          <ArticleImage
            article={article}
            className="aspect-video w-full shadow-[0_25px_60px_rgba(20,36,58,0.16)]"
          />

          <span className="absolute left-0 top-0 h-1 w-24 bg-[#C62828]" />
        </div>

        <div className="py-6">
          <span className={`${kickerClass} text-[10px] tracking-[0.22em]`}>
            Featured Story · {getCategoryName(article)}
          </span>

          <h3
            className={`${fHeadline} ${headlineHover} mt-3 max-w-3xl text-3xl font-black leading-[1.12] tracking-tight text-[#14243A] decoration-2 sm:text-4xl lg:text-5xl`}
          >
            {article.title}
          </h3>

          <p
            className={`${fBody} mt-4 max-w-2xl text-xl italic leading-8 text-[#596575]`}
          >
            {article.description}
          </p>

          <p
            className={`${fBody} mt-4 max-w-2xl text-base leading-8 text-[#3A4452]`}
          >
            {getExcerpt(article)}
          </p>

          <ArticleMeta
            date={article.publishedAt}
            extra={article.source?.name}
            className="mt-5 border-t border-[#E2E1D9] pt-4"
          />
        </div>
      </Link>
    </article>
  );
}

function SecondaryFeaturedArticle({
  article,
  index,
}: {
  article: Article;
  index: number;
}) {
  return (
    <article className="group grid grid-cols-[112px_1fr] gap-4 border-b border-[#E2E1D9] pb-5 last:border-0 sm:grid-cols-[130px_1fr]">
      <Link href={articleHref(article)}>
        <ArticleImage article={article} className="aspect-4/3 w-full" />
      </Link>

      <div>
        <span className={`${kickerClass} text-[9px] tracking-[0.2em]`}>
          <span className={`${fHeadline} mr-2 text-base italic text-[#CFCBC0]`}>
            0{index + 2}
          </span>

          {getCategoryName(article)}
        </span>

        <Link href={articleHref(article)}>
          <h3
            className={`${fHeadline} ${headlineHover} mt-2 text-lg font-bold leading-snug text-[#14243A]`}
          >
            {article.title}
          </h3>
        </Link>

        <p className={`${fBody} mt-2 text-sm italic text-[#9299A3]`}>
          {formatArticleDate(article.publishedAt)}
        </p>
      </div>
    </article>
  );
}

export default function FeaturedNews({ articles }: FeaturedNewsProps) {
  const [mainArticle, ...secondaryArticles] = articles;

  return (
    <section className="mt-12">
      <SectionHeading title="Top Stories" kicker="Editor's selection" />

      {!mainArticle ? (
        <EmptyMessage>
          No published articles are available yet.
        </EmptyMessage>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1.65fr_1fr]">
          <MainFeaturedArticle article={mainArticle} />

          <div className="space-y-5 lg:border-l lg:border-[#DCD9D1] lg:pl-8">
            {secondaryArticles
              .slice(0, SECONDARY_LIMIT)
              .map((article, index) => (
                <SecondaryFeaturedArticle
                  key={article._id}
                  article={article}
                  index={index}
                />
              ))}
          </div>
        </div>
      )}
    </section>
  );
}
