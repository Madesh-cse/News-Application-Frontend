
"use client";

import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, LoaderCircle } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { useBookmarkStore } from "@/store/bookmark.store";

interface BookmarkButtonProps {
  articleId: string;
  className?: string;
}

export default function BookmarkButton({
  articleId,
  className = "",
}: BookmarkButtonProps) {
  const accessToken = useAuthStore((state) => state.accessToken);

  const bookmarkedArticleIds = useBookmarkStore(
    (state) => state.bookmarkedArticleIds
  );
  const toggleBookmark = useBookmarkStore(
    (state) => state.toggleBookmark
  );
  const checkBookmarkStatus = useBookmarkStore(
    (state) => state.checkBookmarkStatus
  );

  const [isLoading, setIsLoading] = useState(false);

  const isBookmarked = bookmarkedArticleIds.includes(articleId);

  useEffect(() => {
    if (accessToken && articleId) {
      checkBookmarkStatus(articleId);
    }
  }, [accessToken, articleId, checkBookmarkStatus]);

  const handleToggle = async (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (!accessToken) {
      // Replace this with your login route if it differs.
      window.location.href = "/login";
      return;
    }

    if (isLoading) return;

    setIsLoading(true);

    try {
      await toggleBookmark(articleId);
    } catch (error) {
      console.error("Bookmark action failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading}
      aria-label={
        isBookmarked ? "Remove saved article" : "Save article"
      }
      aria-pressed={isBookmarked}
      title={isBookmarked ? "Remove from saved articles" : "Save article"}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E1D9] bg-[#F7F5F0] text-[#14243A] shadow-sm transition hover:border-[#C62828] hover:text-[#C62828] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {isLoading ? (
        <LoaderCircle size={18} className="animate-spin" />
      ) : isBookmarked ? (
        <BookmarkCheck
          size={18}
          className="fill-[#C62828] text-[#C62828]"
        />
      ) : (
        <Bookmark size={18} />
      )}
    </button>
  );
}
