
import { create } from "zustand";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  profileImage: string | null;
  role: "admin" | "editor" | "reader";
  status: "active" | "blocked";
  createdAt?: string;
  updatedAt?: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;

  setAuth: (user: AuthUser, accessToken: string) => void;
  clearAuth: () => void;
  initializeAuth: () => void;
  logout: () => Promise<void>;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:5000/api/v1";

const clearSession = () => {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("user");
  }
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isInitialized: false,

  // Save user and token after successful login.
  setAuth: (user, accessToken) => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("accessToken", accessToken);
      sessionStorage.setItem("user", JSON.stringify(user));
    }

    set({
      user,
      accessToken,
      isAuthenticated: true,
      isInitialized: true,
    });
  },

  // Restore the session when the application loads.
  initializeAuth: () => {
    if (typeof window === "undefined") return;

    const accessToken = sessionStorage.getItem("accessToken");
    const storedUser = sessionStorage.getItem("user");

    if (!accessToken || !storedUser) {
      clearSession();
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isInitialized: true,
      });
      return;
    }

    try {
      const user = JSON.parse(storedUser) as AuthUser;

      set({
        user,
        accessToken,
        isAuthenticated: true,
        isInitialized: true,
      });
    } catch {
      clearSession();
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isInitialized: true,
      });
    }
  },

  // Revoke the token through the backend and clear local state.
  logout: async () => {
    const accessToken = get().accessToken;

    try {
      if (accessToken) {
        const response = await fetch(`${API_URL}/auth/logout`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (!response.ok) {
          throw new Error("Server logout failed. Please try again.");
        }
      }
    } finally {
      get().clearAuth();

      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isInitialized: true,
      });
    }
  },

  clearAuth: () => {
  clearSession();
  set({
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isInitialized: true,
  });
},
}));
