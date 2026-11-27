
import type { Article } from "@/types/article.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export interface Bookmark {
  _id: string;
  user: string;
  article: Article;
  createdAt: string;
  updatedAt: string;
}

export interface BookmarkPagination {
  totalBookmarks: number;
  currentPage: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface BookmarkListResponse {
  bookmarks: Bookmark[];
  pagination: BookmarkPagination;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: BookmarkPagination;
}

function getApiUrl(endpoint: string): string {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
  }

  return `${API_BASE_URL.replace(/\/$/, "")}${endpoint}`;
}

// Shared authenticated request handler
async function bookmarkRequest<T>(
  endpoint: string,
  token: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const response = await fetch(getApiUrl(endpoint), {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
    cache: "no-store",
  });

  const result: ApiResponse<T> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Bookmark request failed."
    );
  }

  return result;
}

// Add bookmark
export async function addBookmark(
  articleId: string,
  token: string
): Promise<Bookmark> {
  const result = await bookmarkRequest<Bookmark>(
    `/bookmarks/${encodeURIComponent(articleId)}`,
    token,
    {
      method: "POST",
    }
  );

  return result.data;
}

// Remove bookmark
export async function removeBookmark(
  articleId: string,
  token: string
): Promise<void> {
  await bookmarkRequest<unknown>(
    `/bookmarks/${encodeURIComponent(articleId)}`,
    token,
    {
      method: "DELETE",
    }
  );
}

// Get user's saved articles
export async function getUserBookmarks(
  token: string,
  page = 1,
  limit = 10
): Promise<BookmarkListResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const result = await bookmarkRequest<Bookmark[]>(
    `/bookmarks?${params.toString()}`,
    token
  );

  return {
    bookmarks: result.data,
    pagination: result.pagination!,
  };
}

// Check bookmark status
export async function getBookmarkStatus(
  articleId: string,
  token: string
): Promise<boolean> {
  const result = await bookmarkRequest<{
    isBookmarked: boolean;
  }>(
    `/bookmarks/${encodeURIComponent(articleId)}/status`,
    token
  );

  return result.data.isBookmarked;
}
