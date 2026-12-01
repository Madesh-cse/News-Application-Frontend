"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Bookmark, ChevronLeft, ChevronRight, History, MapPin, Newspaper, RefreshCw, type LucideIcon } from "lucide-react";
import { Playfair_Display, Source_Serif_4, Libre_Franklin, Noto_Sans_Tamil } from "next/font/google";
import { getTamilNaduNews, type RegionalNewsFilters } from "@/services/article.service";
import type { Article } from "@/types/article.types";
import LatestArticleCard from "@/components/news/LatestArticleCard";

const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "700", "900"], style: ["normal", "italic"], variable: "--font-headline", display: "swap" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-body", display: "swap" });
const libreFranklin = Libre_Franklin({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-label", display: "swap" });
const notoTamil = Noto_Sans_Tamil({ subsets: ["tamil"], weight: ["400", "600", "700"], variable: "--font-tamil", display: "swap" });

const fHeadline = "font-[family-name:var(--font-headline)]";
const fBody = "font-[family-name:var(--font-body)]";
const fLabel = "font-[family-name:var(--font-label)]";
const fTamil = "font-[family-name:var(--font-tamil)]";
const fontVars = `${playfair.variable} ${sourceSerif.variable} ${libreFranklin.variable} ${notoTamil.variable}`;

const ARTICLES_PER_PAGE = 9;

type RegionalTopic = "politics" | "government" | "crime" | "education" | "business" | "infrastructure" | "other";
type TopicFilter = RegionalTopic | "all";
type Language = "en" | "ta";
type Sort = "latest" | "importance";

const topics: { label: string; value: TopicFilter }[] = [
  { label: "All News", value: "all" },
  { label: "Politics", value: "politics" },
  { label: "Government", value: "government" },
  { label: "Crime", value: "crime" },
  { label: "Education", value: "education" },
  { label: "Business", value: "business" },
  { label: "Infrastructure", value: "infrastructure" },
  { label: "Other", value: "other" },
];

const SORT_LABELS: Record<Sort, string> = { latest: "Latest updates", importance: "Ranked by importance" };

const COPY: Record<Language, { description: string; headlines: string }> = {
  en: {
    description: "Stay informed about the latest developments, politics, education, business and important events across Tamil Nadu.",
    headlines: "Regional Headlines",
  },
  ta: {
    description: "தமிழ்நாட்டின் அரசியல், கல்வி, வணிகம் மற்றும் முக்கிய நிகழ்வுகள் குறித்த சமீபத்திய செய்திகளை அறிந்து கொள்ளுங்கள்.",
    headlines: "முக்கிய செய்திகள்",
  },
};

const LINKS: { href: string; icon: LucideIcon; title: string; text: string }[] = [
  { href: "/news", icon: Newspaper, title: "Newsroom", text: "Today's latest stories" },
  { href: "/saved", icon: Bookmark, title: "Saved Articles", text: "Your bookmarked stories" },
  { href: "/history", icon: History, title: "Reading History", text: "Stories you have read" },
];

const kickerClass = `${fLabel} text-[10px] font-bold uppercase tracking-[0.22em] text-[#C62828]`;
const cardClass = "border border-[#E2E1D9] bg-white p-6 shadow-[0_18px_50px_rgba(20,36,58,0.05)]";
const pageButton = `${fLabel} inline-flex items-center gap-2 border border-[#D5D8DE] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#596575] transition hover:border-[#C62828] hover:text-[#C62828] disabled:cursor-not-allowed disabled:opacity-40`;

const animationStyles = `
  @keyframes tn-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes tn-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @keyframes tn-live { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(1.6); } }
  .tn-rise { animation: tn-rise .6s cubic-bezier(.22,1,.36,1) both; }
  .tn-line { transform-origin: left center; animation: tn-line .8s cubic-bezier(.22,1,.36,1) both; }
  .tn-live { animation: tn-live 1.4s ease-in-out infinite; }
  @media (prefers-reduced-motion: reduce) { .tn-rise, .tn-line, .tn-live { animation: none !important; } }
`;

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

function DoubleRule({ light = false }: { light?: boolean }) {
  const color = light ? "bg-white/30" : "bg-[#14243A]";
  return (
    <div className="space-y-0.75">
      <div className={`h-0.5 ${color}`} />
      <div className={`h-px ${color}`} />
    </div>
  );
}

function SidebarHeading({ title }: { title: string }) {
  return (
    <div className="mb-5 flex items-center gap-3 border-b-[3px] border-double border-[#14243A] pb-3">
      <span className="h-5 w-1 bg-[#C62828]" />
      <h2 className={`${fHeadline} text-lg font-black tracking-tight text-[#14243A]`}>{title}</h2>
    </div>
  );
}

function RegionalHeader() {
  return (
    <header className="border-b border-[#DCD9D1] bg-[#F7F5F0]">
      <div className="border-b border-[#E2E1D9]">
        <div className={`${fLabel} mx-auto flex max-w-7xl items-center justify-between px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#737B87] sm:px-6`}>
          <Link href="/news" className="inline-flex items-center gap-2 transition hover:text-[#C62828]">
            <ArrowLeft size={13} />
            Back to Newsroom
          </Link>
          <span className="flex items-center gap-2">
            <span className="tn-live h-1.5 w-1.5 rounded-full bg-[#C62828]" />
            Regional Edition
          </span>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-8 text-center sm:px-6">
        <Link href="/news" className={`${fHeadline} block text-3xl font-black tracking-tight text-[#14243A] sm:text-5xl`}>
          THE DAILY<span className="text-[#C62828]"> CHRONICLE</span>
        </Link>
        <p className={`${fBody} mt-2 text-sm italic text-[#737B87]`}>Independent Journalism · Informed Perspectives</p>
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6"><DoubleRule /></div>
    </header>
  );
}

function RegionalFooter() {
  return (
    <footer className="mt-16 bg-[#14243A] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6">
        <h2 className={`${fHeadline} text-2xl font-black`}>
          THE DAILY<span className="text-[#D84A4A]"> CHRONICLE</span>
        </h2>
        <p className={`${fBody} mt-2 text-sm italic text-white/60`}>Independent journalism. Informed perspectives.</p>
        <div className="mx-auto mt-8 max-w-xs"><DoubleRule light /></div>
        <p className={`${fLabel} mt-6 text-[10px] tracking-wider text-white/40`}>© 2026 The Daily Chronicle. All rights reserved.</p>
      </div>
    </footer>
  );
}

function RegionalHero({ language, topicLabel, sort }: { language: Language; topicLabel: string; sort: Sort }) {
  const isTamil = language === "ta";
  const tags = [isTamil ? "தமிழ்" : "English", topicLabel, SORT_LABELS[sort]];

  return (
    <section className="relative overflow-hidden bg-[#14243A] p-7 text-white shadow-[0_30px_80px_rgba(20,36,58,0.22)] sm:p-12">
      <span className="absolute left-0 top-0 h-1 w-28 bg-[#C62828]" />
      <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full border border-white/10 sm:h-80 sm:w-80" />
      <div className="absolute -right-2 top-10 h-44 w-44 rounded-full border border-white/10 sm:h-56 sm:w-56" />

      <div className="relative max-w-3xl">
        <p className={`${fLabel} tn-rise flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#D9A39D]`}>
          <MapPin size={14} />
          The Daily Chronicle / Regional Edition
        </p>
        <h1 className={`${isTamil ? fTamil : fHeadline} tn-rise mt-4 text-4xl font-black leading-[1.15] tracking-tight sm:text-6xl`} style={delay(80)}>
          {isTamil ? "தமிழ்நாடு செய்திகள்" : (<>Tamil Nadu <span className="font-normal italic text-[#D9A39D]">News</span></>)}
        </h1>
        <p className={`${isTamil ? fTamil : fBody} tn-rise mt-5 max-w-2xl text-base leading-8 text-white/70 sm:text-lg`} style={delay(160)}>
          {COPY[language].description}
        </p>
        <div className="tn-rise mt-7 flex flex-wrap gap-2" style={delay(240)}>
          {tags.map((tag) => (
            <span key={tag} className={`${fLabel} border border-white/20 bg-white/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em]`}>
              {tag}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

interface ControlsProps {
  language: Language;
  sort: Sort;
  topic: TopicFilter;
  onLanguageChange: (value: Language) => void;
  onSortChange: (value: Sort) => void;
  onTopicChange: (value: TopicFilter) => void;
}

function RegionalControls({ language, sort, topic, onLanguageChange, onSortChange, onTopicChange }: ControlsProps) {
  const languageButton = (value: Language, label: string, extra = "") =>
    `${extra} px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition ${
      language === value ? "bg-[#14243A] text-white" : "bg-white text-[#596575] hover:text-[#C62828]"
    }`;

  return (
    <section className={`${cardClass} tn-rise mt-8 space-y-6 sm:p-7`} style={delay(300)}>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className={`${kickerClass} mb-3`}>Language</p>
          <div className={`${fLabel} inline-flex overflow-hidden border border-[#14243A]`}>
            <button type="button" onClick={() => onLanguageChange("en")} aria-pressed={language === "en"} className={languageButton("en", "English")}>English</button>
            <button type="button" onClick={() => onLanguageChange("ta")} aria-pressed={language === "ta"} className={`${fTamil} ${languageButton("ta", "தமிழ்", "border-l border-[#14243A]")}`}>தமிழ்</button>
          </div>
        </div>

        <label className="block">
          <span className={`${kickerClass} mb-3 block`}>Sort by</span>
          <select
            value={sort}
            onChange={(event) => onSortChange(event.target.value as Sort)}
            className={`${fLabel} border border-[#D5D8DE] bg-[#FBFAF7] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#596575] outline-none transition focus:border-[#14243A]`}
          >
            <option value="latest">Latest News</option>
            <option value="importance">Most Important</option>
          </select>
        </label>
      </div>

      <div className="border-t border-[#EEEBE3] pt-5">
        <p className={`${kickerClass} mb-3`}>Topic</p>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {topics.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => onTopicChange(item.value)}
              aria-pressed={topic === item.value}
              className={`${fBody} shrink-0 border px-4 py-2 text-sm italic transition ${
                topic === item.value
                  ? "border-[#C62828] bg-[#FCEEEE] text-[#C62828]"
                  : "border-[#D5D8DE] bg-white text-[#596575] hover:border-[#C62828] hover:text-[#C62828]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function RegionalSkeleton() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="animate-pulse border-b border-[#E2E1D9] pb-6">
          <div className="aspect-video bg-[#E9E5DC]" />
          <div className="mt-4 space-y-3">
            <div className="h-3 w-24 bg-[#E9E5DC]" />
            <div className="h-5 w-4/5 bg-[#E9E5DC]" />
            <div className="h-3 w-full bg-[#E9E5DC]" />
            <div className="h-3 w-2/3 bg-[#E9E5DC]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="border border-red-200 border-l-4 border-l-[#C62828] bg-red-50 p-7">
      <p className={kickerClass}>Unable to load Tamil Nadu news</p>
      <p className={`${fBody} mt-2 text-base text-red-700`}>{message}</p>
      <button type="button" onClick={onRetry} className={`${fLabel} mt-4 inline-flex items-center gap-2 border border-[#C62828] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#C62828] transition hover:bg-[#C62828] hover:text-white`}>
        <RefreshCw size={13} />
        Try Again
      </button>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="tn-rise border border-dashed border-[#D5D8DE] bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FCEEEE]">
        <Newspaper size={28} className="text-[#C62828]" />
      </div>
      <h3 className={`${fHeadline} mt-5 text-2xl font-black text-[#14243A]`}>No regional news available</h3>
      <p className={`${fBody} mx-auto mt-3 max-w-md text-base italic leading-7 text-[#737B87]`}>Try selecting another language or topic.</p>
    </div>
  );
}

function RegionalPagination({ page, totalPages, onPageChange }: { page: number; totalPages: number; onPageChange: (next: number) => void }) {
  return (
    <nav aria-label="Regional news pagination" className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-double border-[#14243A] pt-6">
      <p className={`${fBody} text-sm italic text-[#737B87]`}>Page {page} of {totalPages}</p>
      <div className="flex items-center gap-3">
        <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className={pageButton}>
          <ChevronLeft size={16} />
          Previous
        </button>
        <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className={pageButton}>
          Next
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}

function EditionCard({ language }: { language: Language }) {
  return (
    <div className="relative overflow-hidden bg-[#14243A] p-6 text-white">
      <span className="absolute left-0 top-0 h-1 w-20 bg-[#C62828]" />
      <p className={`${fLabel} text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5A09A]`}>Regional edition</p>
      <h2 className={`${fHeadline} mt-3 text-2xl font-black leading-tight`}>
        The Tamil Nadu <span className="font-normal italic text-[#D9A39D]">desk.</span>
      </h2>
      <p className={`${fBody} mt-3 text-base leading-7 text-white/70`}>
        Politics, government, crime, education, business and infrastructure from across the state.
      </p>
      <p className={`${fLabel} mt-5 border-t border-white/15 pt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60`}>
        Reading in {language === "en" ? "English" : "தமிழ்"}
      </p>
    </div>
  );
}

function LibraryLinks() {
  return (
    <div className={cardClass}>
      <SidebarHeading title="More to explore" />
      <nav>
        {LINKS.map(({ href, icon: Icon, title, text }) => (
          <Link key={href} href={href} className="group flex items-center gap-4 border-b border-[#EEEBE3] py-4 first:pt-0 last:border-0 last:pb-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#F7F5F0] text-[#C62828] transition group-hover:bg-[#C62828] group-hover:text-white">
              <Icon size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className={`${fHeadline} text-base font-bold text-[#14243A]`}>{title}</h3>
              <p className={`${fBody} text-xs italic text-[#9299A3]`}>{text}</p>
            </div>
            <ArrowUpRight size={16} className="shrink-0 text-[#9299A3] transition group-hover:text-[#C62828]" />
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default function TamilNaduRegionalNewsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [language, setLanguage] = useState<Language>("en");
  const [topic, setTopic] = useState<TopicFilter>("all");
  const [sort, setSort] = useState<Sort>("latest");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadRegionalNews() {
      try {
        setLoading(true);
        setError(null);

        const filters: RegionalNewsFilters = {
          page,
          limit: ARTICLES_PER_PAGE,
          language,
          sort,
          ...(topic !== "all" ? { topic } : {}),
        };

        const result = await getTamilNaduNews(filters);

        if (!isActive) return;

        setArticles(result.articles);
        setTotalPages(result.pagination.totalPages);
      } catch (err) {
        if (!isActive) return;
        setError(err instanceof Error ? err.message : "Unable to load regional news.");
      } finally {
        if (isActive) setLoading(false);
      }
    }

    loadRegionalNews();

    return () => {
      isActive = false;
    };
  }, [page, language, topic, sort, reloadKey]);

  function handleTopicChange(value: TopicFilter) {
    setTopic(value);
    setPage(1);
  }

  function handleLanguageChange(value: Language) {
    setLanguage(value);
    setPage(1);
  }

  function handleSortChange(value: Sort) {
    setSort(value);
    setPage(1);
  }

  function handlePageChange(next: number) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const isTamil = language === "ta";
  const topicLabel = topics.find((item) => item.value === topic)?.label ?? "All News";
  const showArticles = !loading && !error && articles.length > 0;

  return (
    <main className={`${fontVars} ${fBody} min-h-screen bg-[#F7F5F0] text-[#202733]`}>
      <style>{animationStyles}</style>
      <RegionalHeader />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <RegionalHero language={language} topicLabel={topicLabel} sort={sort} />

        <RegionalControls
          language={language}
          sort={sort}
          topic={topic}
          onLanguageChange={handleLanguageChange}
          onSortChange={handleSortChange}
          onTopicChange={handleTopicChange}
        />

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="min-w-0">
            <div className="mb-7 flex items-end justify-between gap-4 border-b-[3px] border-double border-[#14243A] pb-3">
              <div className="flex items-stretch gap-3">
                <span className="w-1 bg-[#C62828]" />
                <div>
                  <h2 className={`${isTamil ? fTamil : fHeadline} text-2xl font-black tracking-tight text-[#14243A] sm:text-3xl`}>{COPY[language].headlines}</h2>
                  <p className={`${fBody} mt-1 text-sm italic text-[#737B87]`}>{SORT_LABELS[sort]}</p>
                </div>
              </div>
              {!loading && (
                <span className={`${fLabel} shrink-0 border border-[#14243A] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#14243A]`}>
                  {articles.length} on this page
                </span>
              )}
            </div>

            {loading && <RegionalSkeleton />}
            {!loading && error && <ErrorState message={error} onRetry={() => setReloadKey((value) => value + 1)} />}

            {showArticles && (
              <div key={`${page}-${language}-${topic}-${sort}`} className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
                {articles.map((article, index) => (
                  <div key={article._id} className="tn-rise" style={delay(Math.min(index, 8) * 70)}>
                    <LatestArticleCard article={article} />
                  </div>
                ))}
              </div>
            )}

            {!loading && !error && articles.length === 0 && <EmptyState />}

            {showArticles && totalPages > 1 && <RegionalPagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />}
          </section>

          <aside className="space-y-8 lg:sticky lg:top-6">
            <EditionCard language={language} />
            <LibraryLinks />
          </aside>
        </div>
      </div>

      <RegionalFooter />
    </main>
  );
}