
import type { Article, ApiResponse } from "@/types/article.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export interface ArticlePagination {
  totalArticles: number;
  currentPage: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ArticleDiscoveryResponse {
  articles: Article[];
  pagination: ArticlePagination;
}

export interface RegionalNewsFilters {
  page?: number;
  limit?: number;
  topic?:
    | "politics"
    | "government"
    | "crime"
    | "education"
    | "business"
    | "infrastructure"
    | "other";
  language?: "en" | "ta";
  sort?: "latest" | "importance";
}

export interface ArticleFilters {
  page?: number;
  limit?: number;
  category?: string;
  source?: string;
  q?: string;
  from?: string;
  to?: string;
  sort?: "newest" | "oldest" | "popular" | "leastPopular";
}

function getApiUrl(endpoint: string): string {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
  }

  return `${API_BASE_URL.replace(/\/$/, "")}${endpoint}`;
}

async function fetchArticles(endpoint: string): Promise<Article[]> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
  }

  const response = await fetch(`${API_BASE_URL.replace(/\/$/, "")}${endpoint}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  const result: ApiResponse<Article[]> = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to fetch articles."
    );
  }

  return result.data;
}

export async function getLatestArticles(): Promise<Article[]> {
  return fetchArticles("/articles/latest");
}

export async function getFeaturedArticles(): Promise<Article[]> {
  return fetchArticles("/articles/featured");
}

export async function getTrendingArticles(): Promise<Article[]> {
  return fetchArticles("/articles/trending");
}

// Paginated articles with search and filters

export async function getArticlesByFilters(
  filters: ArticleFilters = {}
): Promise<ArticleDiscoveryResponse> {
  const params = new URLSearchParams();

  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 9));

  if (filters.category) {
    params.set("category", filters.category);
  }

  if (filters.source) {
    params.set("source", filters.source);
  }

  if (filters.q?.trim()) {
    params.set("q", filters.q.trim());
  }

  if (filters.from) {
    params.set("from", filters.from);
  }

  if (filters.to) {
    params.set("to", filters.to);
  }

  if (filters.sort) {
    params.set("sort", filters.sort);
  }

  const response = await fetch(
    getApiUrl(`/articles?${params.toString()}`),
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to fetch articles."
    );
  }

  return {
    articles: result.data,
    pagination: result.pagination,
  };
}



export async function getArticleBySlug(slug: string): Promise<Article | null> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
  }
  const response = await fetch(`${API_BASE_URL.replace(/\/$/, "")}/articles/slug/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );
  if (response.status === 404) {
    return null;
  }
  const result: ApiResponse<Article> = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to fetch article."
    );
  }
  return result.data;
}

// Tamil Nadu Regional News

export async function getTamilNaduNews(filters: RegionalNewsFilters = {}): Promise<ArticleDiscoveryResponse> {
  const params = new URLSearchParams();
  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 10));
  params.set("sort", filters.sort ?? "latest");

  if (filters.topic) {
    params.set("topic", filters.topic);
  }

  if (filters.language) {
    params.set("language", filters.language);
  }

  const response = await fetch(
    getApiUrl(
      `/articles/regional/tamil-nadu?${params.toString()}`
    ),
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to fetch Tamil Nadu news."
    );
  }

  return {
    articles: result.data,
    pagination: result.pagination,
  };
}
