
import type { Article, ArticleCategory } from "@/types/article.types";
import type { ArticlePagination } from "@/services/article.service";

import LatestArticleCard from "@/components/news/LatestArticleCard";
import NewsPagination from "@/components/news/NewsPagination";

type ArticleSort = "newest" | "oldest" | "popular" | "leastPopular";

interface NewsUrlFilters {
  category?: string;
  q?: string;
  source?: string;
  from?: string;
  to?: string;
  sort?: ArticleSort;
}

interface LatestNewsProps {
  articles: Article[];
  pagination: ArticlePagination;
  filters: NewsUrlFilters;
  categoryName?: string;
}

const fHeadline = "font-[family-name:var(--font-headline)]";
const fBody = "font-[family-name:var(--font-body)]";
const fLabel = "font-[family-name:var(--font-label)]";

function EmptyMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="border border-dashed border-[#D5D8DE] bg-white px-6 py-14 text-center">
      <p className={`${fBody} text-lg italic text-[#737B87]`}>
        {children}
      </p>
    </div>
  );
}

export default function LatestNews({
  articles,
  pagination,
  filters,
  categoryName,
}: LatestNewsProps) {
  const hasFilters = Boolean(
    filters.q ||
      filters.category ||
      filters.source ||
      filters.from ||
      filters.to ||
      (filters.sort && filters.sort !== "newest")
  );

  const heading = categoryName
    ? `${categoryName} News`
    : hasFilters
      ? "Search Results"
      : "Latest News";

  const subtitle = filters.q
    ? `Showing results for "${filters.q}"`
    : hasFilters
      ? "Showing articles matching your selected filters"
      : "The latest stories from around the world";

  return (
    <section id="latest" className="mt-14 scroll-mt-16">
      {/* Section Heading */}
      <div className="mb-7 flex items-end justify-between gap-4 border-b-[3px] border-double border-[#14243A] pb-3">
        <div className="flex items-stretch gap-3">
          <span className="w-1 bg-[#C62828]" />

          <div>
            <h2
              className={`${fHeadline} text-2xl font-black tracking-tight text-[#14243A] sm:text-3xl`}
            >
              {heading}
            </h2>

            <p className={`${fBody} mt-1 text-sm italic text-[#737B87]`}>
              {subtitle}
            </p>
          </div>
        </div>

        <span
          className={`${fLabel} shrink-0 border border-[#14243A] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#14243A]`}
        >
          {pagination.totalArticles} Articles
        </span>
      </div>

      {/* Article Results */}
      {articles.length === 0 ? (
        <EmptyMessage>
          No articles found. Try changing your search keyword or filters.
        </EmptyMessage>
      ) : (
        <>
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
            {articles.map((article) => (
              <LatestArticleCard
                key={article._id}
                article={article}
              />
            ))}
          </div>

          <NewsPagination
            pagination={pagination}
            filters={filters}
          />
        </>
      )}
    </section>
  );
}
