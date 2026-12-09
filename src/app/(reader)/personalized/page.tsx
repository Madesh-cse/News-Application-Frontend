"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {Activity,AlertTriangle,ArrowRight,Bell,BellOff,Check,Clock,Copy,Flame,Mail,Moon,Plus,Radar,RefreshCw,Send,Smartphone,Sparkles,Tags,TrendingUp,X,
  type LucideIcon,
} from "lucide-react";

import { useAuthStore } from "@/store/auth.store";
import ProtectedRoute from "@/components/providers/protected-route";
import AgentSidebar, { type AgentView } from "@/components/reader/ReaderSidebar";
import AgentHeader from "@/components/reader/ReaderHeader";

type Severity = "breaking" | "important" | "digest";
type StoryStatus = "developing" | "stable" | "resolved";
type Sensitivity = "breaking" | "important" | "all";
type BriefLength = "quick" | "standard" | "full";

interface Topic {
  id: string;
  name: string;
  keywords: string[];
  active: boolean;
  sensitivity: Sensitivity;
  newToday: number;
  trend: number[];
}

interface TimelineEvent {
  time: string;
  text: string;
  sources: number;
}

interface Story {
  id: string;
  topicId: string;
  title: string;
  status: StoryStatus;
  momentum: number;
  sources: number;
  updated: string;
  summary: string;
  timeline: TimelineEvent[];
  confirmed: string[];
  unclear: string[];
  watch: string[];
  tracked: boolean;
}

interface AlertItem {
  id: string;
  severity: Severity;
  title: string;
  why: string;
  topicId: string;
  storyId: string;
  time: string;
  read: boolean;
}

interface BriefItem {
  storyId: string;
  headline: string;
  short: string;
  long: string;
}

interface AlertRules {
  threshold: number;
  email: boolean;
  push: boolean;
  whatsapp: boolean;
  quiet: boolean;
}

const SAMPLE_TOPICS: Topic[] = [
  { id: "economy", name: "RBI & Indian economy", keywords: ["RBI", "repo rate", "inflation", "liquidity"], active: true, sensitivity: "important", newToday: 18, trend: [3, 4, 3, 6, 5, 7, 6, 9, 8, 12, 10, 14, 13, 18] },
  { id: "tn", name: "Tamil Nadu politics", keywords: ["Tamil Nadu", "cabinet", "assembly", "by-election"], active: true, sensitivity: "all", newToday: 24, trend: [8, 7, 9, 11, 10, 9, 12, 14, 13, 16, 15, 19, 21, 24] },
  { id: "ai", name: "AI & big tech", keywords: ["AI regulation", "chips", "LLM", "data centres"], active: true, sensitivity: "important", newToday: 31, trend: [12, 14, 13, 15, 18, 17, 20, 22, 21, 25, 24, 27, 29, 31] },
  { id: "cyber", name: "Cybersecurity incidents", keywords: ["breach", "ransomware", "CERT-In"], active: true, sensitivity: "breaking", newToday: 6, trend: [1, 2, 1, 1, 3, 2, 2, 4, 3, 3, 5, 4, 5, 6] },
];

const SAMPLE_STORIES: Story[] = [
  {
    id: "s1",
    topicId: "economy",
    title: "Rate decision and liquidity signals",
    status: "developing",
    momentum: 84,
    sources: 14,
    updated: "12 min ago",
    tracked: true,
    summary: "Coverage is converging on how the central bank's latest stance affects borrowing costs and liquidity over the next quarter.",
    timeline: [
      { time: "09:40", text: "Policy statement published; initial reports focus on the headline rate.", sources: 4 },
      { time: "10:25", text: "Analysts begin parsing guidance on liquidity and inflation outlook.", sources: 5 },
      { time: "11:50", text: "Banks and market commentators react; coverage broadens to loan pricing.", sources: 5 },
    ],
    confirmed: ["Statement has been published by the central bank", "Multiple outlets agree on the headline decision"],
    unclear: ["Timing of any pass-through to loan rates", "Scale of the liquidity measures mentioned"],
    watch: ["Bank announcements on lending rates", "Minutes of the meeting when released"],
  },
  {
    id: "s2",
    topicId: "tn",
    title: "Cabinet changes under discussion",
    status: "developing",
    momentum: 67,
    sources: 9,
    updated: "38 min ago",
    tracked: true,
    summary: "Several outlets report on possible portfolio changes; officials have not confirmed details.",
    timeline: [
      { time: "08:15", text: "Local outlets report meetings among senior party leaders.", sources: 3 },
      { time: "10:05", text: "Speculation about specific portfolios circulates; no official statement.", sources: 4 },
      { time: "11:20", text: "Opposition parties comment on the reported changes.", sources: 2 },
    ],
    confirmed: ["Leadership meetings took place"],
    unclear: ["Which portfolios are affected", "Whether changes require formal notification"],
    watch: ["Official announcement or Raj Bhavan notification", "Party spokesperson briefings"],
  },
  {
    id: "s3",
    topicId: "ai",
    title: "Chip export rules under review",
    status: "stable",
    momentum: 41,
    sources: 11,
    updated: "2 h ago",
    tracked: false,
    summary: "Reporting has settled into analysis of how proposed rules could reshape supply chains and data-centre plans.",
    timeline: [
      { time: "Yesterday", text: "Draft guidance reported by trade press.", sources: 6 },
      { time: "07:30", text: "Industry groups publish early responses.", sources: 3 },
      { time: "09:10", text: "Analysts outline effects on data-centre timelines.", sources: 2 },
    ],
    confirmed: ["Draft guidance is under review"],
    unclear: ["Final effective date", "Exemptions for existing contracts"],
    watch: ["Official consultation deadline", "Company filings mentioning supply risk"],
  },
  {
    id: "s4",
    topicId: "cyber",
    title: "Retail data breach disclosure",
    status: "resolved",
    momentum: 18,
    sources: 7,
    updated: "Yesterday",
    tracked: false,
    summary: "The company completed its disclosure and confirmed remediation steps; new coverage has slowed.",
    timeline: [
      { time: "Mon", text: "Company discloses unauthorised access to a customer system.", sources: 4 },
      { time: "Mon", text: "Regulator acknowledges the filing.", sources: 2 },
      { time: "Tue", text: "Company confirms systems restored and notifies affected customers.", sources: 1 },
    ],
    confirmed: ["Access was contained", "Customers are being notified"],
    unclear: ["Total number of affected accounts"],
    watch: ["Any regulator follow-up"],
  },
];

const SAMPLE_BRIEF: BriefItem[] = [
  { storyId: "s1", headline: "Rate decision sets the tone for lending", short: "The central bank's stance is the day's lead; attention has shifted to liquidity.", long: "The central bank's stance is the day's lead story. Early coverage fixed on the headline rate, but by midday attention had moved to liquidity guidance and what it means for loan pricing across the banking system." },
  { storyId: "s2", headline: "Cabinet reshuffle talk grows, unconfirmed", short: "Reports of portfolio changes are widespread but not officially confirmed.", long: "Reports of portfolio changes are widespread across local outlets, but no official statement has followed. Treat specifics as unverified until a formal notification appears." },
  { storyId: "s3", headline: "Chip export rules move into analysis phase", short: "Coverage has shifted from the draft itself to its supply-chain effects.", long: "Coverage has shifted from the draft guidance to its likely effects on supply chains and data-centre timelines, with industry groups publishing early responses." },
  { storyId: "s4", headline: "Retail breach disclosure now winding down", short: "The company says systems are restored; new coverage has slowed.", long: "The company says affected systems are restored and customers are being notified. New coverage has slowed, and the remaining open question is the total number of affected accounts." },
];

const SAMPLE_ALERTS: AlertItem[] = [
  { id: "a1", severity: "breaking", title: "Central bank publishes policy statement", why: "11 outlets reported within 40 minutes and it matches your topic “RBI & Indian economy”.", topicId: "economy", storyId: "s1", time: "12 min ago", read: false },
  { id: "a2", severity: "important", title: "Reports of cabinet changes remain unconfirmed", why: "Coverage doubled in the last hour, but there is no official source yet. Topic: “Tamil Nadu politics”.", topicId: "tn", storyId: "s2", time: "38 min ago", read: false },
  { id: "a3", severity: "important", title: "Industry groups respond to chip export draft", why: "New primary sources were added to a story you follow. Topic: “AI & big tech”.", topicId: "ai", storyId: "s3", time: "2 h ago", read: false },
  { id: "a4", severity: "digest", title: "Breach story marked resolved", why: "Coverage dropped 80% over 24 hours and the company confirmed remediation.", topicId: "cyber", storyId: "s4", time: "Yesterday", read: true },
];

const DEFAULT_RULES: AlertRules = { threshold: 50, email: true, push: true, whatsapp: false, quiet: true };

const SEVERITY_STYLES: Record<Severity, { label: string; bar: string; badge: string }> = {
  breaking: { label: "Breaking", bar: "bg-[#C62828]", badge: "bg-[#FCEEEE] text-[#C62828]" },
  important: { label: "Important", bar: "bg-[#D97706]", badge: "bg-[#FEF3E2] text-[#B45309]" },
  digest: { label: "Digest", bar: "bg-[#2563EB]", badge: "bg-[#EFF5FF] text-[#2563EB]" },
};

const STATUS_STYLES: Record<StoryStatus, { label: string; badge: string }> = {
  developing: { label: "Developing", badge: "bg-[#FCEEEE] text-[#C62828]" },
  stable: { label: "Stable", badge: "bg-[#F7F5F0] text-[#596575]" },
  resolved: { label: "Resolved", badge: "bg-[#ECF7EF] text-[#2F6B3C]" },
};

const SENSITIVITY_LABELS: Record<Sensitivity, string> = {
  breaking: "Breaking only",
  important: "Important and above",
  all: "Everything",
};

const BRIEF_LENGTHS: { value: BriefLength; label: string; count: number }[] = [
  { value: "quick", label: "2 min", count: 2 },
  { value: "standard", label: "5 min", count: 4 },
  { value: "full", label: "Full", count: SAMPLE_BRIEF.length },
];

const ALERT_FILTERS: { value: "all" | Severity; label: string }[] = [
  { value: "all", label: "All" },
  { value: "breaking", label: "Breaking" },
  { value: "important", label: "Important" },
  { value: "digest", label: "Digest" },
];

const CARD = "rounded-xl border border-[#E2E1D9] bg-white";
const PRIMARY_BUTTON = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#14243A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#243B59] disabled:opacity-50";
const SECONDARY_BUTTON = "inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2E1D9] bg-white px-4 py-2.5 text-sm font-medium text-[#596575] transition hover:text-[#C62828] disabled:opacity-50";
const TEXT_LINK = "inline-flex items-center gap-1 text-sm font-semibold text-[#C62828] hover:underline";
const FIELD = "w-full rounded-lg border border-[#E2E1D9] bg-white px-3 py-2.5 text-sm text-[#14243A] outline-none transition focus:border-[#14243A]";

const thresholdLabel = (value: number) =>
  value < 34 ? "Everything" : value < 67 ? "Important and above" : "Breaking only";

const includesQuery = (query: string, ...values: string[]) => {
  const needle = query.trim().toLowerCase();
  return !needle || values.some((value) => value.toLowerCase().includes(needle));
};

function Badge({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${className}`}>
      {children}
    </span>
  );
}

function LiveDot() {
  return <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#C62828]" />;
}

function Switch({ checked, onChange, name }: { checked: boolean; onChange: (value: boolean) => void; name: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={name}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-10 shrink-0 rounded-full transition ${checked ? "bg-[#14243A]" : "bg-[#D5D8DE]"}`}
    >
      <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-4" : ""}`} />
    </button>
  );
}

function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);
  const step = 100 / Math.max(values.length - 1, 1);
  const points = values
    .map((value, index) => `${(index * step).toFixed(1)},${(26 - (value / max) * 22).toFixed(1)}`)
    .join(" ");

  return (
    <svg viewBox="0 0 100 28" preserveAspectRatio="none" className="h-9 w-full" aria-hidden="true">
      <polygon points={`0,28 ${points} 100,28`} fill="#14243A" opacity="0.07" />
      <polyline points={points} fill="none" stroke="#14243A" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Momentum({ value }: { value: number }) {
  const tone = value > 60 ? "bg-[#C62828]" : value > 35 ? "bg-[#D97706]" : "bg-[#9299A3]";

  return (
    <div className="flex items-center gap-2" title={`Momentum ${value} of 100`}>
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#F1EFE8]">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-[11px] tabular-nums text-[#737B87]">{value}</span>
    </div>
  );
}

function SectionTitle({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div>
        <div className="flex items-center gap-2">
          <Icon size={19} className="text-[#C62828]" />
          <h3 className="font-serif text-xl font-bold text-[#14243A]">{title}</h3>
        </div>
        {description && <p className="mt-1 text-sm text-[#737B87]">{description}</p>}
      </div>
      {action}
    </div>
  );
}

function EmptyState({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="flex min-h-55 flex-col items-center justify-center rounded-lg border border-dashed border-[#D5D8DE] bg-[#FAFAF8] p-6 text-center">
      <Icon size={32} className="text-[#9299A3]" />
      <h4 className="mt-4 font-serif text-lg font-bold text-[#14243A]">{title}</h4>
      <p className="mt-2 max-w-md text-sm leading-6 text-[#737B87]">{text}</p>
    </div>
  );
}

function OverviewStats({ topics, stories, alerts }: { topics: Topic[]; stories: Story[]; alerts: AlertItem[] }) {
  const stats = [
    { label: "Topics monitored", value: `${topics.filter((topic) => topic.active).length}/${topics.length}` },
    { label: "Stories tracked", value: String(stories.filter((story) => story.tracked).length) },
    { label: "Unread alerts", value: String(alerts.filter((alert) => !alert.read).length) },
  ];

  return (
    <section className="mb-6 grid grid-cols-3 gap-3">
      {stats.map((stat) => (
        <div key={stat.label} className={`${CARD} p-4`}>
          <p className="text-xs text-[#737B87]">{stat.label}</p>
          <p className="mt-1 font-serif text-2xl font-bold text-[#14243A]">{stat.value}</p>
        </div>
      ))}
    </section>
  );
}

function BriefingView({ stories, topics, query, onOpenStory, notify }: { stories: Story[]; topics: Topic[]; query: string; onOpenStory: (id: string) => void; notify: (message: string) => void }) {
  const [length, setLength] = useState<BriefLength>("standard");
  const [generating, setGenerating] = useState(false);
  const [generatedAt, setGeneratedAt] = useState("07:30");
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date()));
  }, []);

  const count = BRIEF_LENGTHS.find((option) => option.value === length)?.count ?? SAMPLE_BRIEF.length;
  const items = SAMPLE_BRIEF.filter((item) => includesQuery(query, item.headline, item.short, item.long)).slice(0, count);

  const regenerate = () => {
    setGenerating(true);
    window.setTimeout(() => {
      setGenerating(false);
      setGeneratedAt("Just now");
    }, 1700);
  };

  const copyBriefing = async () => {
    const text = items.map((item, index) => `${index + 1}. ${item.headline}\n${length === "full" ? item.long : item.short}`).join("\n\n");

    try {
      await navigator.clipboard.writeText(text);
      notify("Briefing copied to clipboard");
    } catch {
      notify("Couldn't copy the briefing");
    }
  };

  return (
    <div className="space-y-6">
      <section className={`${CARD} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#737B87]">Morning briefing</p>
            <h3 className="mt-1 font-serif text-2xl font-bold text-[#14243A]">{today || "Today"}</h3>
            <p className="mt-1 text-xs text-[#737B87]">Compiled {generatedAt} from 142 articles across 38 sources</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Briefing length" className="inline-flex rounded-lg bg-[#F7F5F0] p-1">
              {BRIEF_LENGTHS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={length === option.value}
                  onClick={() => setLength(option.value)}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${length === option.value ? "bg-[#14243A] text-white" : "text-[#596575] hover:text-[#14243A]"}`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <button type="button" onClick={regenerate} disabled={generating} className={SECONDARY_BUTTON}>
              <RefreshCw size={15} className={generating ? "animate-spin" : ""} />
              Regenerate
            </button>
            <button type="button" onClick={copyBriefing} className={SECONDARY_BUTTON}>
              <Copy size={15} />
              Copy
            </button>
            <button type="button" onClick={() => notify("Briefing queued for delivery")} className={PRIMARY_BUTTON}>
              <Send size={15} />
              Deliver
            </button>
          </div>
        </div>

        {generating ? (
          <div className="mt-6 space-y-3" role="status" aria-live="polite">
            <div className="h-4 w-full animate-pulse rounded-full bg-[#F1EFE8]" />
            <div className="h-4 w-11/12 animate-pulse rounded-full bg-[#F1EFE8]" />
            <div className="h-4 w-3/4 animate-pulse rounded-full bg-[#F1EFE8]" />
          </div>
        ) : (
          <p className="mt-6 font-serif text-lg leading-8 text-[#14243A]">
            Lending costs and liquidity lead the day, while talk of a cabinet reshuffle remains unconfirmed. The chip export debate has moved from the draft itself to its supply-chain effects, and a retail data breach is winding down.
          </p>
        )}
      </section>

      {!generating && (
        <>
          <section className={`${CARD} p-5 sm:p-6`}>
            <SectionTitle icon={Flame} title="Top Developments" description="Ordered by how quickly coverage is moving." />

            {items.length === 0 && (
              <EmptyState icon={Sparkles} title="Nothing matches your search" text="Try a different word to find a development in today's briefing." />
            )}

            <ol className="divide-y divide-[#E2E1D9]">
              {items.map((item, index) => {
                const story = stories.find((entry) => entry.id === item.storyId);
                const topic = topics.find((entry) => entry.id === story?.topicId);

                return (
                  <li key={item.storyId} className="flex gap-4 py-5 first:pt-0 last:pb-0">
                    <span className="w-6 shrink-0 font-serif text-2xl font-bold text-[#C62828]">{index + 1}</span>

                    <div className="min-w-0 flex-1">
                      <h4 className="font-serif text-lg font-bold leading-snug text-[#14243A]">{item.headline}</h4>
                      <p className="mt-1.5 text-sm leading-6 text-[#596575]">{length === "full" ? item.long : item.short}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {topic && <Badge className="bg-[#F7F5F0] text-[#596575]">{topic.name}</Badge>}
                        {story && <Badge className={STATUS_STYLES[story.status].badge}>{STATUS_STYLES[story.status].label}</Badge>}
                        {story && <span className="text-xs text-[#737B87]">{story.sources} sources · {story.updated}</span>}

                        <button type="button" onClick={() => onOpenStory(item.storyId)} className={`${TEXT_LINK} ml-auto`}>
                          Follow story <ArrowRight size={15} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className={`${CARD} p-5 sm:p-6`}>
            <SectionTitle icon={TrendingUp} title="Your Watchlist" description="Mentions across your monitored topics over the last 14 days." />

            <div className="grid gap-3 sm:grid-cols-2">
              {topics.map((topic) => (
                <div key={topic.id} className={`rounded-lg bg-[#F7F5F0] p-4 ${topic.active ? "" : "opacity-60"}`}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-serif text-base font-bold text-[#14243A]">{topic.name}</p>
                    <span className="text-xs tabular-nums text-[#737B87]">{topic.newToday} new</span>
                  </div>
                  <Sparkline values={topic.trend} />
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function StoriesView({ stories, topics, selectedId, onSelect, onToggleTrack }: { stories: Story[]; topics: Topic[]; selectedId: string; onSelect: (id: string) => void; onToggleTrack: (id: string) => void }) {
  if (stories.length === 0) {
    return (
      <section className={`${CARD} p-5 sm:p-6`}>
        <EmptyState icon={Activity} title="No stories found" text="Developing stories that match your search will appear here." />
      </section>
    );
  }

  const story = stories.find((entry) => entry.id === selectedId) ?? stories[0];
  const topic = topics.find((entry) => entry.id === story.topicId);

  const insights: { title: string; icon: LucideIcon; lines: string[]; tone: string }[] = [
    { title: "Confirmed", icon: Check, lines: story.confirmed, tone: "text-[#2F6B3C]" },
    { title: "Still unclear", icon: AlertTriangle, lines: story.unclear, tone: "text-[#B45309]" },
    { title: "Watch next", icon: Radar, lines: story.watch, tone: "text-[#2563EB]" },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <section className={`${CARD} h-fit p-4`}>
        <p className="mb-3 px-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9299A3]">Stories</p>

        <ul className="space-y-1.5">
          {stories.map((entry) => {
            const isSelected = entry.id === story.id;

            return (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => onSelect(entry.id)}
                  aria-current={isSelected ? "true" : undefined}
                  className={`block w-full rounded-lg p-3 text-left transition ${isSelected ? "bg-[#FCEEEE]" : "hover:bg-[#F7F5F0]"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge className={STATUS_STYLES[entry.status].badge}>
                      {entry.status === "developing" && <LiveDot />}
                      {STATUS_STYLES[entry.status].label}
                    </Badge>
                    {entry.tracked && <Check size={14} className="text-[#C62828]" aria-label="Tracking" />}
                  </div>

                  <p className="mt-2 font-serif text-base font-bold leading-snug text-[#14243A]">{entry.title}</p>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <Momentum value={entry.momentum} />
                    <span className="text-[11px] text-[#737B87]">{entry.updated}</span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <article className="min-w-0 space-y-6">
        <section className={`${CARD} p-5 sm:p-6`}>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={STATUS_STYLES[story.status].badge}>{STATUS_STYLES[story.status].label}</Badge>
            {topic && <Badge className="bg-[#F7F5F0] text-[#596575]">{topic.name}</Badge>}
            <span className="text-xs text-[#737B87]">{story.sources} sources · updated {story.updated}</span>
          </div>

          <h3 className="mt-3 font-serif text-3xl font-bold leading-tight text-[#14243A]">{story.title}</h3>
          <p className="mt-3 text-sm leading-7 text-[#596575]">{story.summary}</p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => onToggleTrack(story.id)} className={story.tracked ? SECONDARY_BUTTON : PRIMARY_BUTTON}>
              {story.tracked ? <Check size={15} /> : <Plus size={15} />}
              {story.tracked ? "Tracking" : "Track this story"}
            </button>
            <Link href="/research" className={SECONDARY_BUTTON}>
              <Sparkles size={15} />
              Dig deeper
            </Link>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-xs text-[#737B87]">Momentum</span>
              <Momentum value={story.momentum} />
            </div>
          </div>
        </section>

        <section className={`${CARD} p-5 sm:p-6`}>
          <SectionTitle icon={Clock} title="How It Developed" />

          <div className="relative space-y-6">
            <span className="absolute bottom-2 left-[4.5px] top-2 w-px bg-[#E2E1D9]" aria-hidden="true" />

            {story.timeline.map((event, index) => {
              const isLatest = index === story.timeline.length - 1 && story.status === "developing";

              return (
                <div key={`${event.time}-${index}`} className="relative pl-7">
                  <span className={`absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full ${isLatest ? "animate-pulse bg-[#C62828]" : "bg-[#D5D8DE]"}`} />
                  <p className="text-xs font-semibold text-[#14243A]">
                    {event.time} <span className="font-normal text-[#737B87]">· {event.sources} sources</span>
                  </p>
                  <p className="mt-0.5 text-sm leading-6 text-[#596575]">{event.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {insights.map(({ title, icon: Icon, lines, tone }) => (
            <div key={title} className={`${CARD} p-5`}>
              <p className={`flex items-center gap-2 text-sm font-semibold ${tone}`}>
                <Icon size={16} />
                {title}
              </p>
              <ul className="mt-3 space-y-2">
                {lines.map((line) => (
                  <li key={line} className="text-sm leading-6 text-[#596575]">{line}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </article>
    </div>
  );
}

function TopicForm({ onSubmit, onCancel }: { onSubmit: (topic: Topic) => void; onCancel: () => void }) {
  const [name, setName] = useState("");
  const [keywords, setKeywords] = useState("");
  const [sensitivity, setSensitivity] = useState<Sensitivity>("important");

  const submit = () => {
    if (!name.trim()) return;

    onSubmit({
      id: `topic-${Date.now()}`,
      name: name.trim(),
      keywords: keywords.split(",").map((word) => word.trim()).filter(Boolean),
      active: true,
      sensitivity,
      newToday: 0,
      trend: Array(14).fill(0),
    });
  };

  return (
    <div className="grid gap-4 rounded-lg bg-[#F7F5F0] p-5 md:grid-cols-[1.2fr_1.6fr_1fr]">
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-[#737B87]">Topic name</span>
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Electric vehicles in India" className={FIELD} />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-[#737B87]">Keywords (comma separated)</span>
        <input value={keywords} onChange={(event) => setKeywords(event.target.value)} placeholder="EV, charging, subsidy" className={FIELD} />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-[#737B87]">Alert me for</span>
        <select value={sensitivity} onChange={(event) => setSensitivity(event.target.value as Sensitivity)} className={FIELD}>
          {(Object.keys(SENSITIVITY_LABELS) as Sensitivity[]).map((key) => (
            <option key={key} value={key}>{SENSITIVITY_LABELS[key]}</option>
          ))}
        </select>
      </label>

      <div className="flex gap-2 md:col-span-3">
        <button type="button" onClick={submit} disabled={!name.trim()} className={PRIMARY_BUTTON}>Start monitoring</button>
        <button type="button" onClick={onCancel} className={SECONDARY_BUTTON}>Cancel</button>
      </div>
    </div>
  );
}

function TopicsView({ topics, onToggle, onSensitivity, onAdd }: { topics: Topic[]; onToggle: (id: string) => void; onSensitivity: (id: string, value: Sensitivity) => void; onAdd: (topic: Topic) => void }) {
  const [isAdding, setIsAdding] = useState(false);

  return (
    <div className="space-y-6">
      <section className={`${CARD} p-5 sm:p-6`}>
        <SectionTitle
          icon={Tags}
          title="Monitored Topics"
          description="The agent scans new articles against these and decides what deserves your attention."
          action={
            !isAdding && (
              <button type="button" onClick={() => setIsAdding(true)} className={PRIMARY_BUTTON}>
                <Plus size={15} />
                New Topic
              </button>
            )
          }
        />

        {isAdding ? (
          <TopicForm
            onSubmit={(topic) => {
              onAdd(topic);
              setIsAdding(false);
            }}
            onCancel={() => setIsAdding(false)}
          />
        ) : topics.length === 0 ? (
          <EmptyState icon={Tags} title="No topics found" text="Add a topic and the agent will start watching it for you." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {topics.map((topic) => (
              <div key={topic.id} className="rounded-lg bg-[#F7F5F0] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="font-serif text-lg font-bold leading-snug text-[#14243A]">{topic.name}</h4>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#737B87]">
                      {topic.active ? <><LiveDot />Scanning now</> : "Paused"}
                    </p>
                  </div>
                  <Switch checked={topic.active} onChange={() => onToggle(topic.id)} name={`Monitor ${topic.name}`} />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {topic.keywords.map((word) => (
                    <span key={word} className="rounded-md border border-[#E2E1D9] bg-white px-2 py-1 text-xs text-[#596575]">{word}</span>
                  ))}
                </div>

                <div className={`mt-4 ${topic.active ? "" : "opacity-50"}`}>
                  <div className="flex items-end justify-between">
                    <span className="text-xs text-[#737B87]">Mentions, last 14 days</span>
                    <span className="font-serif text-2xl font-bold text-[#14243A]">
                      {topic.newToday}
                      <span className="ml-1 font-sans text-xs font-normal text-[#737B87]">today</span>
                    </span>
                  </div>
                  <Sparkline values={topic.trend} />
                </div>

                <label className="mt-4 flex items-center justify-between gap-3 border-t border-[#E2E1D9] pt-3">
                  <span className="flex items-center gap-2 text-xs font-medium text-[#596575]">
                    <Bell size={14} />
                    Alert level
                  </span>
                  <select
                    value={topic.sensitivity}
                    onChange={(event) => onSensitivity(topic.id, event.target.value as Sensitivity)}
                    className="rounded-lg border border-[#E2E1D9] bg-white px-2.5 py-1.5 text-xs text-[#14243A] outline-none"
                  >
                    {(Object.keys(SENSITIVITY_LABELS) as Sensitivity[]).map((key) => (
                      <option key={key} value={key}>{SENSITIVITY_LABELS[key]}</option>
                    ))}
                  </select>
                </label>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function AlertRulesPanel({ rules, onChange }: { rules: AlertRules; onChange: (rules: AlertRules) => void }) {
  const [isEditing, setIsEditing] = useState(false);

  const channels = [
    { key: "email", label: "Email", icon: Mail },
    { key: "push", label: "Browser push", icon: Smartphone },
    { key: "whatsapp", label: "WhatsApp", icon: Send },
  ] as const;

  const activeChannels = channels.filter((channel) => rules[channel.key]).map((channel) => channel.label).join(", ") || "No channels";

  return (
    <section className={`${CARD} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-bold text-[#14243A]">Alert Rules</h3>
          <p className="mt-1 text-sm text-[#737B87]">
            {thresholdLabel(rules.threshold)} · {activeChannels}
            {rules.quiet ? " · Quiet 22:00–07:00" : ""}
          </p>
        </div>

        <button type="button" onClick={() => setIsEditing((value) => !value)} className={SECONDARY_BUTTON}>
          {isEditing ? "Done" : "Edit rules"}
        </button>
      </div>

      {isEditing && (
        <div className="mt-5 grid gap-6 border-t border-[#E2E1D9] pt-5 md:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-[#737B87]">Importance threshold</p>
            <input
              type="range"
              min={0}
              max={100}
              value={rules.threshold}
              onChange={(event) => onChange({ ...rules, threshold: Number(event.target.value) })}
              aria-label="Importance threshold"
              className="mt-3 w-full accent-[#C62828]"
            />
            <p className="mt-1 font-serif text-base font-bold text-[#14243A]">{thresholdLabel(rules.threshold)}</p>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-medium text-[#737B87]">Deliver by</p>
            {channels.map(({ key, label, icon: Icon }) => (
              <div key={key} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm text-[#596575]"><Icon size={15} />{label}</span>
                <Switch checked={rules[key]} onChange={(value) => onChange({ ...rules, [key]: value })} name={label} />
              </div>
            ))}
          </div>

          <div>
            <p className="text-xs font-medium text-[#737B87]">Quiet hours</p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm text-[#596575]"><Moon size={15} />22:00 – 07:00</span>
              <Switch checked={rules.quiet} onChange={(value) => onChange({ ...rules, quiet: value })} name="Quiet hours" />
            </div>
            <p className="mt-2 text-xs leading-5 text-[#737B87]">Only breaking alerts come through during quiet hours.</p>
          </div>
        </div>
      )}
    </section>
  );
}

function AlertsView({ alerts, topics, rules, onRules, onRead, onReadAll, onMute, onOpenStory }: { alerts: AlertItem[]; topics: Topic[]; rules: AlertRules; onRules: (rules: AlertRules) => void; onRead: (id: string) => void; onReadAll: () => void; onMute: (alert: AlertItem) => void; onOpenStory: (id: string) => void }) {
  const [filter, setFilter] = useState<"all" | Severity>("all");
  const visibleAlerts = alerts.filter((alert) => filter === "all" || alert.severity === filter);

  return (
    <div className="space-y-6">
      <AlertRulesPanel rules={rules} onChange={onRules} />

      <section className={`${CARD} p-5 sm:p-6`}>
        <SectionTitle
          icon={Bell}
          title="Recent Alerts"
          description="Each alert explains why it was sent."
          action={<button type="button" onClick={onReadAll} className={TEXT_LINK}>Mark all as read</button>}
        />

        <div role="group" aria-label="Filter alerts" className="mb-5 flex flex-wrap gap-2">
          {ALERT_FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filter === option.value}
              onClick={() => setFilter(option.value)}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${filter === option.value ? "bg-[#FCEEEE] text-[#C62828]" : "text-[#596575] hover:bg-[#F7F5F0] hover:text-[#14243A]"}`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {visibleAlerts.length === 0 ? (
          <EmptyState icon={BellOff} title="No alerts here" text="Alerts that match this filter will appear here." />
        ) : (
          <ul className="space-y-3">
            {visibleAlerts.map((alert) => {
              const topic = topics.find((entry) => entry.id === alert.topicId);
              const styles = SEVERITY_STYLES[alert.severity];

              return (
                <li key={alert.id} className="relative overflow-hidden rounded-lg border border-[#E2E1D9] bg-[#FAFAF8]">
                  <span className={`absolute inset-y-0 left-0 w-1 ${styles.bar}`} aria-hidden="true" />

                  <div className="p-4 pl-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={styles.badge}>{styles.label}</Badge>
                      {topic && <span className="text-xs text-[#737B87]">{topic.name}</span>}
                      <span className="ml-auto flex items-center gap-2 text-xs text-[#737B87]">
                        {!alert.read && <span className="h-2 w-2 rounded-full bg-[#C62828]" aria-label="Unread" />}
                        {alert.time}
                      </span>
                    </div>

                    <h4 className={`mt-2 font-serif text-lg font-bold leading-snug ${alert.read ? "text-[#737B87]" : "text-[#14243A]"}`}>{alert.title}</h4>
                    <p className="mt-1 text-sm leading-6 text-[#737B87]">{alert.why}</p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onRead(alert.id);
                          onOpenStory(alert.storyId);
                        }}
                        className={PRIMARY_BUTTON}
                      >
                        Open story <ArrowRight size={15} />
                      </button>

                      {!alert.read && (
                        <button type="button" onClick={() => onRead(alert.id)} className={SECONDARY_BUTTON}>
                          <Check size={15} />
                          Mark read
                        </button>
                      )}

                      <button type="button" onClick={() => onMute(alert)} className={SECONDARY_BUTTON}>
                        <BellOff size={15} />
                        Mute topic
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div role="status" className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-lg bg-[#14243A] px-4 py-3 text-sm text-white shadow-lg">
      {message}
      <button type="button" onClick={onClose} aria-label="Dismiss" className="text-white/70 hover:text-white">
        <X size={16} />
      </button>
    </div>
  );
}

export default function NewsIntelligencePage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [view, setView] = useState<AgentView>("briefing");
  const [search, setSearch] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [topics, setTopics] = useState<Topic[]>(SAMPLE_TOPICS);
  const [stories, setStories] = useState<Story[]>(SAMPLE_STORIES);
  const [alerts, setAlerts] = useState<AlertItem[]>(SAMPLE_ALERTS);
  const [selectedStoryId, setSelectedStoryId] = useState(SAMPLE_STORIES[0].id);
  const [rules, setRules] = useState<AlertRules>(DEFAULT_RULES);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!user) return null;

  const unreadCount = alerts.filter((alert) => !alert.read).length;
  const activeTopicCount = topics.filter((topic) => topic.active).length;

  const visibleTopics = topics.filter((topic) => includesQuery(search, topic.name, ...topic.keywords));
  const visibleStories = stories.filter((story) => includesQuery(search, story.title, story.summary));
  const visibleAlerts = alerts.filter((alert) => includesQuery(search, alert.title, alert.why));

  const changeView = (next: AgentView) => {
    setView(next);
    setSearch("");
  };

  const openStory = (id: string) => {
    setSelectedStoryId(id);
    changeView("stories");
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const toggleTopic = (id: string) =>
    setTopics((previous) => previous.map((topic) => (topic.id === id ? { ...topic, active: !topic.active } : topic)));

  const changeSensitivity = (id: string, sensitivity: Sensitivity) =>
    setTopics((previous) => previous.map((topic) => (topic.id === id ? { ...topic, sensitivity } : topic)));

  const addTopic = (topic: Topic) => {
    setTopics((previous) => [topic, ...previous]);
    setToast(`Now monitoring “${topic.name}”`);
  };

  const toggleTrack = (id: string) =>
    setStories((previous) => previous.map((story) => (story.id === id ? { ...story, tracked: !story.tracked } : story)));

  const markRead = (id: string) =>
    setAlerts((previous) => previous.map((alert) => (alert.id === id ? { ...alert, read: true } : alert)));

  const markAllRead = () => setAlerts((previous) => previous.map((alert) => ({ ...alert, read: true })));

  const muteTopic = (alert: AlertItem) => {
    setTopics((previous) => previous.map((topic) => (topic.id === alert.topicId ? { ...topic, active: false } : topic)));
    markRead(alert.id);
    setToast("Topic paused. You can resume it under My Topics.");
  };

  return (
    <ProtectedRoute allowedRoles={["reader"]}>
      <div className="flex min-h-dvh bg-[#F7F5F0]">
        {isSidebarOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          />
        )}

        <AgentSidebar
          user={user}
          activeView={view}
          unreadAlerts={unreadCount}
          activeTopics={activeTopicCount}
          isOpen={isSidebarOpen}
          onViewChange={changeView}
          onClose={() => setIsSidebarOpen(false)}
          onLogout={handleLogout}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <AgentHeader
            user={user}
            activeView={view}
            unreadAlerts={unreadCount}
            searchValue={search}
            onSearchChange={setSearch}
            onMenuClick={() => setIsSidebarOpen(true)}
            onAlertsClick={() => changeView("alerts")}
          />

          <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
              <OverviewStats topics={topics} stories={stories} alerts={alerts} />

              {view === "briefing" && (
                <BriefingView stories={stories} topics={topics} query={search} onOpenStory={openStory} notify={setToast} />
              )}

              {view === "stories" && (
                <StoriesView stories={visibleStories} topics={topics} selectedId={selectedStoryId} onSelect={setSelectedStoryId} onToggleTrack={toggleTrack} />
              )}

              {view === "topics" && (
                <TopicsView topics={visibleTopics} onToggle={toggleTopic} onSensitivity={changeSensitivity} onAdd={addTopic} />
              )}

              {view === "alerts" && (
                <AlertsView alerts={visibleAlerts} topics={topics} rules={rules} onRules={setRules} onRead={markRead} onReadAll={markAllRead} onMute={muteTopic} onOpenStory={openStory} />
              )}
            </div>
          </main>
        </div>

        {toast && <Toast message={toast} onClose={() => setToast("")} />}
      </div>
    </ProtectedRoute>
  );
}