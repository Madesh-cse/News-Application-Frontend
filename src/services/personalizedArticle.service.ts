export interface MatchedTopic {
  topicId: string;
  topic: string;
}

export interface PersonalizedArticle {
  _id: string;
  title: string;
  slug?: string;
  description?: string;
  content?: string;
  coverImage?: string;
  author?: string;
  category?: string | { _id: string; name: string };
  source?: string | { _id: string; name: string };
  publishedAt?: string;
  articleUrl?: string;
  tags?: string[];
}

export interface PersonalizedArticleMatch {
  _id: string;
  article: PersonalizedArticle;
  matchedTopics: MatchedTopic[];
  relevanceScore: number;
  matchReason: string;
  status: "unread" | "read" | "dismissed";
  matchedAt: string;
}

export interface PersonalizedFeedPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface PersonalizedFeedApiResponse {
  success: boolean;
  message?: string;
  data: PersonalizedArticleMatch[];
  pagination: PersonalizedFeedPagination;
}

export async function getPersonalizedArticles(
  token: string,
  options: { page?: number; limit?: number } = {},
): Promise<{ articles: PersonalizedArticleMatch[]; pagination: PersonalizedFeedPagination }> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");

  const params = new URLSearchParams({
    page: String(options.page ?? 1),
    limit: String(options.limit ?? 10),
  });

  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/articles/personalized?${params.toString()}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const result = (await response.json()) as PersonalizedFeedApiResponse;
  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load personalized articles.");
  }

  return {
    articles: Array.isArray(result.data) ? result.data : [],
    pagination: result.pagination,
  };
}


export type PersonalizedArticleStatus = "unread" | "read" | "dismissed";

interface UpdatePersonalizedArticleStatusResponse {
  success: boolean;
  message?: string;
  data: PersonalizedArticleMatch;
}

export async function updatePersonalizedArticleStatus(token: string,matchId: string,status: PersonalizedArticleStatus,): Promise<PersonalizedArticleMatch> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
  }

  const response = await fetch(
    `${baseUrl.replace(/\/$/, "")}/articles/personalized/${matchId}/status`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
      cache: "no-store",
    },
  );

  const result =
    (await response.json()) as UpdatePersonalizedArticleStatusResponse;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to update personalized article status.",
    );
  }

  return result.data;
}

