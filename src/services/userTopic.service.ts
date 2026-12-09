import type {UserTopic, CreateUserTopicInput, UpdateUserTopicInput, UpdateUserTopicStatusInput,} from "@/types/userTopic.types";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

function getApiUrl(endpoint: string): string {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
  }

  return `${API_URL.replace(/\/$/, "")}${endpoint}`;
}

async function authenticatedRequest<T>(endpoint: string,token: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(getApiUrl(endpoint), {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "User topic request failed.");
  }

  return result.data as T;
}

// Get all topics belonging to the authenticated reader.
export const getUserTopics = (token: string) =>
  authenticatedRequest<UserTopic[]>("/user-topics", token);

// Create a new topic.
export const createUserTopic = (
  token: string,
  data: CreateUserTopicInput
) =>
  authenticatedRequest<UserTopic>("/user-topics", token, {
    method: "POST",
    body: JSON.stringify(data),
  });

// Update topic name or keywords.
export const updateUserTopic = (
  token: string,
  topicId: string,
  data: UpdateUserTopicInput
) =>
  authenticatedRequest<UserTopic>(
    `/user-topics/${topicId}`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );

// Activate or deactivate a topic.
export const updateUserTopicStatus = (token: string,topicId: string,data: UpdateUserTopicStatusInput) =>
  authenticatedRequest<UserTopic>(
    `/user-topics/${topicId}/status`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );

// Delete a topic.
export const deleteUserTopic = (token: string,topicId: string) =>
  authenticatedRequest<null>(
    `/user-topics/${topicId}`,
    token,
    {
      method: "DELETE",
    }
  );
