
const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

function getApiUrl(endpoint: string): string {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
  }

  return `${API_URL.replace(/\/$/, "")}${endpoint}`;
}

async function authenticatedRequest<T>(
  endpoint: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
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
    throw new Error(result.message || "Request failed.");
  }

  return result.data as T;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  profileImage: string | null;
  role: "admin" | "editor" | "reader";
  status: "active" | "blocked";
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateProfileInput {
  name?: string;
  profileImage?: string | null;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const getCurrentUser = (token: string) =>
  authenticatedRequest<UserProfile>("/auth/me", token);

export const updateUserProfile = (
  token: string,
  data: UpdateProfileInput
) =>
  authenticatedRequest<UserProfile>("/auth/me", token, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const changeUserPassword = (
  token: string,
  data: ChangePasswordInput
) =>
  authenticatedRequest<null>("/auth/change-password", token, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
