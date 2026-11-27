
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import type { ArticleCategory } from "@/types/article.types";

type ArticleSort = "newest" | "oldest" | "popular" | "leastPopular";

interface NewsFilterSource {
  _id: string;
  name: string;
}

interface NewsFiltersProps {
  categories: ArticleCategory[];
  selectedCategory?: string;
  q?: string;
  sources?: NewsFilterSource[];
  source?: string;
  from?: string;
  to?: string;
  sort?: ArticleSort;
}

const fLabel = "font-[family-name:var(--font-label)]";
const fBody = "font-[family-name:var(--font-body)]";

const kickerClass = `${fLabel} font-bold uppercase text-[#C62828]`;

export default function NewsFilters({
  categories,
  selectedCategory,
  q,
  sources = [],
  source,
  from,
  to,
  sort = "newest",
}: NewsFiltersProps) {
  const hasActiveFilters = Boolean(
    q ||
      selectedCategory ||
      source ||
      from ||
      to ||
      sort !== "newest"
  );

  return (
    <section className="border border-[#E2E1D9] bg-white p-5 shadow-[0_18px_50px_rgba(20,36,58,0.05)] sm:p-6">
      <p className={`${kickerClass} mb-4 text-[10px] tracking-[0.22em]`}>
        Find a story
      </p>

      <form action="/news" method="GET" className="space-y-4">
        {/* Keyword Search */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9299A3]"
          />

          <input
            type="search"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search articles by title, keyword, tag or author..."
            className={`${fBody} w-full border border-[#D5D8DE] bg-[#FBFAF7] py-3 pl-10 pr-4 text-base text-[#14243A] outline-none transition placeholder:text-[#9299A3] focus:border-[#14243A] focus:bg-white`}
          />
        </div>

        {/* Category and Source */}
        <div className="grid gap-3 sm:grid-cols-2">
          <select
            name="category"
            defaultValue={selectedCategory ?? ""}
            aria-label="Filter by category"
            className={`${fLabel} w-full border border-[#D5D8DE] bg-[#FBFAF7] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#596575] outline-none focus:border-[#14243A]`}
          >
            <option value="">All Categories</option>

            {categories.map((category) => (
              <option key={category._id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            name="source"
            defaultValue={source ?? ""}
            aria-label="Filter by news source"
            className={`${fLabel} w-full border border-[#D5D8DE] bg-[#FBFAF7] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#596575] outline-none focus:border-[#14243A]`}
          >
            <option value="">All Sources</option>

            {sources.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="news-from"
              className={`${fLabel} mb-2 block text-[10px] font-semibold uppercase tracking-wider text-[#737B87]`}
            >
              Published From
            </label>

            <input
              id="news-from"
              type="date"
              name="from"
              defaultValue={from ?? ""}
              max={to || undefined}
              className={`${fLabel} w-full border border-[#D5D8DE] bg-[#FBFAF7] px-4 py-3 text-xs text-[#596575] outline-none focus:border-[#14243A]`}
            />
          </div>

          <div>
            <label
              htmlFor="news-to"
              className={`${fLabel} mb-2 block text-[10px] font-semibold uppercase tracking-wider text-[#737B87]`}
            >
              Published To
            </label>

            <input
              id="news-to"
              type="date"
              name="to"
              defaultValue={to ?? ""}
              min={from || undefined}
              className={`${fLabel} w-full border border-[#D5D8DE] bg-[#FBFAF7] px-4 py-3 text-xs text-[#596575] outline-none focus:border-[#14243A]`}
            />
          </div>
        </div>

        {/* Sorting */}
        <div>
          <label
            htmlFor="news-sort"
            className={`${fLabel} mb-2 block text-[10px] font-semibold uppercase tracking-wider text-[#737B87]`}
          >
            Sort Articles
          </label>

          <select
            id="news-sort"
            name="sort"
            defaultValue={sort}
            className={`${fLabel} w-full border border-[#D5D8DE] bg-[#FBFAF7] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#596575] outline-none focus:border-[#14243A]`}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="popular">Most Popular</option>
            <option value="leastPopular">Least Popular</option>
          </select>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            className={`${fLabel} flex items-center justify-center gap-2 bg-[#14243A] px-6 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#C62828]`}
          >
            Search &amp; Filter
            <ArrowRight size={15} />
          </button>

          {hasActiveFilters && (
            <Link
              href="/news"
              className={`${fLabel} flex items-center justify-center border border-[#D5D8DE] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#596575] transition hover:border-[#C62828] hover:text-[#C62828]`}
            >
              Clear Filters
            </Link>
          )}
        </div>
      </form>
    </section>
  );
}
