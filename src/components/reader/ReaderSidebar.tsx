"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { AuthUser } from "@/store/auth.store";
import {Activity,ArrowLeft,Bell,LogOut,Sparkles,Tags,X,} from "lucide-react";

export type AgentView = "briefing" | "stories" | "topics" | "alerts";

interface AgentNavItem {
  view: AgentView;
  label: string;
  icon: LucideIcon;
}

interface AgentSidebarProps {
  user: AuthUser;
  activeView: AgentView;
  unreadAlerts: number;
  activeTopics: number;
  isOpen: boolean;
  onViewChange: (view: AgentView) => void;
  onClose: () => void;
  onLogout: () => void;
}

const AGENT_NAV_ITEMS: AgentNavItem[] = [
  {
    view: "briefing",
    label: "AI Briefing",
    icon: Sparkles,
  },
  {
    view: "stories",
    label: "Developing Stories",
    icon: Activity,
  },
  {
    view: "topics",
    label: "My Topics",
    icon: Tags,
  },
  {
    view: "alerts",
    label: "News Alerts",
    icon: Bell,
  },
];

function SidebarBrand({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex h-20 shrink-0 items-center justify-between border-b border-[#E2E1D9] px-6">
      <Link href="/personalized" onClick={onClose}>
        <p className="font-serif text-xl font-bold tracking-tight text-[#14243A]">
          THE DAILY
          <span className="ml-1 text-[#C62828]">CHRONICLE</span>
        </p>

        <p className="mt-1 text-[9px] font-semibold tracking-[0.3em] text-[#737B87]">
          NEWS INTELLIGENCE
        </p>
      </Link>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close sidebar"
        className="rounded-lg p-2 text-[#737B87] transition hover:bg-[#F7F5F0] lg:hidden"
      >
        <X size={20} />
      </button>
    </div>
  );
}

function SidebarNavButton({
  item,
  isActive,
  badge,
  onClick,
}: {
  item: AgentNavItem;
  isActive: boolean;
  badge?: number;
  onClick: () => void;
}) {
  const Icon = item.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      className={`group flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition-all ${
        isActive
          ? "bg-[#FCEEEE] text-[#C62828]"
          : "text-[#596575] hover:bg-[#F7F5F0] hover:text-[#14243A]"
      }`}
    >
      <Icon
        size={18}
        className={
          isActive
            ? "text-[#C62828]"
            : "text-[#89919D] group-hover:text-[#14243A]"
        }
      />

      {item.label}

      {badge ? (
        <span className="ml-auto rounded-full bg-[#C62828] px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white">
          {badge}
        </span>
      ) : (
        isActive && (
          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#C62828]" />
        )
      )}
    </button>
  );
}

function AgentStatusCard({ activeTopics }: { activeTopics: number }) {
  return (
    <div className="mx-4 mb-4 rounded-lg bg-[#F7F5F0] p-4">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 animate-pulse rounded-full bg-[#C62828]" />

        <p className="text-sm font-semibold text-[#14243A]">Agent active</p>
      </div>

      <p className="mt-2 text-xs leading-5 text-[#737B87]">
        Watching {activeTopics} {activeTopics === 1 ? "topic" : "topics"}.
        Last scan 2 minutes ago.
      </p>
    </div>
  );
}

function SidebarFooter({
  user,
  onLogout,
}: {
  user: AuthUser;
  onLogout: () => void;
}) {
  return (
    <div className="shrink-0 border-t border-[#E2E1D9] p-4">
      <div className="mb-3 flex items-center gap-3 rounded-lg bg-[#F7F5F0] p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#14243A] text-sm font-semibold text-white">
          {user.name.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#14243A]">
            {user.name}
          </p>

          <p className="text-xs capitalize text-[#737B87]">{user.role}</p>
        </div>
      </div>

      <Link
        href="/personalized"
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#737B87] transition hover:bg-[#F7F5F0] hover:text-[#14243A]"
      >
        <ArrowLeft size={17} />
        Back to For You
      </Link>

      <button
        type="button"
        onClick={onLogout}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#737B87] transition hover:bg-[#FCEEEE] hover:text-[#C62828]"
      >
        <LogOut size={17} />
        Sign out
      </button>
    </div>
  );
}

export default function AgentSidebar({
  user,
  activeView,
  unreadAlerts,
  activeTopics,
  isOpen,
  onViewChange,
  onClose,
  onLogout,
}: AgentSidebarProps) {
  const handleSelect = (view: AgentView) => {
    onViewChange(view);
    onClose();
  };

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50
        flex h-dvh w-64 shrink-0 flex-col
        border-r border-[#E2E1D9]
        bg-white
        transition-transform duration-300
        lg:sticky lg:top-0 lg:z-30 lg:h-dvh
        lg:translate-x-0
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}
    >
      <SidebarBrand onClose={onClose} />

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-7">
        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9299A3]">
          Your Agent
        </p>

        <nav className="space-y-1">
          {AGENT_NAV_ITEMS.map((item) => (
            <SidebarNavButton
              key={item.view}
              item={item}
              isActive={activeView === item.view}
              badge={item.view === "alerts" ? unreadAlerts : undefined}
              onClick={() => handleSelect(item.view)}
            />
          ))}
        </nav>
      </div>

      <AgentStatusCard activeTopics={activeTopics} />

      <SidebarFooter user={user} onLogout={onLogout} />
    </aside>
  );
}