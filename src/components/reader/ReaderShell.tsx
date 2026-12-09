
"use client";

import { useCallback, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuthStore } from "@/store/auth.store";

import AgentHeader from "./ReaderHeader";
import AgentSidebar, { type AgentView } from "./ReaderSidebar";

interface ReaderShellProps {
  children: React.ReactNode;
}

const VIEW_ROUTES: Record<AgentView, string> = {
  briefing: "/personalized/briefing",
  stories: "/personalized/stories",
  topics: "/personalized/topics",
  alerts: "/personalized/alerts",
};

const ROUTE_VIEWS: Record<string, AgentView> = {
  "/personalized": "briefing",
  "/personalized/briefing": "briefing",
  "/personalized/stories": "stories",
  "/personalized/topics": "topics",
  "/personalized/alerts": "alerts",
};

export default function ReaderShell({ children }: ReaderShellProps) {
  const router = useRouter();
  const pathname = usePathname();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  // Temporary values until the dashboard APIs are connected.
  // Replace these with API response data later.
  const [unreadAlerts] = useState(0);
  const [activeTopics] = useState(0);

  const activeView: AgentView =
    ROUTE_VIEWS[pathname] ?? "briefing";

  const handleViewChange = useCallback(
    (view: AgentView) => {
      const route = VIEW_ROUTES[view];

      if (route) {
        router.push(route);
      }

      setSearchValue("");
    },
    [router]
  );

  const handleAlertsClick = useCallback(() => {
    router.push("/personalized/alerts");
  }, [router]);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Reader logout failed:", error);
    }
  }, [logout, router]);

  if (!user) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-[#F7F5F0]">
      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#14243A]/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <AgentSidebar
        user={user}
        activeView={activeView}
        unreadAlerts={unreadAlerts}
        activeTopics={activeTopics}
        isOpen={isSidebarOpen}
        onViewChange={handleViewChange}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
      />

      {/* Main dashboard */}
      <div className="flex min-w-0 flex-1 flex-col">
        <AgentHeader
          user={user}
          activeView={activeView}
          unreadAlerts={unreadAlerts}
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          onMenuClick={() => setIsSidebarOpen(true)}
          onAlertsClick={handleAlertsClick}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
