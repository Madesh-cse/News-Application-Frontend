
export interface ArticleSource {
  _id: string;
  name: string;
  websiteUrl: string;
  description: string;
  logo: string | null;
}

interface SourcesApiResponse {
  success: boolean;
  count: number;
  data: ArticleSource[];
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export async function getSources(): Promise<ArticleSource[]> {
  if (!API_BASE_URL) {
    throw new Error("API base URL is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}/sources`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const result: SourcesApiResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error("Failed to fetch news sources.");
  }

  return result.data;
}
