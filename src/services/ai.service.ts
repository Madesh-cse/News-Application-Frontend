import type {ExplanationLevel,EntityExtractionResponse,NewsClassificationResponse,NewsSentimentResponse,MultilingualNewsResponse,AILanguage,NewsExplanation,} from "@/types/ai.types";
import type { ApiResponse } from "@/types/article.types";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api/v1";

// Common authenticated request handler
async function aiRequest<T>(endpoint: string,token: string,body?: Record<string, unknown>): Promise<T> {
  if (!token) {
    throw new Error("Authentication required. Please sign in.");
  }
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Unable to process the AI request."
    );
  }
  return result as T;
}

// 1. AI News Explanation
export const explainArticle = (articleId: string,token: string,level: ExplanationLevel) =>
  aiRequest<ApiResponse<NewsExplanation>>(
    `/ai/articles/${articleId}/explain`,
    token,
    { level }
  );


//Named Entity Extraction
export const extractArticleEntities = (articleId: string,token: string) =>
  aiRequest<ApiResponse<EntityExtractionResponse>>(`/ai/articles/${articleId}/entities`, token);

//News Classification
export const classifyArticle = (articleId: string,token: string) =>
  aiRequest<ApiResponse<NewsClassificationResponse>>(`/ai/articles/${articleId}/classify`,token);

//Sentiment Analysis
export const analyzeArticleSentiment = (articleId: string,token: string) =>
  aiRequest<ApiResponse<NewsSentimentResponse>>(`/ai/articles/${articleId}/sentiment`,token);

//Multilingual Translation
export const translateArticle = (articleId: string,token: string,source_language: AILanguage,target_language: AILanguage
) =>
  aiRequest<ApiResponse<MultilingualNewsResponse>>(
    `/ai/articles/${articleId}/multilingual`,
    token,
    { source_language, target_language }
  );
