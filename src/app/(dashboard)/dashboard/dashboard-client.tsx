"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Newspaper, CheckCircle, FileEdit, Eye, type LucideIcon } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";

import DashboardSidebar from "@/components/dashboard/DashBoardSidebar";
import DashboardHeader from "@/components/dashboard/DashBoardHeader";
import StatisticsCard from "@/components/dashboard/StatisticsCard";

interface StatItem {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  iconColor: string;
  iconBackground: string;
}

const STATS: StatItem[] = [
  {
    title: "Total Articles",
    value: "—",
    description: "All articles in the system",
    icon: Newspaper,
    iconColor: "text-[#C62828]",
    iconBackground: "bg-[#FCEEEE]",
  },
  {
    title: "Published Articles",
    value: "—",
    description: "Successfully published articles",
    icon: CheckCircle,
    iconColor: "text-[#16A34A]",
    iconBackground: "bg-[#EAF7EF]",
  },
  {
    title: "Draft Articles",
    value: "—",
    description: "Articles awaiting publication",
    icon: FileEdit,
    iconColor: "text-[#D97706]",
    iconBackground: "bg-[#FFF5E5]",
  },
  {
    title: "Total Views",
    value: "—",
    description: "Combined article views",
    icon: Eye,
    iconColor: "text-[#2563EB]",
    iconBackground: "bg-[#EFF5FF]",
  },
];

function WelcomeSection({ name }: { name: string }) {
  return (
    <section className="mb-8">
      <p className="text-sm font-medium text-[#737B87]">Welcome back,</p>
      <h2 className="mt-1 font-serif text-3xl font-bold text-[#14243A]">
        {name}
        <span className="text-[#C62828]">.</span>
      </h2>
      <p className="mt-2 text-sm text-[#737B87]">Here&apos;s your editorial workspace at a glance.</p>
    </section>
  );
}

function PerformanceOverview() {
  return (
    <section className="mb-10">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="font-serif text-xl font-bold text-[#14243A]">Performance Overview</h3>
          <p className="mt-1 text-sm text-[#9299A3]">Your publication statistics at a glance.</p>
        </div>
        <span className="hidden rounded-full border border-[#E2E1D9] bg-white px-3 py-1.5 text-xs font-medium text-[#737B87] sm:inline-flex">
          All time
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((stat) => (
          <StatisticsCard key={stat.title} {...stat} />
        ))}
      </div>
    </section>
  );
}

function EditorialInsights() {
  return (
    <section className="flex min-h-[220px] items-center justify-center rounded-xl border border-dashed border-[#D5D8DE] bg-white p-8">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FCEEEE] text-[#C62828]">
          <span className="font-serif text-2xl font-bold">DC</span>
        </div>
        <h3 className="mt-5 font-serif text-xl font-bold text-[#14243A]">Editorial Insights</h3>
        <p className="mt-2 text-sm leading-6 text-[#737B87]">
          Recent articles, trending stories and publishing activity will appear here.
        </p>
      </div>
    </section>
  );
}

export default function DashboardClient() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (!user) return null;

  return (
    <div className="flex min-h-screen bg-[#F7F5F0]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-[#14243A]/40 lg:hidden"
        />
      )}

      <DashboardSidebar user={user} isOpen={sidebarOpen} onClose={closeSidebar} onLogout={handleLogout} />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader user={user} onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <WelcomeSection name={user.name} />
            <PerformanceOverview />
            <EditorialInsights />
          </div>
        </main>
      </div>
    </div>
  );
}