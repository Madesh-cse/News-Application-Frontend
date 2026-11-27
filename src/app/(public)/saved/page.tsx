"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, BookmarkX, ChevronLeft, ChevronRight, Clock3, History, LoaderCircle, Newspaper, UserRound, type LucideIcon } from "lucide-react";
import { Playfair_Display, Source_Serif_4, Libre_Franklin } from "next/font/google";
import { useAuthStore } from "@/store/auth.store";
import { useBookmarkStore } from "@/store/bookmark.store";
import BookmarkButton from "@/components/bookmarks/BookmarkButton";

const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "700", "900"], style: ["normal", "italic"], variable: "--font-headline", display: "swap" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-body", display: "swap" });
const libreFranklin = Libre_Franklin({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-label", display: "swap" });

const fHeadline = "font-[family-name:var(--font-headline)]";
const fBody = "font-[family-name:var(--font-body)]";
const fLabel = "font-[family-name:var(--font-label)]";
const fontVars = `${playfair.variable} ${sourceSerif.variable} ${libreFranklin.variable}`;

const BOOKMARKS_PER_PAGE = 10;
const TOP_TOPICS_LIMIT = 4;

const kickerClass = `${fLabel} text-[10px] font-bold uppercase tracking-[0.22em] text-[#C62828]`;
const cardClass = "border border-[#E2E1D9] bg-white p-6 shadow-[0_18px_50px_rgba(20,36,58,0.05)]";
const headlineHover = "decoration-[#C62828] underline-offset-4 group-hover:underline";
const pageButton = `${fLabel} inline-flex items-center gap-2 border border-[#D5D8DE] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#596575] transition hover:border-[#C62828] hover:text-[#C62828] disabled:cursor-not-allowed disabled:opacity-40`;

type SavedBookmark = ReturnType<typeof useBookmarkStore.getState>["bookmarks"][number];

const SHORTCUTS: { href: string; icon: LucideIcon; title: string; text: string }[] = [
  { href: "/history", icon: History, title: "Reading History", text: "Stories you have read" },
  { href: "/profile", icon: UserRound, title: "My Profile", text: "Account and security" },
  { href: "/news", icon: Newspaper, title: "Newsroom", text: "Today's latest stories" },
];

const animationStyles = `
  @keyframes sv-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes sv-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  .sv-rise { animation: sv-rise .6s cubic-bezier(.22,1,.36,1) both; }
  .sv-line { transform-origin: left center; animation: sv-line .8s cubic-bezier(.22,1,.36,1) both; }
  @media (prefers-reduced-motion: reduce) { .sv-rise, .sv-line { animation: none !important; } }
`;

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

const formatArticleDate = (date?: string | null) => {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
};

function getTopTopics(bookmarks: SavedBookmark[]) {
  const counts = new Map<string, number>();
  bookmarks.forEach((bookmark) => {
    const name = bookmark.article.category?.name;
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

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

function SavedHeader() {
  return (
    <header className="border-b border-[#DCD9D1] bg-[#F7F5F0]">
      <div className="border-b border-[#E2E1D9]">
        <div className={`${fLabel} mx-auto flex max-w-7xl items-center justify-between px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#737B87] sm:px-6`}>
          <Link href="/news" className="inline-flex items-center gap-2 transition hover:text-[#C62828]">
            <ArrowLeft size={13} />
            Back to Newsroom
          </Link>
          <span className="hidden items-center gap-2 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C62828]" />
            Reader membership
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

function SavedFooter() {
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

function StatCard({ icon: Icon, label, value, delayMs }: { icon: LucideIcon; label: string; value: string; delayMs: number }) {
  return (
    <div className="sv-rise flex items-center gap-4 border border-[#E2E1D9] bg-white p-5 shadow-[0_18px_50px_rgba(20,36,58,0.04)]" style={delay(delayMs)}>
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

function SavedSkeleton() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="animate-pulse border-b border-[#E2E1D9] pb-6">
          <div className="aspect-video bg-[#E9E5DC]" />
          <div className="mt-4 space-y-3">
            <div className="h-3 w-24 bg-[#E9E5DC]" />
            <div className="h-5 w-4/5 bg-[#E9E5DC]" />
            <div className="h-3 w-full bg-[#E9E5DC]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="sv-rise border border-dashed border-[#D5D8DE] bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FCEEEE]">
        <BookmarkX size={28} className="text-[#C62828]" />
      </div>
      <h2 className={`${fHeadline} mt-5 text-2xl font-black text-[#14243A]`}>No saved articles yet</h2>
      <p className={`${fBody} mx-auto mt-3 max-w-md text-base italic leading-7 text-[#737B87]`}>
        When you find an interesting story, use the bookmark button to save it here for later.
      </p>
      <Link href="/news" className={`${fLabel} mt-6 inline-flex items-center gap-2 bg-[#14243A] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#C62828]`}>
        <Newspaper size={15} />
        Explore latest news
      </Link>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="border border-red-200 border-l-4 border-l-[#C62828] bg-red-50 p-6">
      <p className={kickerClass}>Something went wrong</p>
      <p className={`${fBody} mt-2 text-base text-red-700`}>{message}</p>
      <button type="button" onClick={onRetry} className={`${fLabel} mt-4 border border-[#C62828] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#C62828] transition hover:bg-[#C62828] hover:text-white`}>
        Try again
      </button>
    </div>
  );
}

function SavedArticleCard({ bookmark, index }: { bookmark: SavedBookmark; index: number }) {
  const article = bookmark.article;
  const href = `/news/${article.slug}`;
  const date = formatArticleDate(article.publishedAt);

  return (
    <article className="sv-rise group overflow-hidden border border-[#E2E1D9] bg-white shadow-[0_18px_50px_rgba(20,36,58,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(20,36,58,0.1)]" style={delay(Math.min(index, 8) * 70)}>
      <div className="relative aspect-video overflow-hidden bg-[#E9E5DC]">
        {article.coverImage ? (
          <Image
            src={article.coverImage}
            alt={article.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Newspaper size={38} className="text-[#B9B3A5]" />
          </div>
        )}
        <span className={`${fLabel} absolute left-0 top-0 z-10 bg-[#C62828] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-white`}>
          {article.category?.name ?? "News"}
        </span>
        <div className="absolute right-3 top-3 z-10">
          <BookmarkButton articleId={article._id} />
        </div>
      </div>

      <div className="p-5">
        <Link href={href}>
          <h2 className={`${fHeadline} ${headlineHover} line-clamp-2 text-xl font-bold leading-snug text-[#14243A]`}>{article.title}</h2>
          <p className={`${fBody} mt-3 line-clamp-3 text-base italic leading-7 text-[#596575]`}>{article.description}</p>
        </Link>

        <div className={`${fLabel} mt-5 flex items-center justify-between gap-3 border-t border-[#E2E1D9] pt-4 text-[10px] font-medium uppercase tracking-wider text-[#9299A3]`}>
          <span className="flex min-w-0 items-center gap-2">
            <Clock3 size={13} className="shrink-0 text-[#C62828]" />
            <span className="truncate">{[date, article.source?.name ?? "The Daily Chronicle"].filter(Boolean).join(" · ")}</span>
          </span>
          <Link href={href} className="inline-flex shrink-0 items-center gap-1 font-bold text-[#C62828] transition hover:gap-2">
            Read story
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}

function SavedPagination({ currentPage, totalPages, hasPrevious, hasNext, disabled, onPageChange }: { currentPage: number; totalPages: number; hasPrevious: boolean; hasNext: boolean; disabled: boolean; onPageChange: (page: number) => void }) {
  return (
    <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-double border-[#14243A] pt-6">
      <p className={`${fBody} text-sm italic text-[#737B87]`}>Page {currentPage} of {totalPages}</p>
      <div className="flex items-center gap-3">
        <button onClick={() => onPageChange(currentPage - 1)} disabled={!hasPrevious || disabled} className={pageButton}>
          <ChevronLeft size={16} />
          Previous
        </button>
        <button onClick={() => onPageChange(currentPage + 1)} disabled={!hasNext || disabled} className={pageButton}>
          Next
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

function LibraryShortcuts() {
  return (
    <div className={cardClass}>
      <SidebarHeading title="Your Library" />
      <nav>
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
      <SidebarHeading title="Topics you save" />
      <ul className="space-y-4">
        {topics.slice(0, TOP_TOPICS_LIMIT).map(([name, count]) => (
          <li key={name}>
            <div className="flex items-center justify-between">
              <span className={`${fBody} text-sm italic text-[#596575]`}>{name}</span>
              <span className={`${fLabel} text-[10px] font-bold text-[#14243A]`}>{count}</span>
            </div>
            <div className="mt-2 h-1 bg-[#EEEBE3]">
              <div className="sv-line h-full bg-[#C62828]" style={{ width: `${(count / max) * 100}%` }} />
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
      <p className={`${fLabel} text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5A09A]`}>Keep exploring</p>
      <h2 className={`${fHeadline} mt-3 text-2xl font-black leading-tight`}>
        Save the stories <span className="font-normal italic text-[#D9A39D]">that matter.</span>
      </h2>
      <p className={`${fBody} mt-3 text-base leading-7 text-white/70`}>Tap the bookmark on any article to keep it here for later.</p>
      <Link href="/news" className={`${fLabel} mt-5 inline-flex w-full items-center justify-center gap-2 bg-[#C62828] px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#A91F1F]`}>
        Explore the newsroom
        <ArrowUpRight size={14} />
      </Link>
    </div>
  );
}

export default function SavedArticlesPage() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  const bookmarks = useBookmarkStore((state) => state.bookmarks);
  const pagination = useBookmarkStore((state) => state.pagination);
  const isLoading = useBookmarkStore((state) => state.isLoading);
  const error = useBookmarkStore((state) => state.error);
  const fetchBookmarks = useBookmarkStore((state) => state.fetchBookmarks);

  const currentPage = pagination?.currentPage ?? 1;

  useEffect(() => {
    if (!isInitialized) initializeAuth();
  }, [isInitialized, initializeAuth]);

  useEffect(() => {
    if (isInitialized && accessToken) fetchBookmarks(currentPage, BOOKMARKS_PER_PAGE);
  }, [isInitialized, accessToken, currentPage, fetchBookmarks]);

  const topTopics = useMemo(() => getTopTopics(bookmarks), [bookmarks]);

  const handlePageChange = (page: number) => {
    fetchBookmarks(page, BOOKMARKS_PER_PAGE);
  };

  if (!isInitialized) {
    return (
      <main className={`${fontVars} flex min-h-[60vh] items-center justify-center bg-[#F7F5F0]`}>
        <LoaderCircle className="animate-spin text-[#C62828]" size={28} />
      </main>
    );
  }

  if (!accessToken || !user) {
    return (
      <main className={`${fontVars} ${fBody} min-h-screen bg-[#F7F5F0]`}>
        <SavedHeader />
        <div className="mx-auto flex min-h-[55vh] max-w-7xl items-center justify-center px-4 py-14 sm:px-6">
          <div className="relative w-full max-w-lg border border-[#E2E1D9] bg-white p-10 text-center shadow-[0_18px_50px_rgba(20,36,58,0.05)]">
            <span className="absolute left-0 top-0 h-1 w-24 bg-[#C62828]" />
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FCEEEE]">
              <Bookmark size={26} className="text-[#C62828]" />
            </div>
            <p className={`${kickerClass} mt-5`}>Reader membership</p>
            <h1 className={`${fHeadline} mt-3 text-3xl font-black tracking-tight text-[#14243A]`}>Your saved articles</h1>
            <p className={`${fBody} mt-4 text-base italic leading-8 text-[#737B87]`}>
              Sign in to save interesting stories and access them whenever you want.
            </p>
            <Link href="/login" className={`${fLabel} mt-7 inline-flex items-center justify-center gap-2 bg-[#C62828] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-white transition hover:bg-[#A91F1F]`}>
              Sign in to continue
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
        <SavedFooter />
      </main>
    );
  }

  return (
    <main className={`${fontVars} ${fBody} min-h-screen bg-[#F7F5F0] text-[#202733]`}>
      <style>{animationStyles}</style>
      <SavedHeader />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-10">
          <div className="sv-rise flex items-center gap-3">
            <span className="h-px w-10 bg-[#C62828]" />
            <p className={`${kickerClass} tracking-[0.25em]`}>Your reading collection</p>
          </div>
          <h1 className={`${fHeadline} sv-rise mt-3 text-4xl font-black tracking-tight text-[#14243A] sm:text-6xl`} style={delay(80)}>
            Saved <span className="font-normal italic text-[#C62828]">Articles</span>
          </h1>
          <p className={`${fBody} sv-rise mt-4 max-w-2xl text-lg italic leading-8 text-[#737B87]`} style={delay(160)}>
            Stories you&apos;ve saved to read later, all in one place.
          </p>
          <div className="mt-7 space-y-0.75">
            <div className="sv-line h-0.5 bg-[#14243A]" style={delay(250)} />
            <div className="sv-line h-px bg-[#14243A]" style={delay(350)} />
          </div>
        </div>

        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          <StatCard icon={Bookmark} label="Saved articles" value={pagination ? String(pagination.totalBookmarks) : "—"} delayMs={200} />
          <StatCard icon={Newspaper} label="On this page" value={isLoading ? "—" : String(bookmarks.length)} delayMs={280} />
          <StatCard icon={Clock3} label="Topics covered" value={isLoading ? "—" : String(topTopics.length)} delayMs={360} />
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="min-w-0">
            <div className="mb-7 flex items-stretch gap-3 border-b-[3px] border-double border-[#14243A] pb-3">
              <span className="w-1 bg-[#C62828]" />
              <div>
                <h2 className={`${fHeadline} text-2xl font-black tracking-tight text-[#14243A] sm:text-3xl`}>Your Collection</h2>
                {pagination && (
                  <p className={`${fBody} mt-1 text-sm italic text-[#737B87]`}>
                    {pagination.totalBookmarks} saved {pagination.totalBookmarks === 1 ? "article" : "articles"}
                  </p>
                )}
              </div>
            </div>

            {isLoading && <SavedSkeleton />}
            {!isLoading && error && <ErrorState message={error} onRetry={() => fetchBookmarks(currentPage, BOOKMARKS_PER_PAGE)} />}
            {!isLoading && !error && bookmarks.length === 0 && <EmptyState />}

            {!isLoading && !error && bookmarks.length > 0 && (
              <>
                <div className="grid gap-8 sm:grid-cols-2">
                  {bookmarks.map((bookmark, index) => (
                    <SavedArticleCard key={bookmark._id} bookmark={bookmark} index={index} />
                  ))}
                </div>
                {pagination && pagination.totalPages > 1 && (
                  <SavedPagination
                    currentPage={currentPage}
                    totalPages={pagination.totalPages}
                    hasPrevious={pagination.hasPreviousPage}
                    hasNext={pagination.hasNextPage}
                    disabled={isLoading}
                    onPageChange={handlePageChange}
                  />
                )}
              </>
            )}
          </section>

          <aside className="space-y-8 lg:sticky lg:top-6">
            <LibraryShortcuts />
            <TopTopics topics={topTopics} />
            <KeepReadingCard />
          </aside>
        </div>
      </div>

      <SavedFooter />
    </main>
  );
}