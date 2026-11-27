
import Link from "next/link";
import type { ArticleCategory } from "@/types/article.types";

type ArticleSort = "newest" | "oldest" | "popular" | "leastPopular";

interface NewsNavigationProps {
  categories: ArticleCategory[];
  selectedCategory?: string;
  q?: string;
  source?: string;
  from?: string;
  to?: string;
  sort?: ArticleSort;
}

function buildNewsUrl({
  category,
  q,
  source,
  from,
  to,
  sort,
}: {
  category?: string;
  q?: string;
  source?: string;
  from?: string;
  to?: string;
  sort?: ArticleSort;
}) {
  const params = new URLSearchParams();

  if (category) params.set("category", category);
  if (q) params.set("q", q);
  if (source) params.set("source", source);
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  if (sort && sort !== "newest") params.set("sort", sort);

  const query = params.toString();

  return query ? `/news?${query}#latest` : "/news#latest";
}

export default function NewsNavigation({
  categories,
  selectedCategory,
  q,
  source,
  from,
  to,
  sort,
}: NewsNavigationProps) {
  const linkBase =
    "shrink-0 border-b-2 py-1 text-xs font-semibold uppercase tracking-[0.14em] transition hover:text-[#C62828]";

  return (
    <nav className="sticky top-0 z-30 border-b border-[#14243A] bg-[#F7F5F0]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-7 overflow-x-auto px-4 py-3 sm:justify-center sm:px-6 font-(family-name:--font-label)">
        <Link
          href="/news"
          className={`${linkBase} ${
            !selectedCategory
              ? "border-[#C62828] text-[#C62828]"
              : "border-transparent text-[#596575]"
          }`}
        >
          Home
        </Link>

        {categories.map((category) => (
          <Link
            key={category._id}
            href={buildNewsUrl({
              category: category.slug,
              q,
              source,
              from,
              to,
              sort,
            })}
            className={`${linkBase} ${
              selectedCategory === category.slug
                ? "border-[#C62828] text-[#C62828]"
                : "border-transparent text-[#596575]"
            }`}
          >
            {category.name}
          </Link>
        ))}
      </div>
    </nav>
  );
}
