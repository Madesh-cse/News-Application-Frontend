
import Link from "next/link";
import type { ArticlePagination } from "@/services/article.service";

type ArticleSort = "newest" | "oldest" | "popular" | "leastPopular";

interface NewsUrlFilters {
  category?: string;
  q?: string;
  source?: string;
  from?: string;
  to?: string;
  sort?: ArticleSort;
}

interface NewsPaginationProps {
  pagination: ArticlePagination;
  filters?: NewsUrlFilters;
}

export default function NewsPagination({
  pagination,
  filters = {},
}: NewsPaginationProps) {
  const {
    currentPage,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  } = pagination;

  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = new Set<number>();

    pages.add(1);
    pages.add(totalPages);

    for (
      let page = Math.max(1, currentPage - 2);
      page <= Math.min(totalPages, currentPage + 2);
      page++
    ) {
      pages.add(page);
    }

    return Array.from(pages).sort((a, b) => a - b);
  };

  const getPageHref = (page: number) => {
    const params = new URLSearchParams();

    if (filters.category) params.set("category", filters.category);
    if (filters.q) params.set("q", filters.q);
    if (filters.source) params.set("source", filters.source);
    if (filters.from) params.set("from", filters.from);
    if (filters.to) params.set("to", filters.to);

    if (filters.sort && filters.sort !== "newest") {
      params.set("sort", filters.sort);
    }

    if (page > 1) {
      params.set("page", String(page));
    }

    const query = params.toString();

    return query ? `/news?${query}#latest` : "/news#latest";
  };

  const pageNumbers = getPageNumbers();

  return (
    <nav
      aria-label="News pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-2"
    >
      <Link
        href={getPageHref(currentPage - 1)}
        aria-disabled={!hasPreviousPage}
        tabIndex={hasPreviousPage ? 0 : -1}
        className={`border px-4 py-2 text-sm transition ${
          hasPreviousPage
            ? "border-[#14243A] text-[#14243A] hover:bg-[#14243A] hover:text-white"
            : "pointer-events-none border-[#D5D8DE] text-[#A0A6AE]"
        }`}
      >
        Previous
      </Link>

      {pageNumbers.map((page, index) => {
        const previousPage = pageNumbers[index - 1];
        const showEllipsis = previousPage && page - previousPage > 1;

        return (
          <span key={page} className="flex items-center gap-2">
            {showEllipsis && (
              <span className="px-1 text-[#737B87]">...</span>
            )}

            <Link
              href={getPageHref(page)}
              aria-current={currentPage === page ? "page" : undefined}
              className={`flex h-10 min-w-10 items-center justify-center border px-3 text-sm transition ${
                currentPage === page
                  ? "border-[#C62828] bg-[#C62828] font-bold text-white"
                  : "border-[#D5D8DE] bg-white text-[#14243A] hover:border-[#C62828] hover:text-[#C62828]"
              }`}
            >
              {page}
            </Link>
          </span>
        );
      })}

      <Link
        href={getPageHref(currentPage + 1)}
        aria-disabled={!hasNextPage}
        tabIndex={hasNextPage ? 0 : -1}
        className={`border px-4 py-2 text-sm transition ${
          hasNextPage
            ? "border-[#14243A] text-[#14243A] hover:bg-[#14243A] hover:text-white"
            : "pointer-events-none border-[#D5D8DE] text-[#A0A6AE]"
        }`}
      >
        Next
      </Link>
    </nav>
  );
}
