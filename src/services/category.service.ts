import type {
  ArticleCategory,
  ApiResponse,
} from "@/types/article.types";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export async function getCategories(): Promise<ArticleCategory[]> {
  console.log("[Category API URL]:", API_URL);

  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const url = `${API_URL}/categories`;
  console.log("[Category Request]:", url);

  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  console.log("[Category Response Status]:", response.status);

  if (!response.ok) {
    throw new Error(
      `Category API failed: ${response.status} ${response.statusText}`
    );
  }

  const result: ApiResponse<ArticleCategory[]> = await response.json();

  console.log("[Category API Response]:", result);

  if (!Array.isArray(result.data)) {
    throw new Error("Category API response data is not an array");
  }

  return result.data;
}