import Link from "next/link";
import { Clock3 } from "lucide-react";

import HeaderAuthActions from "@/components/news/HeaderAuthActions";
import NewsNavigation from "@/components/news/NewsNavigation";
import type { ArticleCategory } from "@/types/article.types";
import WeatherStatus from "@/components/news/WeatherStatus";

type ArticleSort = "newest" | "oldest" | "popular" | "leastPopular";

interface TodayInfo {
  full: string;
  weekday: string;
  day: string;
  monthYear: string;
  time: string;
}

interface NewsHeaderProps {
  categories: ArticleCategory[];
  selectedCategory?: string;
  q?: string;
  source?: string;
  from?: string;
  to?: string;
  sort?: ArticleSort;
  today: TodayInfo;
}

const fHeadline = "font-[family-name:var(--font-headline)]";
const fLabel = "font-[family-name:var(--font-label)]";
const fBody = "font-[family-name:var(--font-body)]";

function DoubleRule() {
  return (
    <div className="space-y-0.75">
      <div className="h-0.5 bg-[#14243A]" />
      <div className="h-px bg-[#14243A]" />
    </div>
  );
}

export default function NewsHeader({
  categories,
  selectedCategory,
  q,
  source,
  from,
  to,
  sort,
  today,
}: NewsHeaderProps) {
  return (
    <header className="bg-[#F7F5F0]">
      {/* Edition Date, Weather, Reading History and Authentication */}
      <div className="border-b border-[#E2E1D9]">
        <div
          className={`${fLabel} mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#737B87] sm:px-6`}
        >
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#C62828]" />
              <span className="truncate">{today.full}</span>
              <span className="hidden text-[#CFCBC0] sm:inline">|</span>
              <span className="hidden text-[#14243A] sm:inline">
                {today.time} IST
              </span>
            </span>

            <span className="h-4 w-px shrink-0 bg-[#E2E1D9]" />

            <WeatherStatus />
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            <Link
              href="/reading-history"
              className="flex items-center gap-1.5 text-[#14243A] transition-colors hover:text-[#C62828]"
            >
              <Clock3 size={14} strokeWidth={2} />
              <span className="hidden sm:inline">Reading History</span>
            </Link>

            <HeaderAuthActions />
          </div>
        </div>
      </div>

      {/* Newspaper Masthead */}
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-8 text-center sm:px-6 sm:pt-11">
        <div
          className={`${fLabel} mb-4 flex items-center justify-center gap-4 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#9299A3]`}
        >
          <span className="hidden h-px w-20 bg-[#CFCBC0] sm:block" />
          Vol. I &nbsp;·&nbsp; Est. 2026
          <span className="hidden h-px w-20 bg-[#CFCBC0] sm:block" />
        </div>

        <Link href="/news">
          <h1
            className={`${fHeadline} text-4xl font-black tracking-tight text-[#14243A] sm:text-6xl lg:text-8xl`}
          >
            THE DAILY
            <span className="text-[#C62828]"> CHRONICLE</span>
          </h1>
        </Link>

        <p className={`${fBody} mt-4 text-sm italic text-[#737B87] sm:text-lg`}>
          Independent Journalism &middot; Informed Perspectives
        </p>
      </div>

      {/* Masthead Divider */}
      <div className="mx-auto max-w-7xl px-4 pb-3 sm:px-6">
        <DoubleRule />
      </div>

      {/* Category Navigation */}
      <NewsNavigation
        categories={categories}
        selectedCategory={selectedCategory}
        q={q}
        source={source}
        from={from}
        to={to}
        sort={sort}
      />
    </header>
  );
}
