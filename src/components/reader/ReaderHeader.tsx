"use client";

import { Bell, Menu, Search } from "lucide-react";
import type { AuthUser } from "@/store/auth.store";
import type { AgentView } from "./ReaderSidebar";

interface AgentHeaderProps {
  user: AuthUser;
  activeView: AgentView;
  unreadAlerts: number;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onMenuClick: () => void;
  onAlertsClick: () => void;
}

const VIEW_TITLES: Record<AgentView, string> = {
  briefing: "AI Briefing",
  stories: "Developing Stories",
  topics: "My Topics",
  alerts: "News Alerts",
};

const SEARCH_PLACEHOLDERS: Record<AgentView, string> = {
  briefing: "Search the briefing...",
  stories: "Search stories...",
  topics: "Search topics...",
  alerts: "Search alerts...",
};

export default function AgentHeader({
  user,
  activeView,
  unreadAlerts,
  searchValue,
  onSearchChange,
  onMenuClick,
  onAlertsClick,
}: AgentHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#E2E1D9] bg-[#F7F5F0]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">

      {/* Page title */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-[#14243A] hover:bg-white lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <p className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9299A3] sm:block">
            News Intelligence
          </p>

          <h1 className="font-serif text-xl font-bold text-[#14243A] sm:text-2xl">
            {VIEW_TITLES[activeView]}
          </h1>
        </div>
      </div>

      {/* Search, alerts and profile */}
      <div className="flex items-center gap-2 sm:gap-4">

        {/* Search within the current view */}
        <div className="hidden items-center gap-2 rounded-lg border border-[#E2E1D9] bg-white px-3 py-2.5 md:flex">
          <Search size={16} className="text-[#9299A3]" />

          <input
            type="search"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={SEARCH_PLACEHOLDERS[activeView]}
            aria-label={SEARCH_PLACEHOLDERS[activeView]}
            className="w-40 bg-transparent text-sm text-[#14243A] outline-none placeholder:text-[#A0A6AE] lg:w-52"
          />
        </div>

        {/* Unread alerts */}
        <button
          type="button"
          onClick={onAlertsClick}
          aria-label={
            unreadAlerts > 0
              ? `News alerts, ${unreadAlerts} unread`
              : "News alerts"
          }
          className="relative rounded-lg border border-[#E2E1D9] bg-white p-2.5 text-[#596575] transition hover:text-[#C62828]"
        >
          <Bell size={18} />

          {unreadAlerts > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#C62828] px-1 text-[10px] font-semibold leading-none text-white">
              {unreadAlerts}
            </span>
          )}
        </button>

        {/* User profile */}
        <div className="flex items-center gap-2 border-l border-[#E2E1D9] pl-3 sm:pl-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#14243A] text-sm font-semibold text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div className="hidden sm:block">
            <p className="max-w-32 truncate text-sm font-semibold text-[#14243A]">
              {user.name}
            </p>

            <p className="text-xs capitalize text-[#737B87]">{user.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}