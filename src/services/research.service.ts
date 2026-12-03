
import type {AskResearchRequest, ResearchResponse,} from "@/types/research.types";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL ??"http://localhost:5000/api/v1";

// Submit an authenticated research request
export const askResearchQuestion = async (data: AskResearchRequest,token: string): Promise<ResearchResponse> => {
  if (!token) {
    throw new Error("Authentication required. Please sign in.");
  }
  const response = await fetch(`${API_URL}/research/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
      result.detail ||
      "Unable to complete your research request."
    );
  }

  return result as ResearchResponse;
};
