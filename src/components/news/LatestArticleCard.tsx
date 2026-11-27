
import Link from "next/link";

import BookmarkButton from "@/components/bookmarks/BookmarkButton";
import ArticleImage from "@/components/news/shared/ArticleImage";
import ArticleMeta from "@/components/news/shared/ArticleMeta";
import type { Article } from "@/types/article.types";

interface LatestArticleCardProps {
  article: Article;
}

const fLabel = "font-[family-name:var(--font-label)]";

export default function LatestArticleCard({
  article,
}: LatestArticleCardProps) {
  const articleUrl = `/news/${article.slug}`;

  return (
    <article className="group overflow-hidden border border-transparent border-b-[#E2E1D9] pb-6 transition duration-300 hover:-translate-y-1">
      <div className="relative">
        <Link href={articleUrl}>
          <ArticleImage
            article={article}
            showBadge
            className="aspect-video w-full"
          />
        </Link>

        <div className="absolute right-3 top-3 z-10">
          <BookmarkButton articleId={article._id} />
        </div>
      </div>

      <Link href={articleUrl}>
        <div className="pt-4">
          <h3 className="text-lg font-semibold text-[#14243A] transition-colors group-hover:text-[#C62828]">
            {article.title}
          </h3>

          <p className="mt-2 text-sm text-gray-600">
            {article.description}
          </p>

          <ArticleMeta
            date={article.publishedAt}
            className="mt-3"
          />
        </div>
      </Link>
    </article>
  );
}
