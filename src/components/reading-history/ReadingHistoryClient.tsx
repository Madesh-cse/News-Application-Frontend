"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, BookOpen, Clock3, Newspaper, RefreshCw, UserRound, type LucideIcon } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { getReadingHistory } from "@/services/reading-history.service";
import type { ReadingHistoryItem, ReadingHistoryPagination } from "@/types/reading-history.types";

const ARTICLES_PER_PAGE = 10;
const TOP_TOPICS_LIMIT = 4;

const fHeadline = "font-[family-name:var(--font-headline)]";
const fBody = "font-[family-name:var(--font-body)]";
const fLabel = "font-[family-name:var(--font-label)]";

const kickerClass = `${fLabel} text-[10px] font-bold uppercase tracking-[0.22em] text-[#C62828]`;
const cardClass = "border border-[#E2E1D9] bg-white p-6 shadow-[0_18px_50px_rgba(20,36,58,0.05)]";
const headlineHover = "decoration-[#C62828] underline-offset-4 group-hover:underline";
const pageButton = `${fLabel} inline-flex items-center gap-2 border border-[#D5D8DE] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#596575] transition hover:border-[#C62828] hover:text-[#C62828] disabled:cursor-not-allowed disabled:opacity-40`;

const SHORTCUTS: { href: string; icon: LucideIcon; title: string; text: string }[] = [
  { href: "/saved", icon: Bookmark, title: "Saved Articles", text: "Your bookmarked stories" },
  { href: "/profile", icon: UserRound, title: "My Profile", text: "Account and security" },
  { href: "/news", icon: Newspaper, title: "Newsroom", text: "Today's latest stories" },
];

const animationStyles = `
  @keyframes rh-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes rh-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  .rh-rise { animation: rh-rise .6s cubic-bezier(.22,1,.36,1) both; }
  .rh-line { transform-origin: left center; animation: rh-line .8s cubic-bezier(.22,1,.36,1) both; }
  @media (prefers-reduced-motion: reduce) { .rh-rise, .rh-line { animation: none !important; } }
`;

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

function formatReadingDate(date: string) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Recently read";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }).format(parsed);
}

function formatShortDate(date?: string) {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(parsed);
}

function getTopTopics(history: ReadingHistoryItem[]) {
  const counts = new Map<string, number>();
  history.forEach((item) => {
    const name = item.article?.category?.name;
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, TOP_TOPICS_LIMIT);
}

function SidebarHeading({ title }: { title: string }) {
  return (
    <div className="mb-5 flex items-center gap-3 border-b-[3px] border-double border-[#14243A] pb-3">
      <span className="h-5 w-1 bg-[#C62828]" />
      <h2 className={`${fHeadline} text-lg font-black tracking-tight text-[#14243A]`}>{title}</h2>
    </div>
  );
}

function ReadingHistorySkeleton() {
  return (
    <div className="space-y-6">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="animate-pulse border-b border-[#E2E1D9] pb-6">
          <div className="flex gap-5">
            <div className="h-28 w-36 shrink-0 bg-[#E9E5DC] sm:h-36 sm:w-52" />
            <div className="flex flex-1 flex-col gap-3">
              <div className="h-3 w-24 bg-[#E9E5DC]" />
              <div className="h-5 w-4/5 bg-[#E9E5DC]" />
              <div className="h-3 w-full bg-[#E9E5DC]" />
              <div className="h-3 w-2/3 bg-[#E9E5DC]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyReadingHistory() {
  return (
    <div className="rh-rise border border-dashed border-[#D5D8DE] bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FCEEEE]">
        <BookOpen size={28} className="text-[#C62828]" />
      </div>
      <h2 className={`${fHeadline} mt-5 text-2xl font-black text-[#14243A]`}>No reading history yet</h2>
      <p className={`${fBody} mx-auto mt-3 max-w-md text-base italic leading-7 text-[#737B87]`}>
        Articles you read will appear here. Explore the latest stories and keep track of what interests you.
      </p>
      <Link href="/news" className={`${fLabel} mt-6 inline-flex items-center gap-2 bg-[#C62828] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#A91F1F]`}>
        Explore News
        <ArrowRight size={15} />
      </Link>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="border border-[#E8C8C5] border-l-4 border-l-[#C62828] bg-white p-8 text-center">
      <p className={kickerClass}>Something went wrong</p>
      <p className={`${fBody} mt-3 text-base text-[#C62828]`}>{message}</p>
      <button type="button" onClick={onRetry} className={`${fLabel} mt-5 bg-[#C62828] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#A91F1F]`}>
        Try again
      </button>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, delayMs }: { icon: LucideIcon; label: string; value: string; delayMs: number }) {
  return (
    <div className="rh-rise flex items-center gap-4 border border-[#E2E1D9] bg-white p-5 shadow-[0_18px_50px_rgba(20,36,58,0.04)]" style={delay(delayMs)}>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#FCEEEE] text-[#C62828]">
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className={`${fLabel} text-[9px] font-bold uppercase tracking-[0.2em] text-[#9299A3]`}>{label}</p>
        <p className={`${fHeadline} mt-1 truncate text-2xl font-black text-[#14243A]`}>{value}</p>
      </div>
    </div>
  );
}

function ReadingHistoryCard({ item, index }: { item: ReadingHistoryItem; index: number }) {
  const article = item.article;
  if (!article) return null;
  const href = `/news/${article.slug}`;

  return (
    <article className="rh-rise group border-b border-[#E2E1D9] pb-7 transition duration-300 hover:-translate-y-0.5" style={delay(Math.min(index, 8) * 70)}>
      <div className="grid grid-cols-[112px_minmax(0,1fr)] gap-4 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-7">
        <Link href={href} className="relative block aspect-4/3 overflow-hidden bg-[#E9E5DC]">
          {article.coverImage ? (
            <div
              role="img"
              aria-label={article.title}
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: `url("${article.coverImage}")` }}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <BookOpen size={25} className="text-[#B9B3A5]" />
            </div>
          )}
          <span className="absolute left-0 top-0 h-1 w-12 bg-[#C62828]" />
        </Link>

        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-2">
            {article.category?.name && <span className={`${fLabel} text-[9px] font-bold uppercase tracking-[0.18em] text-[#C62828]`}>{article.category.name}</span>}
            {article.source?.name && (
              <>
                <span className="text-[#CFCBC0]">·</span>
                <span className={`${fLabel} text-[9px] font-semibold uppercase tracking-wider text-[#9299A3]`}>{article.source.name}</span>
              </>
            )}
          </div>

          <Link href={href}>
            <h2 className={`${fHeadline} ${headlineHover} mt-2 text-base font-bold leading-snug text-[#14243A] sm:text-2xl`}>{article.title}</h2>
          </Link>

          <p className={`${fBody} mt-2 line-clamp-2 text-sm italic leading-6 text-[#737B87] sm:text-base sm:leading-7`}>{article.description}</p>

          <div className={`${fLabel} mt-auto flex flex-wrap items-center justify-between gap-3 pt-4 text-[10px] font-medium uppercase tracking-wider text-[#9299A3]`}>
            <span className="flex items-center gap-2">
              <Clock3 size={13} className="text-[#C62828]" />
              Last read: {formatReadingDate(item.lastReadAt)}
            </span>
            <Link href={href} className="inline-flex items-center gap-1 font-bold text-[#C62828] transition hover:gap-2">
              Read again
              <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

function ReadingHistoryPagination({ pagination, onPageChange }: { pagination: ReadingHistoryPagination; onPageChange: (page: number) => void }) {
  if (pagination.totalPages <= 1) return null;

  return (
    <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-double border-[#14243A] pt-6">
      <p className={`${fBody} text-sm italic text-[#737B87]`}>
        Page {pagination.currentPage} of {pagination.totalPages}
      </p>
      <div className="flex items-center gap-3">
        <button type="button" disabled={!pagination.hasPreviousPage} onClick={() => onPageChange(pagination.currentPage - 1)} className={pageButton}>
          <ArrowLeft size={14} />
          Previous
        </button>
        <button type="button" disabled={!pagination.hasNextPage} onClick={() => onPageChange(pagination.currentPage + 1)} className={pageButton}>
          Next
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

function LibraryShortcuts() {
  return (
    <div className={cardClass}>
      <SidebarHeading title="Your Library" />
      <nav className="space-y-1">
        {SHORTCUTS.map(({ href, icon: Icon, title, text }) => (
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

function TopTopics({ topics }: { topics: [string, number][] }) {
  if (topics.length === 0) return null;
  const max = topics[0][1];

  return (
    <div className={cardClass}>
      <SidebarHeading title="Topics on this page" />
      <ul className="space-y-4">
        {topics.map(([name, count]) => (
          <li key={name}>
            <div className="flex items-center justify-between">
              <span className={`${fBody} text-sm italic text-[#596575]`}>{name}</span>
              <span className={`${fLabel} text-[10px] font-bold text-[#14243A]`}>{count}</span>
            </div>
            <div className="mt-2 h-1 bg-[#EEEBE3]">
              <div className="rh-line h-full bg-[#C62828]" style={{ width: `${(count / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function KeepReadingCard() {
  return (
    <div className="relative overflow-hidden bg-[#14243A] p-6 text-white">
      <span className="absolute left-0 top-0 h-1 w-20 bg-[#C62828]" />
      <p className={`${fLabel} text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5A09A]`}>Keep reading</p>
      <h2 className={`${fHeadline} mt-3 text-2xl font-black leading-tight`}>
        Stories that <span className="font-normal italic text-[#D9A39D]">stay with you.</span>
      </h2>
      <p className={`${fBody} mt-3 text-base leading-7 text-white/70`}>Discover new reporting and add to your reading history.</p>
      <Link href="/news" className={`${fLabel} mt-5 inline-flex w-full items-center justify-center gap-2 bg-[#C62828] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#A91F1F]`}>
        Explore the newsroom
        <ArrowUpRight size={14} />
      </Link>
    </div>
  );
}

export default function ReadingHistoryClient() {
  const router = useRouter();

  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  const [history, setHistory] = useState<ReadingHistoryItem[]>([]);
  const [pagination, setPagination] = useState<ReadingHistoryPagination | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isInitialized && !isAuthenticated) router.replace("/login");
  }, [isInitialized, isAuthenticated, router]);

  const fetchHistory = useCallback(async () => {
    if (!isInitialized || !isAuthenticated || !accessToken) return;

    setLoading(true);
    setError(null);

    try {
      const result = await getReadingHistory(accessToken, currentPage, ARTICLES_PER_PAGE);
      setHistory(result.history);
      setPagination(result.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reading history.");
    } finally {
      setLoading(false);
    }
  }, [accessToken, currentPage, isAuthenticated, isInitialized]);

  useEffect(() => {
    void fetchHistory();
  }, [fetchHistory]);

  const topTopics = useMemo(() => getTopTopics(history), [history]);

  const handlePageChange = (page: number) => {
    if (page < 1 || (pagination && page > pagination.totalPages)) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!isInitialized || !isAuthenticated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6">
        <p className={`${fBody} italic text-[#737B87]`}>Checking your account...</p>
      </div>
    );
  }

  const totalItems = pagination?.totalItems ?? history.length;
  const visibleCount = history.filter((item) => item.article).length;
  const fallbackPagination: ReadingHistoryPagination = {
    totalItems: history.length,
    currentPage,
    limit: ARTICLES_PER_PAGE,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  };

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <style>{animationStyles}</style>

      <header className="mb-10">
        <div className="rh-rise mb-4 flex items-center gap-3">
          <span className="h-px w-10 bg-[#C62828]" />
          <span className={`${kickerClass} tracking-[0.25em]`}>Your personal library</span>
        </div>
        <h1 className={`${fHeadline} rh-rise text-4xl font-black tracking-tight text-[#14243A] sm:text-6xl`} style={delay(80)}>
          Reading <span className="font-normal italic text-[#C62828]">History</span>
        </h1>
        <p className={`${fBody} rh-rise mt-4 max-w-2xl text-lg italic leading-8 text-[#737B87]`} style={delay(160)}>
          Revisit the stories you&apos;ve read and pick up where you left off.
        </p>
        <div className="mt-7 space-y-0.75">
          <div className="rh-line h-0.5 bg-[#14243A]" style={delay(250)} />
          <div className="rh-line h-px bg-[#14243A]" style={delay(350)} />
        </div>
      </header>

      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        <StatCard icon={BookOpen} label="Articles read" value={pagination ? String(totalItems) : "—"} delayMs={200} />
        <StatCard icon={Newspaper} label="On this page" value={loading ? "—" : String(visibleCount)} delayMs={280} />
        <StatCard icon={Clock3} label="Latest read" value={loading ? "—" : formatShortDate(history[0]?.lastReadAt)} delayMs={360} />
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section id="reading-history" className="min-w-0">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3 border-b-[3px] border-double border-[#14243A] pb-3">
            <div className="flex items-stretch gap-3">
              <span className="w-1 bg-[#C62828]" />
              <div>
                <h2 className={`${fHeadline} text-2xl font-black tracking-tight text-[#14243A] sm:text-3xl`}>Recently Read</h2>
                {pagination && (
                  <p className={`${fBody} mt-1 text-sm italic text-[#737B87]`}>
                    {pagination.totalItems} {pagination.totalItems === 1 ? "article" : "articles"} in your history
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => void fetchHistory()}
              disabled={loading}
              className={`${fLabel} inline-flex items-center gap-2 border border-[#D5D8DE] bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#596575] transition hover:border-[#C62828] hover:text-[#C62828] disabled:opacity-50`}
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {loading && <ReadingHistorySkeleton />}
          {!loading && error && <ErrorState message={error} onRetry={() => void fetchHistory()} />}
          {!loading && !error && history.length === 0 && <EmptyReadingHistory />}

          {!loading && !error && history.length > 0 && (
            <>
              <div className="space-y-7">
                {history.map((item, index) => (
                  <ReadingHistoryCard key={item._id} item={item} index={index} />
                ))}
              </div>
              <ReadingHistoryPagination pagination={pagination ?? fallbackPagination} onPageChange={handlePageChange} />
            </>
          )}
        </section>

        <aside className="space-y-8 lg:sticky lg:top-6">
          <LibraryShortcuts />
          <TopTopics topics={topTopics} />
          <KeepReadingCard />
        </aside>
      </div>

      <div className="mt-14 border-t border-[#E2E1D9] pt-6">
        <Link href="/news" className={`${fLabel} group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#596575] transition hover:text-[#C62828]`}>
          <ArrowLeft size={14} className="transition group-hover:-translate-x-1" />
          Back to news
        </Link>
      </div>
    </div>
  );
}