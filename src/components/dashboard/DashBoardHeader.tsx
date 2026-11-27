
"use client";

import {Menu,Search,Bell,} from "lucide-react";
import type { AuthUser } from "@/store/auth.store";

interface DashboardHeaderProps {
  user: AuthUser;
  onMenuClick: () => void;
}

export default function DashboardHeader({
  user,
  onMenuClick,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#E2E1D9] bg-[#F7F5F0]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-[#14243A] hover:bg-white lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div>
          <p className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9299A3] sm:block">
            Editorial Workspace
          </p>

          <h1 className="font-serif text-xl font-bold text-[#14243A] sm:text-2xl">
            Dashboard Overview
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Search */}
        <div className="hidden items-center gap-2 rounded-lg border border-[#E2E1D9] bg-white px-3 py-2.5 md:flex">
          <Search size={16} className="text-[#9299A3]" />
          <input
            type="search"
            placeholder="Search dashboard..."
            aria-label="Search dashboard"
            className="w-40 bg-transparent text-sm text-[#14243A] outline-none placeholder:text-[#A0A6AE] lg:w-52"
          />
          <span className="rounded border border-[#E2E1D9] px-1.5 py-0.5 text-[10px] text-[#9299A3]">
            ⌘ K
          </span>
        </div>

        {/* Notifications placeholder */}
        <button
          type="button"
          aria-label="Notifications (coming soon)"
          title="Notifications coming soon"
          className="relative rounded-lg border border-[#E2E1D9] bg-white p-2.5 text-[#596575] transition hover:text-[#C62828]"
        >
          <Bell size={18} />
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
            <p className="text-xs capitalize text-[#737B87]">
              {user.role}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
