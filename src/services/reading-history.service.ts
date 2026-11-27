
import type {
  ReadingHistoryItem,
  ReadingHistoryResponse,
} from "@/types/reading-history.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

function getApiUrl(endpoint: string) {
  if (!API_BASE_URL) {
    throw new Error("API base URL is not configured.");
  }

  return `${API_BASE_URL.replace(/\/+$/, "")}${endpoint}`;
}

async function handleResponse<T>(
  response: Response,
): Promise<T> {
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Something went wrong.",
    );
  }

  return result.data as T;
}


export async function getReadingHistory(
  accessToken: string,
  page = 1,
  limit = 10,
): Promise<ReadingHistoryResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const response = await fetch(
    getApiUrl(`/reading-history?${params.toString()}`),
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to retrieve reading history.",
    );
  }

  return {
    history: result.data,
    pagination: result.pagination,
  };
}


export async function recordReadingHistory(
  accessToken: string,
  articleId: string,
): Promise<ReadingHistoryItem> {
  const response = await fetch(
    getApiUrl("/reading-history"),
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ articleId }),
    },
  );

  return handleResponse<ReadingHistoryItem>(response);
}
export async function removeReadingHistory(
  accessToken: string,
  articleId: string,
): Promise<{ deleted: boolean }> {
  const response = await fetch(
    getApiUrl(`/reading-history/${articleId}`),
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    },
  );

  return handleResponse<{ deleted: boolean }>(response);
}
export async function clearReadingHistory(
  accessToken: string,
): Promise<{ deletedCount: number }> {
  const response = await fetch(
    getApiUrl("/reading-history"),
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    },
  );

  return handleResponse<{ deletedCount: number }>(response);
}
