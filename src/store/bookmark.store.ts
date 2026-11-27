
import { create } from "zustand";
import { useAuthStore } from "@/store/auth.store";
import {
  addBookmark as addBookmarkApi,
  removeBookmark as removeBookmarkApi,
  getUserBookmarks,
  getBookmarkStatus,
} from "@/services/bookmark.service";
import type {
  Bookmark,
  BookmarkPagination,
} from "@/services/bookmark.service";

interface BookmarkState {
  bookmarks: Bookmark[];
  bookmarkedArticleIds: string[];
  pagination: BookmarkPagination | null;
  isLoading: boolean;
  error: string | null;

  fetchBookmarks: (page?: number, limit?: number) => Promise<void>;
  toggleBookmark: (articleId: string) => Promise<boolean>;
  checkBookmarkStatus: (articleId: string) => Promise<boolean>;
  clearBookmarks: () => void;
}

export const useBookmarkStore = create<BookmarkState>((set, get) => ({
  bookmarks: [],
  bookmarkedArticleIds: [],
  pagination: null,
  isLoading: false,
  error: null,

  fetchBookmarks: async (page = 1, limit = 10) => {
    const token = useAuthStore.getState().accessToken;

    if (!token) {
      set({
        bookmarks: [],
        bookmarkedArticleIds: [],
        pagination: null,
        error: "Please log in to view your saved articles.",
      });
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const result = await getUserBookmarks(token, page, limit);

      set({
        bookmarks: result.bookmarks,
        bookmarkedArticleIds: result.bookmarks.map(
          (bookmark) => bookmark.article._id
        ),
        pagination: result.pagination,
        isLoading: false,
      });
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch saved articles.",
        isLoading: false,
      });
    }
  },

  toggleBookmark: async (articleId) => {
    const token = useAuthStore.getState().accessToken;

    if (!token) {
      set({ error: "Please log in to save articles." });
      return false;
    }

    const isCurrentlyBookmarked =
      get().bookmarkedArticleIds.includes(articleId);

    // Optimistic UI update
    set((state) => ({
      bookmarkedArticleIds: isCurrentlyBookmarked
        ? state.bookmarkedArticleIds.filter((id) => id !== articleId)
        : [...state.bookmarkedArticleIds, articleId],
      error: null,
    }));

    try {
      if (isCurrentlyBookmarked) {
        await removeBookmarkApi(articleId, token);

        set((state) => ({
          bookmarks: state.bookmarks.filter(
            (bookmark) => bookmark.article._id !== articleId
          ),
        }));

        return false;
      }

      const bookmark = await addBookmarkApi(articleId, token);

      set((state) => ({
        bookmarks: [
          bookmark,
          ...state.bookmarks.filter(
            (item) => item.article._id !== articleId
          ),
        ],
      }));

      return true;
    } catch (error) {
      // Roll back optimistic update
      set((state) => ({
        bookmarkedArticleIds: isCurrentlyBookmarked
          ? [...state.bookmarkedArticleIds, articleId]
          : state.bookmarkedArticleIds.filter((id) => id !== articleId),
        error:
          error instanceof Error
            ? error.message
            : "Failed to update bookmark.",
      }));

      throw error;
    }
  },

  checkBookmarkStatus: async (articleId) => {
    const token = useAuthStore.getState().accessToken;

    if (!token) return false;

    try {
      const isBookmarked = await getBookmarkStatus(articleId, token);

      set((state) => ({
        bookmarkedArticleIds: isBookmarked
          ? Array.from(new Set([...state.bookmarkedArticleIds, articleId]))
          : state.bookmarkedArticleIds.filter((id) => id !== articleId),
      }));

      return isBookmarked;
    } catch {
      return false;
    }
  },

  clearBookmarks: () =>
    set({
      bookmarks: [],
      bookmarkedArticleIds: [],
      pagination: null,
      isLoading: false,
      error: null,
    }),
}));
