import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, ArrowUpRight, Clock3 } from "lucide-react";
import { Playfair_Display, Source_Serif_4, Libre_Franklin } from "next/font/google";
import { getFeaturedArticles, getLatestArticles, getTrendingArticles, getArticlesByFilters } from "@/services/article.service";
import { getCategories } from "@/services/category.service";
import type { ArticlePagination } from "@/services/article.service";
import type { Article, ArticleCategory } from "@/types/article.types";
import TrendingNews from "@/components/news/TrendingNews";
import NewsFilters from "@/components/news/NewsFilters";
import LatestNews from "@/components/news/LatestNews";
import BreakingNews from "@/components/news/BreakingNews";
import FeaturedNews from "@/components/news/FeaturedNews";
import NewsHeader from "@/components/news/NewsHeader";
import NewsFooter from "@/components/news/NewsFooter";
import CategorySection from "@/components/news/CategorySection";
import ArticleImage from "@/components/news/shared/ArticleImage";
import ArticleMeta, { formatArticleDate } from "@/components/news/shared/ArticleMeta";
import SectionHeading from "@/components/news/shared/SectionHeading";
import SidebarHeading from "@/components/news/shared/SidebarHeading";
import AdSlot from "@/components/news/shared/AdSlot";

export const instant = false;

const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "700", "900"], style: ["normal", "italic"], variable: "--font-headline", display: "swap" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-body", display: "swap" });
const libreFranklin = Libre_Franklin({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-label", display: "swap" });

const fHeadline = "font-[family-name:var(--font-headline)]";
const fLabel = "font-[family-name:var(--font-label)]";
const fBody = "font-[family-name:var(--font-body)]";

const headlineHover = "decoration-[#C62828] underline-offset-4 group-hover:underline";
const cardClass = "border border-[#E2E1D9] bg-white p-6 shadow-[0_18px_50px_rgba(20,36,58,0.05)]";
const eyebrowClass = `${fLabel} text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5A09A]`;

const ARTICLES_PER_PAGE = 8;
const SPOTLIGHT_COUNT = 3;
const SPOTLIGHT_LIMIT = 4;
const JUST_IN_LIMIT = 5;
const TIME_ZONE = "Asia/Kolkata";

const ALLOWED_SORTS = ["newest", "oldest", "popular", "leastPopular"] as const;

type ArticleSort = (typeof ALLOWED_SORTS)[number];

interface UrlParams {
  q?: string;
  source?: string;
  from?: string;
  to?: string;
  sort?: ArticleSort;
}

interface FilterProps extends UrlParams {
  categories: ArticleCategory[];
  selectedCategory?: string;
}

interface TodayInfo {
  full: string;
  weekday: string;
  day: string;
  monthYear: string;
  time: string;
}

interface Spotlight {
  category: ArticleCategory;
  articles: Article[];
}

interface NewsHomePageProps {
  searchParams: Promise<{
    page?: string;
    category?: string;
    q?: string;
    source?: string;
    from?: string;
    to?: string;
    sort?: string;
  }>;
}

const getTodayInfo = (): TodayInfo => {
  const now = new Date();
  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: TIME_ZONE, ...options }).format(now);
  return {
    full: format({ weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    weekday: format({ weekday: "long" }),
    day: format({ day: "numeric" }),
    monthYear: format({ month: "long", year: "numeric" }),
    time: format({ hour: "2-digit", minute: "2-digit", hour12: true }).toUpperCase(),
  };
};

const getCategoryName = (article: Article) => article.category?.name ?? "News";
const articleHref = (article: Article) => `/news/${article.slug}`;
const settledOrEmpty = <T,>(result: PromiseSettledResult<T[]>): T[] => (result.status === "fulfilled" ? result.value : []);
const parsePage = (value?: string) => (Number.isInteger(Number(value ?? "1")) && Number(value ?? "1") > 0 ? Number(value ?? "1") : 1);
const parseSort = (value?: string): ArticleSort => (ALLOWED_SORTS.includes(value as ArticleSort) ? (value as ArticleSort) : "newest");
const clean = (value?: string) => value?.trim() || undefined;

function buildNewsUrl({ page, category, q, source, from, to, sort }: UrlParams & { page?: number; category?: string }) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  if (source) params.set("source", source);
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  if (sort && sort !== "newest") params.set("sort", sort);
  if (page && page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/news?${query}#latest` : "/news#latest";
}

function CategorySpotlight({ category, articles }: Spotlight) {
  const [lead, ...rest] = articles;
  if (!lead) return null;

  return (
    <section className="mt-16">
      <SectionHeading
        title={category.name}
        subtitle={`The latest from ${category.name}`}
        action={
          <Link href={buildNewsUrl({ category: category.slug })} className={`${fLabel} flex shrink-0 items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#C62828] transition hover:gap-3`}>
            More
            <ArrowRight size={15} />
          </Link>
        }
      />
      <div className="grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <article className="group">
          <Link href={articleHref(lead)}>
            <ArticleImage article={lead} className="aspect-video w-full" />
            <h3 className={`${fHeadline} ${headlineHover} mt-4 text-2xl font-black leading-tight text-[#14243A]`}>{lead.title}</h3>
            <p className={`${fBody} mt-2 line-clamp-2 text-base italic leading-7 text-[#596575]`}>{lead.description}</p>
            <ArticleMeta date={lead.publishedAt} className="mt-3" />
          </Link>
        </article>
        <ul className="space-y-5 md:border-l md:border-[#DCD9D1] md:pl-8">
          {rest.map((article) => (
            <li key={article._id} className="group border-b border-[#E2E1D9] pb-5 last:border-0 last:pb-0">
              <Link href={articleHref(article)}>
                <h3 className={`${fHeadline} ${headlineHover} text-lg font-bold leading-snug text-[#14243A]`}>{article.title}</h3>
                <p className={`${fBody} mt-1 text-sm italic text-[#9299A3]`}>{formatArticleDate(article.publishedAt)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function TodayCard({ today }: { today: TodayInfo }) {
  return (
    <div className="relative overflow-hidden bg-[#14243A] p-6 text-white shadow-[0_18px_50px_rgba(20,36,58,0.18)]">
      <span className="absolute left-0 top-0 h-1 w-20 bg-[#C62828]" />
      <p className={eyebrowClass}>Today&apos;s edition</p>
      <div className="mt-4 flex items-end gap-4">
        <span className={`${fHeadline} text-7xl font-black leading-none`}>{today.day}</span>
        <div className="pb-1">
          <p className={`${fHeadline} text-xl font-bold italic text-[#D9A39D]`}>{today.weekday}</p>
          <p className={`${fLabel} mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70`}>{today.monthYear}</p>
        </div>
      </div>
      <div className="mt-5 border-t border-white/15 pt-4">
        <p className={`${fLabel} flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/80`}>
          <Clock3 size={14} className="text-[#E5A09A]" />
          {today.time} IST
        </p>
      </div>
    </div>
  );
}

function JustIn({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;

  return (
    <div className={cardClass}>
      <SidebarHeading title="Just In" />
      <ul className="space-y-5">
        {articles.map((article) => (
          <li key={article._id} className="group flex gap-3 border-b border-[#EEEBE3] pb-5 last:border-0 last:pb-0">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C62828]" />
            <div className="min-w-0">
              <p className={`${fLabel} text-[9px] font-bold uppercase tracking-[0.2em] text-[#C62828]`}>{getCategoryName(article)}</p>
              <Link href={articleHref(article)}>
                <h3 className={`${fHeadline} ${headlineHover} mt-1 text-base font-bold leading-snug text-[#14243A]`}>{article.title}</h3>
              </Link>
              <p className={`${fBody} mt-1 text-xs italic text-[#9299A3]`}>{formatArticleDate(article.publishedAt)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function JoinCard() {
  return (
    <div className="relative overflow-hidden bg-[#14243A] p-6 text-white">
      <span className="absolute left-0 top-0 h-1 w-20 bg-[#C62828]" />
      <p className={eyebrowClass}>Reader membership</p>
      <h2 className={`${fHeadline} mt-3 text-2xl font-black leading-tight`}>
        Journalism that <span className="font-normal italic text-[#D9A39D]">goes deeper.</span>
      </h2>
      <p className={`${fBody} mt-3 text-base leading-7 text-white/70`}>Create a free account to follow the stories that matter to you.</p>
      <Link href="/register" className={`${fLabel} mt-5 inline-flex w-full items-center justify-center gap-2 bg-[#C62828] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#A91F1F]`}>
        Create free account
        <ArrowUpRight size={14} />
      </Link>
    </div>
  );
}

function TopicsCard({ categories, selectedCategory, ...filters }: FilterProps) {
  if (categories.length === 0) return null;

  return (
    <div className={cardClass}>
      <SidebarHeading title="Browse Topics" />
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <Link
            key={category._id}
            href={buildNewsUrl({ category: category.slug, ...filters })}
            className={`${fBody} border px-3 py-1.5 text-sm italic transition ${
              selectedCategory === category.slug
                ? "border-[#C62828] bg-[#FCEEEE] text-[#C62828]"
                : "border-[#D5D8DE] bg-white text-[#596575] hover:border-[#C62828] hover:bg-[#FCEEEE] hover:text-[#C62828]"
            }`}
          >
            {category.name}
          </Link>
        ))}
      </div>
    </div>
  );
}

function HomeSidebar({ today, justIn, ...filterProps }: FilterProps & { today: TodayInfo; justIn: Article[] }) {
  return (
    <aside className="space-y-8 lg:sticky lg:top-20">
      <TodayCard today={today} />
      <AdSlot size="rectangle" />
      <JustIn articles={justIn} />
      <JoinCard />
      <TopicsCard {...filterProps} />
    </aside>
  );
}

export default async function NewsHomePage({ searchParams }: NewsHomePageProps) {
  const params = await searchParams;

  const currentPage = parsePage(params.page);
  const selectedCategorySlug = params.category?.trim().toLowerCase();
  const searchQuery = clean(params.q);
  const activeSource = clean(params.source);
  const from = clean(params.from);
  const to = clean(params.to);
  const sort = parseSort(params.sort);

  const [categoryResult] = await Promise.allSettled([getCategories()]);

  if (categoryResult.status === "rejected") console.error("[Category Fetch Error]:", categoryResult.reason);

  const categories = settledOrEmpty(categoryResult);
  const sources: { _id: string; name: string }[] = [];
  const selectedCategory = categories.find((category) => category.slug === selectedCategorySlug);

  const isFiltering = Boolean(selectedCategorySlug || searchQuery || activeSource || from || to || sort !== "newest");

  const filterProps: FilterProps = { categories, selectedCategory: selectedCategorySlug, q: searchQuery, source: activeSource, from, to, sort };

  const spotlightCategories = isFiltering ? [] : categories.slice(0, SPOTLIGHT_COUNT);

  const spotlightPromise = Promise.allSettled(
    spotlightCategories.map((category) => getArticlesByFilters({ page: 1, limit: SPOTLIGHT_LIMIT, sort: "newest", category: category._id })),
  );

  const [featuredResult, latestResult, trendingResult, paginatedResult] = await Promise.allSettled([
    getFeaturedArticles(),
    getLatestArticles(),
    getTrendingArticles(),
    getArticlesByFilters({
      page: currentPage,
      limit: ARTICLES_PER_PAGE,
      sort,
      ...(selectedCategory ? { category: selectedCategory._id } : {}),
      ...(activeSource ? { source: activeSource } : {}),
      ...(searchQuery ? { q: searchQuery } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    }),
  ]);

  const spotlightResults = await spotlightPromise;

  const spotlights: Spotlight[] = spotlightCategories.map((category, index) => {
    const result = spotlightResults[index];
    return { category, articles: result.status === "fulfilled" ? result.value.articles : [] };
  });

  const featuredArticles = settledOrEmpty(featuredResult);
  const latestArticles = settledOrEmpty(latestResult);
  const trendingArticles = settledOrEmpty(trendingResult);
  const displayFeaturedArticles = featuredArticles.length > 0 ? featuredArticles : latestArticles;

  if (paginatedResult.status === "rejected") console.error("[Latest News Pagination Error]:", paginatedResult.reason);

  const paginatedData = paginatedResult.status === "fulfilled" ? paginatedResult.value : null;
  const paginatedArticles = paginatedData?.articles ?? [];
  const pagination: ArticlePagination = paginatedData?.pagination ?? {
    totalArticles: 0,
    currentPage,
    limit: ARTICLES_PER_PAGE,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  };

  await connection();
  const today = getTodayInfo();

  return (
    <main className={`${playfair.variable} ${sourceSerif.variable} ${libreFranklin.variable} ${fBody} min-h-screen bg-[#F7F5F0]`}>
      <NewsHeader {...filterProps} today={today} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {!isFiltering && (
          <>
            <BreakingNews article={latestArticles[0]} />
            <FeaturedNews articles={displayFeaturedArticles} />
          </>
        )}

        <div className="mt-14 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[160px_minmax(0,1fr)_300px]">
          <div className="sticky top-20 hidden xl:block">
            <AdSlot size="skyscraper" />
          </div>

          <div className="min-w-0">
            <NewsFilters {...filterProps} sources={sources} />
            <LatestNews
              articles={paginatedArticles}
              pagination={pagination}
              filters={{ category: selectedCategorySlug, q: searchQuery, source: activeSource, from, to, sort }}
              categoryName={selectedCategory?.name}
            />
            <AdSlot size="banner" className="mt-14" />
            {spotlights.map((spotlight) => (
              <CategorySpotlight key={spotlight.category._id} {...spotlight} />
            ))}
          </div>

          <HomeSidebar today={today} justIn={latestArticles.slice(0, JUST_IN_LIMIT)} {...filterProps} />
        </div>

        <TrendingNews articles={trendingArticles} />
        <CategorySection {...filterProps} />
      </div>

      <NewsFooter categories={categories} today={today} />
    </main>
  );
}