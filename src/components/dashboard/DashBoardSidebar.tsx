
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import type { AuthUser } from "@/store/auth.store";

import {
  LayoutDashboard,
  Newspaper,
  FolderOpen,
  Radio,
  Users,
  Settings,
  X,
  LogOut,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

interface DashboardSidebarProps {
  user: AuthUser;
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

const DASHBOARD_HOME = "/dashboard";

const BASE_NAV_ITEMS: NavItem[] = [
  {
    label: "Overview",
    href: DASHBOARD_HOME,
    icon: LayoutDashboard,
  },
  {
    label: "Articles",
    href: "/dashboard/articles",
    icon: Newspaper,
  },
  {
    label: "Categories",
    href: "/dashboard/categories",
    icon: FolderOpen,
  },
  {
    label: "Sources",
    href: "/dashboard/sources",
    icon: Radio,
  },
];

const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    label: "Users",
    href: "/dashboard/users",
    icon: Users,
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

const getNavItems = (role: AuthUser["role"]): NavItem[] =>
  role === "admin"
    ? [...BASE_NAV_ITEMS, ...ADMIN_NAV_ITEMS]
    : BASE_NAV_ITEMS;

const isRouteActive = (
  pathname: string,
  href: string
): boolean =>
  pathname === href ||
  (href !== DASHBOARD_HOME && pathname.startsWith(`${href}/`));

function SidebarBrand({
  onClose,
}: {
  onClose: () => void;
}) {
  return (
    <div className="flex h-20 shrink-0 items-center justify-between border-b border-[#E2E1D9] px-6">
      <Link href={DASHBOARD_HOME} onClick={onClose}>
        <p className="font-serif text-xl font-bold tracking-tight text-[#14243A]">
          THE DAILY
          <span className="ml-1 text-[#C62828]">
            CHRONICLE
          </span>
        </p>

        <p className="mt-1 text-[9px] font-semibold tracking-[0.3em] text-[#737B87]">
          EDITORIAL MANAGEMENT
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

function SidebarNavLink({
  item,
  isActive,
  onClick,
}: {
  item: NavItem;
  isActive: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={`group flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all ${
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

      {isActive && (
        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#C62828]" />
      )}
    </Link>
  );
}

function SidebarNav({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-7">
      <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9299A3]">
        Workspace
      </p>

      <nav className="space-y-1">
        {items.map((item) => (
          <SidebarNavLink
            key={item.href}
            item={item}
            isActive={isRouteActive(pathname, item.href)}
            onClick={onNavigate}
          />
        ))}
      </nav>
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

          <p className="text-xs capitalize text-[#737B87]">
            {user.role}
          </p>
        </div>
      </div>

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

export default function DashboardSidebar({
  user,
  isOpen,
  onClose,
  onLogout,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  const navItems = getNavItems(user.role);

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
        ${
          isOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }
      `}
    >
      <SidebarBrand onClose={onClose} />

      <SidebarNav
        items={navItems}
        pathname={pathname}
        onNavigate={onClose}
      />

      <SidebarFooter
        user={user}
        onLogout={onLogout}
      />
    </aside>
  );
}
