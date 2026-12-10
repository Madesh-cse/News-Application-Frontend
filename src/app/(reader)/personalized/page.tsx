
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Search,
  Sparkles,
  Check,
  RotateCcw,
  X,
} from "lucide-react";

import { useAuthStore } from "@/store/auth.store";
import ProtectedRoute from "@/components/providers/protected-route";
import AgentSidebar, { type AgentView } from "@/components/reader/ReaderSidebar";
import MyTopicsSection from "@/components/reader/MyTopicsSection";

import {
  getPersonalizedArticles,
  updatePersonalizedArticleStatus,
  type PersonalizedArticleMatch,
  type PersonalizedFeedPagination,
  type PersonalizedArticleStatus,
} from "@/services/personalizedArticle.service";

const CARD = "rounded-xl border border-[#E2E1D9] bg-white";
const SECONDARY_BUTTON = "inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2E1D9] bg-white px-4 py-2.5 text-sm font-medium text-[#596575] transition hover:text-[#C62828] disabled:cursor-not-allowed disabled:opacity-50";
const PRIMARY_BUTTON = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#14243A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#243B59] disabled:cursor-not-allowed disabled:opacity-50";
const TEXT_LINK = "inline-flex items-center gap-1 text-sm font-semibold text-[#C62828] hover:underline";
const STATUS_FILTERS = ["all", "unread", "read", "dismissed"] as const;

type StatusFilter = (typeof STATUS_FILTERS)[number];

function includesQuery(query: string, ...values: string[]) {
  const needle = query.trim().toLowerCase();
  return !needle || values.some((value) => value.toLowerCase().includes(needle));
}

function EmptyState({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Activity;
  title: string;
  text: string;
}) {
  return (
    <div className="flex min-h-55 flex-col items-center justify-center rounded-lg border border-dashed border-[#D5D8DE] bg-[#FAFAF8] p-6 text-center">
      <Icon size={32} className="text-[#9299A3]" />
      <h4 className="mt-4 font-serif text-lg font-bold text-[#14243A]">{title}</h4>
      <p className="mt-2 max-w-md text-sm leading-6 text-[#737B87]">{text}</p>
    </div>
  );
}

function PersonalizedStoriesView({
  articles,
  pagination,
  loading,
  error,
  actionError,
  updatingIds,
  page,
  search,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  onPageChange,
  onRetry,
  onStatusChange,
}: {
  articles: PersonalizedArticleMatch[];
  pagination: PersonalizedFeedPagination | null;
  loading: boolean;
  error: string | null;
  actionError: string | null;
  updatingIds: Set<string>;
  page: number;
  search: string;
  statusFilter: StatusFilter;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: StatusFilter) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onStatusChange: (matchId: string, status: PersonalizedArticleStatus) => Promise<boolean>;
}) {
  const router = useRouter();

  const counts = {
    all: articles.length,
    unread: articles.filter((match) => match.status === "unread").length,
    read: articles.filter((match) => match.status === "read").length,
    dismissed: articles.filter((match) => match.status === "dismissed").length,
  };

  const filtered = articles.filter((match) => {
    const article = match.article;
    const category = typeof article.category === "string" ? article.category : article.category?.name ?? "";
    const source = typeof article.source === "string" ? article.source : article.source?.name ?? "";

    const matchesStatus = statusFilter === "all" || match.status === statusFilter;

    const matchesSearch = includesQuery(
      search,
      article.title ?? "",
      article.description ?? "",
      category,
      source,
      ...(article.tags ?? []),
      ...(match.matchedTopics ?? []).map((topic) => topic.topic)
    );

    return matchesStatus && matchesSearch;
  });

  const handleInternalArticleClick = async (
    event: React.MouseEvent<HTMLAnchorElement>,
    match: PersonalizedArticleMatch,
    href: string
  ) => {
    if (match.status === "read") return;

    event.preventDefault();
    const updated = await onStatusChange(match._id, "read");
    if (updated) router.push(href);
  };

  return (
    <div className="space-y-5">
      <section className={`${CARD} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-[#C62828]" />
              <h2 className="font-serif text-xl font-bold text-[#14243A]">Stories for you</h2>
            </div>
            <p className="mt-1 text-sm text-[#737B87]">Articles matched to your active topics and interests.</p>
          </div>
          <button type="button" onClick={onRetry} disabled={loading} className={SECONDARY_BUTTON}>
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </section>

      <div className="relative">
        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9299A3]" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search your personalized stories..."
          className="w-full rounded-lg border border-[#E2E1D9] bg-white py-2.5 pl-10 pr-4 text-sm text-[#14243A] outline-none placeholder:text-[#9299A3] focus:border-[#14243A]"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => onStatusFilterChange(filter)}
            className={`rounded-lg border px-3 py-2 text-sm font-medium capitalize transition ${
              statusFilter === filter
                ? "border-[#14243A] bg-[#14243A] text-white"
                : "border-[#E2E1D9] bg-white text-[#596575] hover:border-[#14243A]"
            }`}
          >
            {filter === "all" ? "All" : filter} ({counts[filter]})
          </button>
        ))}
      </div>

      {actionError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="space-y-3" role="status" aria-live="polite">
          {[1, 2, 3].map((item) => (
            <div key={item} className={`${CARD} animate-pulse p-5`}>
              <div className="h-4 w-2/3 rounded bg-[#F1EFE8]" />
              <div className="mt-3 h-3 w-full rounded bg-[#F1EFE8]" />
              <div className="mt-2 h-3 w-4/5 rounded bg-[#F1EFE8]" />
            </div>
          ))}
          <p className="text-center text-sm text-[#737B87]">Loading your personalized stories...</p>
        </div>
      ) : error ? (
        <section className={`${CARD} p-6`}>
          <EmptyState icon={AlertTriangle} title="Couldn't load your stories" text={error} />
          <div className="mt-4 text-center">
            <button type="button" onClick={onRetry} className={PRIMARY_BUTTON}>
              <RefreshCw size={15} /> Try again
            </button>
          </div>
        </section>
      ) : filtered.length === 0 ? (
        <section className={`${CARD} p-6`}>
          <EmptyState
            icon={Activity}
            title={search ? "No matching stories" : `No ${statusFilter === "all" ? "personalized" : statusFilter} stories`}
            text={
              search
                ? "Try a different search term."
                : statusFilter === "dismissed"
                  ? "Dismissed articles will appear here."
                  : "Add or activate topics in My Topics. Matching articles will appear here when available."
            }
          />
        </section>
      ) : (
        <div className="space-y-3">
          {filtered.map((match) => {
            const article = match.article;
            const category = typeof article.category === "string" ? article.category : article.category?.name;
            const source = typeof article.source === "string" ? article.source : article.source?.name;
            const published = article.publishedAt
              ? new Date(article.publishedAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : null;

            const href = article.articleUrl || (article.slug ? `/news/${article.slug}` : null);
            const isUpdating = updatingIds.has(match._id);

            return (
              <article key={match._id} className={`${CARD} overflow-hidden p-5 sm:p-6`}>
                <div className="flex flex-wrap items-center gap-2">
                  {category && (
                    <span className="rounded-full bg-[#F7F5F0] px-2.5 py-1 text-xs font-semibold text-[#596575]">{category}</span>
                  )}
                  {source && <span className="text-xs text-[#737B87]">{source}</span>}
                  {published && <span className="text-xs text-[#9299A3]">· {published}</span>}
                  <span className="ml-auto rounded-full bg-[#ECF7EF] px-2.5 py-1 text-xs font-semibold text-[#2F6B3C]">
                    {Math.round(match.relevanceScore)}% match
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-xl font-bold leading-snug text-[#14243A]">{article.title}</h3>

                {article.description && (
                  <p className="mt-2 text-sm leading-6 text-[#596575]">{article.description}</p>
                )}

                {match.matchReason && (
                  <p className="mt-3 text-sm leading-6 text-[#737B87]">
                    <span className="font-semibold text-[#14243A]">Why this matched: </span>
                    {match.matchReason}
                  </p>
                )}

                {!!match.matchedTopics?.length && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {match.matchedTopics.map((topic) => (
                      <span key={topic.topicId} className="rounded-full border border-[#E2E1D9] px-2.5 py-1 text-xs text-[#596575]">
                        {topic.topic}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className={`text-xs font-semibold capitalize ${
                    match.status === "read"
                      ? "text-green-700"
                      : match.status === "dismissed"
                        ? "text-red-600"
                        : "text-[#9299A3]"
                  }`}>
                    {match.status}
                  </span>

                  <div className="flex flex-wrap items-center gap-3">
                    {href && (
                      article.articleUrl ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            if (match.status !== "read") void onStatusChange(match._id, "read");
                          }}
                          className={TEXT_LINK}
                        >
                          Read article <ArrowRight size={15} />
                        </a>
                      ) : (
                        <Link
                          href={href}
                          onClick={(event) => handleInternalArticleClick(event, match, href)}
                          className={TEXT_LINK}
                        >
                          Read article <ArrowRight size={15} />
                        </Link>
                      )
                    )}

                    {match.status === "unread" && (
                      <>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => void onStatusChange(match._id, "read")}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 hover:underline disabled:opacity-50"
                        >
                          <Check size={14} /> Mark read
                        </button>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => void onStatusChange(match._id, "dismissed")}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
                        >
                          <X size={14} /> Dismiss
                        </button>
                      </>
                    )}

                    {match.status === "read" && (
                      <>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => void onStatusChange(match._id, "unread")}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#596575] hover:underline disabled:opacity-50"
                        >
                          <RotateCcw size={14} /> Mark unread
                        </button>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => void onStatusChange(match._id, "dismissed")}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
                        >
                          <X size={14} /> Dismiss
                        </button>
                      </>
                    )}

                    {match.status === "dismissed" && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => void onStatusChange(match._id, "unread")}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 hover:underline disabled:opacity-50"
                      >
                        <RotateCcw size={14} /> Restore
                      </button>
                    )}

                    {isUpdating && <RefreshCw size={14} className="animate-spin text-[#9299A3]" />}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && !loading && !error && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#737B87]">
            Page {pagination.page} of {pagination.totalPages} · {pagination.total} stories
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!pagination.hasPreviousPage}
              onClick={() => onPageChange(page - 1)}
              className={SECONDARY_BUTTON}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!pagination.hasNextPage}
              onClick={() => onPageChange(page + 1)}
              className={SECONDARY_BUTTON}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PersonalizedPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const logout = useAuthStore((state) => state.logout);

  const [view, setView] = useState<AgentView>("stories");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [articles, setArticles] = useState<PersonalizedArticleMatch[]>([]);
  const [pagination, setPagination] = useState<PersonalizedFeedPagination | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTopicCount, setActiveTopicCount] = useState(0);
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (view !== "stories") return;
    let cancelled = false;

    const fetchFeed = async () => {
      if (!accessToken) {
        setLoading(false);
        setError("Your session is unavailable. Please sign in again.");
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const result = await getPersonalizedArticles(accessToken, { page, limit: 10 });
        if (cancelled) return;
        setArticles(result.articles);
        setPagination(result.pagination);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load personalized stories.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void fetchFeed();
    return () => {
      cancelled = true;
    };
  }, [view, accessToken, page, refreshKey]);

  const handleStatusChange = async (
    matchId: string,
    nextStatus: PersonalizedArticleStatus
  ): Promise<boolean> => {
    if (!accessToken) {
      setActionError("Your session is unavailable. Please sign in again.");
      return false;
    }

    const currentMatch = articles.find((match) => match._id === matchId);
    if (!currentMatch) return false;
    if (currentMatch.status === nextStatus) return true;
    if (updatingIds.has(matchId)) return false;

    setActionError(null);
    setUpdatingIds((current) => new Set(current).add(matchId));

    setArticles((current) =>
      current.map((match) =>
        match._id === matchId ? { ...match, status: nextStatus } : match
      )
    );

    try {
      const updated = await updatePersonalizedArticleStatus(accessToken, matchId, nextStatus);

      setArticles((current) =>
        current.map((match) =>
          match._id === matchId ? { ...match, status: updated.status } : match
        )
      );

      return true;
    } catch (err) {
      setArticles((current) =>
        current.map((match) =>
          match._id === matchId ? { ...match, status: currentMatch.status } : match
        )
      );

      setActionError(
        err instanceof Error ? err.message : "Unable to update article status. Please try again."
      );
      return false;
    } finally {
      setUpdatingIds((current) => {
        const next = new Set(current);
        next.delete(matchId);
        return next;
      });
    }
  };

  const changeView = (next: AgentView) => {
    setView(next);
    setSearch("");
    setStatusFilter("all");
    setIsSidebarOpen(false);
    setActionError(null);
    if (next === "stories") setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || (pagination && nextPage > pagination.totalPages)) return;
    setPage(nextPage);
  };

  const retryPersonalizedFeed = () => setRefreshKey((current) => current + 1);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  if (!user) return null;

  return (
    <ProtectedRoute allowedRoles={["reader"]}>
      <div className="flex min-h-dvh bg-[#F7F5F0]">
        {isSidebarOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          />
        )}

        <AgentSidebar
          user={user}
          activeView={view}
          unreadAlerts={0}
          activeTopics={activeTopicCount}
          isOpen={isSidebarOpen}
          onViewChange={changeView}
          onClose={() => setIsSidebarOpen(false)}
          onLogout={handleLogout}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
              <div className="mb-6">
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(true)}
                  className={`${SECONDARY_BUTTON} lg:hidden`}
                >
                  Open menu
                </button>
              </div>

              {view === "stories" && (
                <PersonalizedStoriesView
                  articles={articles}
                  pagination={pagination}
                  loading={loading}
                  error={error}
                  actionError={actionError}
                  updatingIds={updatingIds}
                  page={page}
                  search={search}
                  statusFilter={statusFilter}
                  onSearchChange={setSearch}
                  onStatusFilterChange={setStatusFilter}
                  onPageChange={handlePageChange}
                  onRetry={retryPersonalizedFeed}
                  onStatusChange={handleStatusChange}
                />
              )}

              {view === "topics" && (
                <MyTopicsSection onActiveCountChange={setActiveTopicCount} />
              )}
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
