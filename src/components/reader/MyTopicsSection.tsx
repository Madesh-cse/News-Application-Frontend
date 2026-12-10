"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  Check,
  Lightbulb,
  Pencil,
  Plus,
  Power,
  Radar,
  RefreshCw,
  Search,
  Sparkles,
  Tags,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import type { UserTopic } from "@/types/userTopic.types";
import {
  getUserTopics,
  createUserTopic,
  updateUserTopic,
  updateUserTopicStatus,
  deleteUserTopic,
} from "@/services/userTopic.service";

interface MyTopicsSectionProps {
  onActiveCountChange?: (count: number) => void;
}

interface SuggestedTopic {
  name: string;
  keywords: string[];
}

const MAX_KEYWORDS = 15;

const CARD = "rounded-xl border border-[#E2E1D9] bg-white";
const PRIMARY_BUTTON = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#C62828] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A91F1F] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50";
const SECONDARY_BUTTON = "inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2E1D9] bg-white px-4 py-2.5 text-sm font-medium text-[#596575] transition hover:bg-[#F7F5F0] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50";
const FIELD = "w-full rounded-lg border border-[#E2E1D9] bg-white px-3 py-2.5 text-sm text-[#14243A] outline-none transition placeholder:text-[#A0A6AE] focus:border-[#C62828]";

const SUGGESTED_TOPICS: SuggestedTopic[] = [
  { name: "Artificial Intelligence", keywords: ["AI", "OpenAI", "LLM", "machine learning", "AI regulation"] },
  { name: "Indian Economy", keywords: ["RBI", "repo rate", "inflation", "GDP", "Union Budget"] },
  { name: "Cybersecurity", keywords: ["data breach", "ransomware", "CERT-In", "phishing"] },
  { name: "Climate & Environment", keywords: ["climate change", "renewable energy", "emissions", "monsoon"] },
  { name: "Startups & Funding", keywords: ["startup", "venture capital", "IPO", "unicorn"] },
  { name: "Sports", keywords: ["cricket", "IPL", "football", "Olympics"] },
];

const HOW_IT_WORKS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Tags, title: "Tell the agent what matters", text: "Add a topic and the keywords that describe it." },
  { icon: Radar, title: "It scans new articles", text: "Stories that match your keywords are picked out as they are published." },
  { icon: Sparkles, title: "You get the important parts", text: "Relevant developments flow into your AI briefing and alerts." },
];

const KEYWORD_TIPS = [
  "Use specific names, such as “repo rate” instead of “money”.",
  "Add a few synonyms so the agent catches different wording.",
  "Keep it focused. Several narrow topics beat one broad one.",
];

const animationStyles = `
  @keyframes tp-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
  @keyframes tp-fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes tp-pop { from { opacity: 0; transform: translateY(10px) scale(.97); } to { opacity: 1; transform: none; } }
  @keyframes tp-ring { 0% { transform: scale(1); opacity: .55; } 100% { transform: scale(2.8); opacity: 0; } }
  @keyframes tp-sweep { from { transform: translateX(-120%); } to { transform: translateX(360%); } }
  @keyframes tp-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
  @keyframes tp-grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
  .tp-rise { animation: tp-rise .6s cubic-bezier(.22,1,.36,1) both; }
  .tp-fade { animation: tp-fade .3s ease both; }
  .tp-pop { animation: tp-pop .35s cubic-bezier(.22,1,.36,1) both; }
  .tp-ring { animation: tp-ring 1.8s ease-out infinite; }
  .tp-sweep { animation: tp-sweep 2.6s linear infinite; }
  .tp-float { animation: tp-float 3.4s ease-in-out infinite; }
  .tp-grow { transform-origin: top; animation: tp-grow .9s cubic-bezier(.22,1,.36,1) .2s both; }
  @media (prefers-reduced-motion: reduce) {
    .tp-rise, .tp-fade, .tp-pop, .tp-ring, .tp-sweep, .tp-float, .tp-grow { animation: none !important; }
  }
`;

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

function CountUp({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fromRef.current = value;
      setDisplay(value);
      return;
    }

    const from = fromRef.current;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / 700, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(from + (value - from) * eased);
      fromRef.current = next;
      setDisplay(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{display}</>;
}

function SummaryCard({ label, value, index }: { label: string; value: number; index: number }) {
  return (
    <div
      className={`${CARD} tp-rise p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(20,36,58,0.07)]`}
      style={delay(120 + index * 80)}
    >
      <p className="text-xs text-[#737B87]">{label}</p>
      <p className="mt-1 font-serif text-3xl font-bold text-[#14243A]">
        <CountUp value={value} />
      </p>
    </div>
  );
}

function SectionTitle({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <Icon size={19} className="text-[#C62828]" />
        <h3 className="font-serif text-xl font-bold text-[#14243A]">{title}</h3>
      </div>
      <p className="mt-1 text-sm text-[#737B87]">{description}</p>
    </div>
  );
}

function EmptyState({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="tp-fade flex min-h-60 flex-col items-center justify-center rounded-lg border border-dashed border-[#D5D3C9] bg-[#FAFAF8] px-6 py-10 text-center">
      <span className="tp-float flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCEEEE] text-[#C62828]">
        <Icon size={26} />
      </span>
      <h4 className="mt-4 font-serif text-lg font-bold text-[#14243A]">{title}</h4>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#737B87]">{text}</p>
      {children}
    </div>
  );
}

function LiveDot() {
  return (
    <span className="relative flex h-2 w-2 shrink-0">
      <span className="tp-ring absolute inset-0 rounded-full bg-[#C62828]" />
      <span className="relative h-2 w-2 rounded-full bg-[#C62828]" />
    </span>
  );
}

function AgentStatusCard({ activeTopics, activeKeywords }: { activeTopics: number; activeKeywords: number }) {
  const isWorking = activeTopics > 0;

  return (
    <section className={`${CARD} tp-rise overflow-hidden p-5`} style={delay(200)}>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FCEEEE] text-[#C62828]">
          <Radar size={20} />
        </span>
        <div>
          <p className="font-serif text-lg font-bold leading-tight text-[#14243A]">Agent status</p>
          <p className="mt-0.5 flex items-center gap-2 text-xs text-[#737B87]">
            {isWorking ? (
              <>
                <LiveDot />
                Monitoring now
              </>
            ) : (
              "Idle"
            )}
          </p>
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-[#596575]">
        {isWorking
          ? `Watching ${activeTopics} ${activeTopics === 1 ? "topic" : "topics"} through ${activeKeywords} ${activeKeywords === 1 ? "keyword" : "keywords"}.`
          : "Nothing is being monitored yet. Add or activate a topic to put your agent to work."}
      </p>

      {isWorking && (
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#F1E0E0]">
          <span className="tp-sweep block h-full w-1/4 rounded-full bg-[#C62828]" />
        </div>
      )}
    </section>
  );
}

function HowItWorks() {
  return (
    <section className={`${CARD} tp-rise p-5`} style={delay(280)}>
      <h3 className="font-serif text-lg font-bold text-[#14243A]">How your agent works</h3>

      <ol className="relative mt-5 space-y-5">
        <span className="tp-grow absolute bottom-3 left-3.75 top-3 w-px bg-[#E2E1D9]" aria-hidden="true" />

        {HOW_IT_WORKS.map(({ icon: Icon, title, text }, index) => (
          <li key={title} className="tp-rise relative flex gap-4" style={delay(400 + index * 140)}>
            <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2E1D9] bg-white text-[#C62828]">
              <Icon size={15} />
            </span>

            <div>
              <p className="text-sm font-semibold text-[#14243A]">{title}</p>
              <p className="mt-0.5 text-xs leading-5 text-[#737B87]">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function SuggestedTopics({ suggestions, onPick }: { suggestions: SuggestedTopic[]; onPick: (suggestion: SuggestedTopic) => void }) {
  if (suggestions.length === 0) return null;

  return (
    <section className={`${CARD} tp-rise p-5`} style={delay(360)}>
      <h3 className="font-serif text-lg font-bold text-[#14243A]">Suggested for you</h3>
      <p className="mt-1 text-xs text-[#737B87]">One tap to review and add.</p>

      <ul className="mt-4 space-y-2">
        {suggestions.map((suggestion, index) => (
          <li key={suggestion.name} className="tp-rise" style={delay(460 + index * 80)}>
            <button
              type="button"
              onClick={() => onPick(suggestion)}
              className="group flex w-full items-center gap-3 rounded-lg border border-[#E2E1D9] bg-[#FAFAF8] p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#C62828]/40 hover:bg-white hover:shadow-[0_6px_18px_rgba(20,36,58,0.06)]"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-serif text-[15px] font-bold text-[#14243A]">{suggestion.name}</span>
                <span className="mt-0.5 block truncate text-xs text-[#737B87]">{suggestion.keywords.join(", ")}</span>
              </span>

              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#596575] shadow-sm transition group-hover:bg-[#C62828] group-hover:text-white">
                <Plus size={15} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function KeywordTips() {
  return (
    <section className="tp-rise rounded-xl bg-[#14243A] p-5 text-white" style={delay(440)}>
      <div className="flex items-center gap-2">
        <Lightbulb size={18} className="text-[#F2B8B8]" />
        <h3 className="font-serif text-lg font-bold">Writing better keywords</h3>
      </div>

      <ul className="mt-4 space-y-3">
        {KEYWORD_TIPS.map((tip) => (
          <li key={tip} className="flex gap-3 text-sm leading-6 text-white/80">
            <Check size={16} className="mt-1 shrink-0 text-[#F2B8B8]" />
            {tip}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function MyTopicsSection({ onActiveCountChange }: MyTopicsSectionProps) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  const [topics, setTopics] = useState<UserTopic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<UserTopic | null>(null);
  const [topicName, setTopicName] = useState("");
  const [keywords, setKeywords] = useState("");
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(
      new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date())
    );
  }, []);

  const publishActiveCount = useCallback((items: UserTopic[]) => {
    onActiveCountChange?.(items.filter((item) => item.isActive).length);
  }, [onActiveCountChange]);

  const fetchTopics = useCallback(async () => {
    if (!accessToken) return;
    setIsLoading(true);
    setError("");
    try {
      const data = await getUserTopics(accessToken);
      setTopics(data);
      publishActiveCount(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load your topics.");
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, publishActiveCount]);

  useEffect(() => {
    if (isInitialized && accessToken) {
      void fetchTopics();
    } else if (isInitialized && !accessToken) {
      setIsLoading(false);
      onActiveCountChange?.(0);
    }
  }, [isInitialized, accessToken, fetchTopics, onActiveCountChange]);

  const resetForm = () => {
    setTopicName("");
    setKeywords("");
    setEditingTopic(null);
    setError("");
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openSuggestionModal = (suggestion: SuggestedTopic) => {
    resetForm();
    setTopicName(suggestion.name);
    setKeywords(suggestion.keywords.join(", "));
    setIsModalOpen(true);
  };

  const openEditModal = (topic: UserTopic) => {
    setEditingTopic(topic);
    setTopicName(topic.topic);
    setKeywords(topic.keywords.join(", "));
    setError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
    resetForm();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessToken) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    const cleanedKeywords = [...new Set(keywords.split(",").map((word) => word.trim()).filter(Boolean))];
    if (!topicName.trim()) {
      setError("Please enter a topic name.");
      return;
    }
    if (cleanedKeywords.length === 0) {
      setError("Please add at least one keyword.");
      return;
    }
    if (cleanedKeywords.length > MAX_KEYWORDS) {
      setError("Please use no more than 15 keywords.");
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      const payload = { topic: topicName.trim(), keywords: cleanedKeywords };
      if (editingTopic) {
        await updateUserTopic(accessToken, editingTopic._id, payload);
      } else {
        await createUserTopic(accessToken, payload);
      }
      setIsModalOpen(false);
      resetForm();
      await fetchTopics();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save this topic.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (topic: UserTopic) => {
    if (!accessToken) return;
    setError("");
    try {
      await updateUserTopicStatus(accessToken, topic._id, { isActive: !topic.isActive });
      await fetchTopics();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update topic status.");
    }
  };

  const handleDelete = async (topic: UserTopic) => {
    if (!accessToken) return;
    if (!window.confirm(`Are you sure you want to delete "${topic.topic}"?`)) return;
    setError("");
    try {
      await deleteUserTopic(accessToken, topic._id);
      const updatedTopics = topics.filter((item) => item._id !== topic._id);
      setTopics(updatedTopics);
      publishActiveCount(updatedTopics);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete this topic.");
    }
  };

  const filteredTopics = useMemo(() => {
    const query = searchValue.trim().toLowerCase();
    if (!query) return topics;
    return topics.filter((topic) =>
      topic.topic.toLowerCase().includes(query) ||
      topic.keywords.some((keyword) => keyword.toLowerCase().includes(query))
    );
  }, [topics, searchValue]);

  const activeTopics = useMemo(() => topics.filter((topic) => topic.isActive), [topics]);
  const activeCount = activeTopics.length;
  const activeKeywordCount = activeTopics.reduce((total, topic) => total + topic.keywords.length, 0);

  const suggestions = useMemo(() => {
    const existing = new Set(topics.map((topic) => topic.topic.trim().toLowerCase()));
    return SUGGESTED_TOPICS.filter((suggestion) => !existing.has(suggestion.name.toLowerCase())).slice(0, 4);
  }, [topics]);

  if (!isInitialized || isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#C62828] border-t-transparent" />
          <p className="mt-4 text-sm text-[#737B87]">Loading your topics...</p>
        </div>
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className={`${CARD} p-8 text-center`}>
        <p className="font-semibold text-[#14243A]">Your session is unavailable.</p>
        <p className="mt-2 text-sm text-[#737B87]">Please sign in again to manage your topics.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      <style>{animationStyles}</style>

      <header className="tp-rise border-t-4 border-double border-[#14243A] pt-4">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9299A3]">
          <span>{today || "Today"}</span>
          <span className="hidden sm:inline">Personal Topics Desk</span>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C62828]">Personalization</p>

            <h2 className="mt-2 font-serif text-4xl font-bold leading-tight tracking-tight text-[#14243A] sm:text-5xl">
              My Topics<span className="text-[#C62828]">.</span>
            </h2>

            <p className="mt-4 max-w-xl font-serif text-[17px] leading-8 text-[#596575] first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.9] first-letter:text-[#C62828]">
              Choose the subjects you care about. Your AI news agent monitors these interests and finds relevant stories for you.
            </p>
          </div>

          <button type="button" onClick={openCreateModal} className={PRIMARY_BUTTON}>
            <Plus size={17} /> Add topic
          </button>
        </div>

        <div className="mt-6 h-px bg-[#E2E1D9]" />
      </header>

      <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          <section className="grid gap-3 sm:grid-cols-3">
            <SummaryCard label="Total topics" value={topics.length} index={0} />
            <SummaryCard label="Active topics" value={activeCount} index={1} />
            <SummaryCard label="Paused topics" value={topics.length - activeCount} index={2} />
          </section>

          {error && !isModalOpen && (
            <div role="alert" className="tp-pop rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <div className="flex items-center justify-between gap-3">
                <span>{error}</span>
                <button type="button" onClick={() => setError("")} aria-label="Dismiss error"><X size={16} /></button>
              </div>
            </div>
          )}

          <section className={`${CARD} tp-rise p-5 sm:p-6`} style={delay(200)}>
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <SectionTitle icon={Tags} title="Your interests" description="Manage the topics your agent follows." />

              <div className="flex items-center gap-2 rounded-lg border border-[#E2E1D9] bg-white px-3 py-2.5 transition focus-within:border-[#C62828]">
                <Search size={17} className="text-[#9299A3]" />
                <input type="search" value={searchValue} onChange={(event) => setSearchValue(event.target.value)} placeholder="Search topics..." aria-label="Search topics" className="w-full bg-transparent text-sm text-[#14243A] outline-none placeholder:text-[#A0A6AE] sm:w-52" />
              </div>
            </div>

            {topics.length === 0 ? (
              <EmptyState icon={Tags} title="No topics added yet" text="Start by adding subjects you are interested in. Your news agent can then find stories related to them.">
                <button type="button" onClick={openCreateModal} className={`${PRIMARY_BUTTON} mt-5`}><Plus size={16} /> Add your first topic</button>
              </EmptyState>
            ) : filteredTopics.length === 0 ? (
              <EmptyState icon={Search} title="No matching topics" text="Try a different topic name or keyword." />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredTopics.map((topic, index) => (
                  <article
                    key={topic._id}
                    className="tp-rise group relative overflow-hidden rounded-lg border border-[#E2E1D9] bg-[#FAFAF8] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[#C9C6BB] hover:shadow-[0_10px_28px_rgba(20,36,58,0.08)]"
                    style={delay(280 + index * 80)}
                  >
                    {topic.isActive && (
                      <span className="absolute inset-x-0 top-0 h-0.5 overflow-hidden bg-[#F1E0E0]" aria-hidden="true">
                        <span className="tp-sweep block h-full w-1/4 bg-[#C62828]" />
                      </span>
                    )}

                    <div className="flex items-start gap-4">
                      <span className="font-serif text-3xl font-bold leading-none text-[#E2E1D9] transition-colors duration-300 group-hover:text-[#C62828]/40">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className={`flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] ${topic.isActive ? "text-[#C62828]" : "text-[#9299A3]"}`}>
                          {topic.isActive ? (<><LiveDot />Monitoring</>) : "Paused"}
                        </p>

                        <h4 className="mt-1.5 wrap-break-words font-serif text-xl font-bold leading-snug text-[#14243A]">{topic.topic}</h4>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {topic.keywords.map((keyword) => (
                        <span key={keyword} className="rounded-md border border-[#E2E1D9] bg-white px-2.5 py-1.5 text-xs text-[#596575] transition duration-200 hover:-translate-y-px hover:border-[#C62828]/40 hover:text-[#C62828]">
                          {keyword}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11px] text-[#9299A3]">
                        <span>{topic.keywords.length} of {MAX_KEYWORDS} keywords</span>
                      </div>
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#EDEBE4]">
                        <div className="h-full rounded-full bg-[#14243A] transition-[width] duration-700" style={{ width: `${Math.min((topic.keywords.length / MAX_KEYWORDS) * 100, 100)}%` }} />
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E1D9] pt-4">
                      <button type="button" onClick={() => void handleToggleStatus(topic)} className="inline-flex items-center gap-2 text-xs font-semibold text-[#596575] transition hover:text-[#C62828]">
                        <Power size={15} /> {topic.isActive ? "Pause monitoring" : "Activate"}
                      </button>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => openEditModal(topic)} aria-label={`Edit ${topic.topic}`} className="rounded-lg p-2 text-[#737B87] transition hover:bg-white hover:text-[#14243A]"><Pencil size={16} /></button>
                        <button type="button" onClick={() => void handleDelete(topic)} aria-label={`Delete ${topic.topic}`} className="rounded-lg p-2 text-[#737B87] transition hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="grid gap-6 md:grid-cols-2 xl:grid-cols-1 xl:self-start" aria-label="About your agent">
          <AgentStatusCard activeTopics={activeCount} activeKeywords={activeKeywordCount} />
          <HowItWorks />
          <SuggestedTopics suggestions={suggestions} onPick={openSuggestionModal} />
          <KeywordTips />
        </aside>
      </div>

      {isModalOpen && (
        <div className="tp-fade fixed inset-0 z-60 flex items-center justify-center bg-[#14243A]/50 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="topic-modal-title" className="tp-pop w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 id="topic-modal-title" className="font-serif text-2xl font-bold text-[#14243A]">{editingTopic ? "Edit topic" : "Add a topic"}</h3>
                <p className="mt-1 text-sm text-[#737B87]">Define an interest for your news agent to monitor.</p>
              </div>
              <button type="button" onClick={closeModal} aria-label="Close dialog" className="rounded-lg p-2 text-[#737B87] transition hover:bg-[#F7F5F0]"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label htmlFor="topic-name" className="mb-2 block text-sm font-semibold text-[#14243A]">Topic name</label>
                <input id="topic-name" value={topicName} onChange={(event) => setTopicName(event.target.value)} placeholder="e.g. Artificial Intelligence" maxLength={100} required className={FIELD} />
              </div>
              <div>
                <label htmlFor="topic-keywords" className="mb-2 block text-sm font-semibold text-[#14243A]">Keywords</label>
                <textarea id="topic-keywords" value={keywords} onChange={(event) => setKeywords(event.target.value)} placeholder="OpenAI, LLM, machine learning, AI agents" rows={4} required className={`${FIELD} resize-none`} />
                <p className="mt-2 text-xs text-[#9299A3]">Separate keywords with commas. Maximum {MAX_KEYWORDS} keywords.</p>
              </div>
              {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
              <div className="flex justify-end gap-3 border-t border-[#F0EFEA] pt-4">
                <button type="button" disabled={isSaving} onClick={closeModal} className={SECONDARY_BUTTON}>Cancel</button>
                <button type="submit" disabled={isSaving} className={PRIMARY_BUTTON}>
                  {isSaving && <RefreshCw size={15} className="animate-spin" />}
                  {isSaving ? "Saving..." : editingTopic ? "Save changes" : "Create topic"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}