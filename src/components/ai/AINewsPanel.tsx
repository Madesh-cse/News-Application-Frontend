"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, ArrowLeftRight, ArrowUp, FileText, Languages, Lightbulb, LockKeyhole, Sparkles, Tags, Users, X, type LucideIcon } from "lucide-react";
import { Inter, Source_Serif_4 } from "next/font/google";
import { useAuthStore } from "@/store/auth.store";
import { explainArticle, extractArticleEntities, classifyArticle, analyzeArticleSentiment, translateArticle } from "@/services/ai.service";
import type { ExplanationLevel, NewsExplanation, ExtractedEntity, EntityType, NewsClassification, NewsSentiment, AILanguage, MultilingualNews } from "@/types/ai.types";

const inter = Inter({ subsets: ["latin"], variable: "--ai-sans", display: "swap" });
const serifFont = Source_Serif_4({ subsets: ["latin"], style: ["normal", "italic"], variable: "--ai-serif", display: "swap" });

interface AINewsPanelProps {
  articleId: string;
}

type AITab = "explain" | "entities" | "classification" | "sentiment" | "translate" | "summaries";

interface AITask<T> {
  data: T | null;
  loading: boolean;
  error: string;
  loaded: boolean;
  setError: (message: string) => void;
  run: (request: () => Promise<T>, fallback: string, clear?: boolean) => Promise<void>;
  reset: () => void;
}

const sans = "font-[family-name:var(--ai-sans)]";
const serif = "font-[family-name:var(--ai-serif)]";
const fontVars = `${inter.variable} ${serifFont.variable}`;

const card = "rounded-2xl border border-[#E8E6E0] bg-white p-5 shadow-[0_1px_2px_rgba(20,20,19,0.04)]";
const eyebrow = `${sans} text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8A8880]`;
const bodyText = `${sans} text-[15px] leading-7 text-[#2B2A28]`;
const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14243A]/30";
const primaryButton = `${sans} inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14243A] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#0D1A2C] ${focusRing} disabled:cursor-not-allowed disabled:opacity-60`;
const outlineButton = `${sans} inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E6E0] bg-white px-4 py-2.5 text-sm font-medium text-[#1F1E1D] transition hover:bg-[#F5F4EE] ${focusRing}`;
const selectClass = `${sans} w-full rounded-xl border border-[#E8E6E0] bg-white px-3 py-2.5 text-sm text-[#1F1E1D] outline-none transition focus:border-[#14243A] focus:ring-2 focus:ring-[#14243A]/10 disabled:opacity-50`;

const LEVELS: { value: ExplanationLevel; label: string; hint: string }[] = [
  { value: "beginner", label: "Beginner", hint: "Plain language" },
  { value: "intermediate", label: "Intermediate", hint: "More context" },
  { value: "expert", label: "Expert", hint: "Deep analysis" },
];

const TABS: { value: AITab; label: string; chip: string; icon: LucideIcon }[] = [
  { value: "explain", label: "Explain", chip: "Explain this story", icon: Lightbulb },
  { value: "entities", label: "Entities", chip: "Who is mentioned?", icon: Users },
  { value: "classification", label: "Topics", chip: "What is it about?", icon: Tags },
  { value: "sentiment", label: "Sentiment", chip: "What's the tone?", icon: Activity },
  { value: "translate", label: "Translate", chip: "Translate to Tamil", icon: Languages },
  { value: "summaries", label: "Summaries", chip: "Get summaries", icon: FileText },
];

const LANGUAGES: { value: AILanguage; label: string }[] = [
  { value: "en", label: "English" },
  { value: "ta", label: "Tamil" },
];

const SUMMARY_TYPES = ["short", "medium", "detailed"] as const;

const ENTITY_STYLES: Record<EntityType, { label: string; className: string }> = {
  PERSON: { label: "Person", className: "border-blue-200 bg-blue-50 text-blue-900" },
  ORGANIZATION: { label: "Organization", className: "border-purple-200 bg-purple-50 text-purple-900" },
  COMPANY: { label: "Company", className: "border-indigo-200 bg-indigo-50 text-indigo-900" },
  COUNTRY: { label: "Country", className: "border-emerald-200 bg-emerald-50 text-emerald-900" },
  LOCATION: { label: "Location", className: "border-amber-200 bg-amber-50 text-amber-900" },
  DATE: { label: "Date", className: "border-orange-200 bg-orange-50 text-orange-900" },
  MONEY: { label: "Money", className: "border-green-200 bg-green-50 text-green-900" },
  PERCENTAGE: { label: "Percentage", className: "border-rose-200 bg-rose-50 text-rose-900" },
};

const SENTIMENT_STYLES: Record<NewsSentiment["sentiment"], { label: string; className: string; dot: string }> = {
  POSITIVE: { label: "Positive", className: "border-green-200 bg-green-50 text-green-900", dot: "bg-green-500" },
  NEGATIVE: { label: "Negative", className: "border-red-200 bg-red-50 text-red-900", dot: "bg-red-500" },
  NEUTRAL: { label: "Neutral", className: "border-stone-200 bg-stone-100 text-stone-800", dot: "bg-stone-400" },
  MIXED: { label: "Mixed", className: "border-amber-200 bg-amber-50 text-amber-900", dot: "bg-amber-500" },
  UNCERTAIN: { label: "Uncertain", className: "border-purple-200 bg-purple-50 text-purple-900", dot: "bg-purple-500" },
};

const animationStyles = `
  @keyframes ai-rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes ai-dot { 0%, 80%, 100% { opacity: .25; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }
  @keyframes ai-shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
  @keyframes ai-glow { 0%, 100% { box-shadow: 0 0 0 0 rgba(20,36,58,.18); } 50% { box-shadow: 0 0 0 8px rgba(20,36,58,0); } }
  .ai-rise { animation: ai-rise .45s cubic-bezier(.22,1,.36,1) both; }
  .ai-dot { animation: ai-dot 1.2s ease-in-out infinite; }
  .ai-shimmer { background: linear-gradient(90deg, #EFEDE6 25%, #F8F7F3 50%, #EFEDE6 75%); background-size: 200% 100%; animation: ai-shimmer 1.6s linear infinite; }
  .ai-glow { animation: ai-glow 2.8s ease-in-out infinite; }
  @media (prefers-reduced-motion: reduce) { .ai-rise, .ai-dot, .ai-shimmer, .ai-glow { animation: none !important; } }
`;

const toPercent = (value: number) => Math.min(100, Math.max(0, value * 100));
const languageLabel = (value: AILanguage) => LANGUAGES.find((language) => language.value === value)?.label ?? value;

function useAITask<T>(): AITask<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  const run: AITask<T>["run"] = async (request, fallback, clear = false) => {
    try {
      setLoading(true);
      setError("");
      if (clear) setData(null);
      setData(await request());
      setLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : fallback);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setData(null);
    setError("");
    setLoaded(false);
  };

  return { data, loading, error, loaded, setError, run, reset };
}

function AIAvatar({ size = "sm" }: { size?: "sm" | "md" }) {
  const box = size === "md" ? "h-10 w-10 rounded-xl" : "h-8 w-8 rounded-lg";
  return (
    <div className={`flex shrink-0 items-center justify-center bg-[#14243A] text-white ${box}`}>
      <Sparkles size={size === "md" ? 19 : 16} />
    </div>
  );
}

function UserBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex justify-end">
      <p className={`${sans} max-w-[85%] rounded-2xl rounded-br-md bg-[#EFEDE6] px-4 py-2.5 text-sm leading-6 text-[#1F1E1D]`}>{children}</p>
    </div>
  );
}

function AssistantMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <AIAvatar />
      <div className="min-w-0 flex-1">
        <p className={`${sans} mb-2 text-xs font-semibold text-[#1F1E1D]`}>Chronicle AI</p>
        {children}
      </div>
    </div>
  );
}

function Thinking({ message }: { message: string }) {
  return (
    <div role="status" className="space-y-3">
      <div className="flex items-center gap-1.5">
        {[0, 160, 320].map((ms) => (
          <span key={ms} className="ai-dot h-1.5 w-1.5 rounded-full bg-[#14243A]" style={{ animationDelay: `${ms}ms` }} />
        ))}
        <span className={`${sans} ml-2 text-sm text-[#6B6A66]`}>{message}</span>
      </div>
      <div className="space-y-2">
        <div className="ai-shimmer h-3 w-full rounded-full" />
        <div className="ai-shimmer h-3 w-11/12 rounded-full" />
        <div className="ai-shimmer h-3 w-2/3 rounded-full" />
      </div>
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
      <p className={`${sans} text-sm font-semibold text-red-800`}>Something went wrong</p>
      <p className={`${sans} mt-1 text-sm leading-6 text-red-700`}>{message}</p>
    </div>
  );
}

function Thread<T>({ task, prompt, loadingMessage, children }: { task: AITask<T>; prompt: string; loadingMessage: string; children: React.ReactNode }) {
  if (!task.loading && task.data === null && !task.error) return null;
  return (
    <div className="ai-rise space-y-5">
      <UserBubble>{prompt}</UserBubble>
      <AssistantMessage>
        {task.loading ? (
          <Thinking message={loadingMessage} />
        ) : (
          <div className="space-y-6">
            {task.error && <ErrorMessage message={task.error} />}
            {task.data !== null && children}
          </div>
        )}
      </AssistantMessage>
    </div>
  );
}

function SectionIntro({ title, text }: { title: string; text: string }) {
  return (
    <section>
      <h3 className={`${serif} text-2xl font-semibold tracking-tight text-[#1F1E1D]`}>{title}</h3>
      <p className={`${sans} mt-2 text-sm leading-6 text-[#6B6A66]`}>{text}</p>
    </section>
  );
}

function ResponseSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h4 className={`${serif} text-lg font-semibold text-[#1F1E1D]`}>{title}</h4>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Chip({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`${sans} inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${className}`}>{children}</span>;
}

function RunPanel<T>({ task, onRun, idleText, loadingText, loadedText }: { task: AITask<T>; onRun: () => void; idleText: string; loadingText: string; loadedText: string }) {
  return (
    <div className={card}>
      <button type="button" onClick={onRun} disabled={task.loading} className={primaryButton}>
        <Sparkles size={16} />
        {task.loading ? loadingText : task.loaded ? loadedText : idleText}
      </button>
    </div>
  );
}

function ConfidenceMeter({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-xl border border-[#E8E6E0] bg-[#FAF9F7] p-4">
      <div className="flex items-center justify-between gap-3">
        <h4 className={`${sans} text-sm font-semibold text-[#1F1E1D]`}>{title}</h4>
        <span className={`${sans} text-sm font-semibold tabular-nums text-[#14243A]`}>{toPercent(value).toFixed(1)}%</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E8E6E0]">
        <div className="h-full rounded-full bg-[#14243A] transition-all duration-700" style={{ width: `${toPercent(value)}%` }} />
      </div>
      <p className={`${sans} mt-2 text-xs text-[#8A8880]`}>Model-generated estimate, not a calibrated probability.</p>
    </div>
  );
}

function EvidenceBlock({ evidence }: { evidence: string }) {
  return (
    <blockquote className="rounded-r-xl border-l-2 border-[#C62828] bg-[#FAF9F7] py-3 pl-4 pr-3">
      <p className={eyebrow}>Article evidence</p>
      <p className={`${serif} mt-1.5 text-sm italic leading-6 text-[#4A4945]`}>{evidence}</p>
    </blockquote>
  );
}

function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="space-y-3">
      {items.map((item, index) => (
        <li key={index} className="flex gap-3">
          <span className={`${sans} mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFEDE6] text-xs font-semibold text-[#14243A]`}>{index + 1}</span>
          <p className={bodyText}>{item}</p>
        </li>
      ))}
    </ol>
  );
}

function Takeaways({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ResponseSection title="Key takeaways">
      <NumberedList items={items} />
    </ResponseSection>
  );
}

function AITrigger({ onOpen }: { onOpen: (tab?: AITab) => void }) {
  return (
    <section className={`${card} my-8 p-4 sm:p-5`}>
      <div className="mb-4 flex items-center gap-3 px-1">
        <div className="ai-glow rounded-xl">
          <AIAvatar size="md" />
        </div>
        <div>
          <h3 className={`${serif} text-lg font-semibold leading-tight text-[#1F1E1D]`}>Understand this story with AI</h3>
          <p className={`${sans} text-xs text-[#6B6A66]`}>Explanations, key people, tone and translation, grounded in this article.</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpen()}
        className={`${sans} group flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E8E6E0] bg-[#FAF9F7] py-2.5 pl-4 pr-2.5 text-left transition hover:border-[#C9C6BC] hover:bg-white ${focusRing}`}
      >
        <span className="text-sm text-[#8A8880]">Ask Chronicle AI about this article…</span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#14243A] text-white transition group-hover:bg-[#C62828]">
          <ArrowUp size={16} />
        </span>
      </button>

      <ul className="mt-3 flex flex-wrap gap-2">
        {TABS.map(({ value, chip, icon: Icon }) => (
          <li key={value}>
            <button type="button" onClick={() => onOpen(value)} className={`${sans} inline-flex items-center gap-1.5 rounded-full border border-[#E8E6E0] bg-white px-3 py-1.5 text-xs font-medium text-[#4A4945] transition hover:border-[#14243A] hover:text-[#14243A] ${focusRing}`}>
              <Icon size={13} className="text-[#C62828]" />
              {chip}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DrawerHeader({ onClose }: { onClose: () => void }) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E8E6E0] bg-white px-5 py-4">
      <div className="flex items-center gap-3">
        <AIAvatar size="md" />
        <div>
          <h2 className={`${sans} text-sm font-semibold text-[#1F1E1D]`}>Chronicle AI</h2>
          <p className={`${sans} text-xs text-[#6B6A66]`}>Your intelligent news companion</p>
        </div>
      </div>
      <button type="button" onClick={onClose} aria-label="Close AI assistant" className={`flex h-9 w-9 items-center justify-center rounded-full text-[#6B6A66] transition hover:bg-[#F1EFE9] hover:text-[#1F1E1D] ${focusRing}`}>
        <X size={18} />
      </button>
    </header>
  );
}

function TabNav({ activeTab, onChange }: { activeTab: AITab; onChange: (tab: AITab) => void }) {
  return (
    <nav aria-label="AI features" className="shrink-0 border-b border-[#E8E6E0] bg-white px-4 py-2.5">
      <div className="flex gap-1.5 overflow-x-auto scrollbar-width:none">
        {TABS.map(({ value, label, icon: Icon }) => {
          const active = activeTab === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => onChange(value)}
              aria-current={active ? "page" : undefined}
              className={`${sans} inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium transition ${focusRing} ${active ? "bg-[#14243A] text-white" : "text-[#6B6A66] hover:bg-[#F1EFE9] hover:text-[#1F1E1D]"}`}
            >
              <Icon size={14} />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function GuestNotice({ pathname }: { pathname: string }) {
  const next = encodeURIComponent(pathname);
  return (
    <section className={`${card} p-8 text-center`}>
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1EFE9] text-[#14243A]">
        <LockKeyhole size={22} />
      </div>
      <h3 className={`${serif} mt-5 text-2xl font-semibold text-[#1F1E1D]`}>Sign in to use Chronicle AI</h3>
      <p className={`${sans} mx-auto mt-2 max-w-sm text-sm leading-6 text-[#6B6A66]`}>
        Create a free account to explore article explanations, key figures, summaries and intelligent news insights.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href={`/login?next=${next}`} className={`${sans} rounded-xl bg-[#14243A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#0D1A2C]`}>Sign in</Link>
        <Link href={`/register?next=${next}`} className={`${sans} rounded-xl border border-[#E8E6E0] px-6 py-3 text-sm font-medium text-[#1F1E1D] transition hover:bg-[#F5F4EE]`}>Create free account</Link>
      </div>
    </section>
  );
}

function ExplainTab({ level, task, onLevelChange, onExplain }: { level: ExplanationLevel; task: AITask<NewsExplanation>; onLevelChange: (level: ExplanationLevel) => void; onExplain: () => void }) {
  const result = task.data;
  return (
    <>
      <SectionIntro title="Explain this story" text="Choose a reading level and Chronicle AI will explain the key facts and context behind this report." />
      <div className={card}>
        <p className={eyebrow}>Reading level</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {LEVELS.map((item) => {
            const active = level === item.value;
            return (
              <button
                key={item.value}
                type="button"
                disabled={task.loading}
                aria-pressed={active}
                onClick={() => onLevelChange(item.value)}
                className={`${sans} rounded-xl border px-3 py-3 text-left transition disabled:opacity-50 ${focusRing} ${active ? "border-[#14243A] bg-[#F5F4EE] ring-1 ring-[#14243A]" : "border-[#E8E6E0] bg-white hover:border-[#C9C6BC]"}`}
              >
                <span className="block text-[13px] font-semibold text-[#1F1E1D]">{item.label}</span>
                <span className="mt-0.5 block text-[11px] text-[#6B6A66]">{item.hint}</span>
              </button>
            );
          })}
        </div>
        <button type="button" onClick={onExplain} disabled={task.loading} className={`${primaryButton} mt-4`}>
          <Sparkles size={16} />
          {task.loading ? "Preparing your report..." : result ? "Generate again" : "Explain this story"}
        </button>
      </div>
      <Thread task={task} prompt={`Explain this story at a ${level} level.`} loadingMessage="Analyzing the article and preparing your explanation...">
        {result && (
          <>
            <div>
              <Chip className="border-[#E8E6E0] bg-[#F5F4EE] capitalize text-[#4A4945]">{level} level</Chip>
              <h3 className={`${serif} mt-3 text-xl font-semibold leading-snug text-[#1F1E1D]`}>{result.headline}</h3>
              <p className={`${bodyText} mt-3`}>{result.explanation}</p>
            </div>
            <Takeaways items={result.key_takeaways} />
            {result.important_terms.length > 0 && (
              <ResponseSection title="Terms to know">
                <div className="space-y-2.5">
                  {result.important_terms.map((item, index) => (
                    <div key={`${item.term}-${index}`} className="rounded-xl border border-[#E8E6E0] bg-[#FAF9F7] p-4">
                      <h5 className={`${sans} text-sm font-semibold text-[#14243A]`}>{item.term}</h5>
                      <p className={`${sans} mt-1 text-sm leading-6 text-[#4A4945]`}>{item.meaning}</p>
                    </div>
                  ))}
                </div>
              </ResponseSection>
            )}
            {result.limitations.length > 0 && (
              <section className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <h4 className={`${sans} text-sm font-semibold text-amber-900`}>What we cannot confirm</h4>
                <ul className="mt-2 space-y-1.5">
                  {result.limitations.map((item, index) => (
                    <li key={`limitation-${index}`} className={`${sans} flex gap-2 text-sm leading-6 text-amber-900`}>
                      <span aria-hidden="true">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </Thread>
    </>
  );
}

function EntitiesTab({ task, onRun }: { task: AITask<ExtractedEntity[]>; onRun: () => void }) {
  const entities = task.data ?? [];
  return (
    <>
      <SectionIntro title="Who's in the story?" text="Find the people, companies, countries, locations, dates and figures mentioned in this report." />
      <RunPanel task={task} onRun={onRun} idleText="Identify key figures" loadingText="Examining the report..." loadedText="Extract entities again" />
      <Thread task={task} prompt="Who and what is mentioned in this article?" loadingMessage="Examining the article for names, places, organizations and important details...">
        <p className={`${sans} text-sm text-[#4A4945]`}>
          {entities.length === 0 ? "No supported entities were identified in this article." : `I found ${entities.length} ${entities.length === 1 ? "entity" : "entities"} in this article.`}
        </p>
        <div className="space-y-3">
          {entities.map((entity, index) => {
            const style = ENTITY_STYLES[entity.entity_type];
            return (
              <article key={`${entity.name}-${entity.entity_type}-${index}`} className="rounded-xl border border-[#E8E6E0] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className={`${serif} text-base font-semibold text-[#1F1E1D]`}>{entity.name}</h4>
                  <Chip className={style.className}>{style.label}</Chip>
                </div>
                <p className={`${sans} mt-2 text-sm leading-6 text-[#4A4945]`}>{entity.context}</p>
                <p className={`${serif} mt-3 border-l-2 border-[#C62828] pl-3 text-xs italic leading-5 text-[#6B6A66]`}>{entity.evidence}</p>
              </article>
            );
          })}
        </div>
        <p className={`${sans} text-xs text-[#8A8880]`}>AI-generated entity extraction is informational. Verify names and context against the original report.</p>
      </Thread>
    </>
  );
}

function ClassificationTab({ task, onRun }: { task: AITask<NewsClassification>; onRun: () => void }) {
  const result = task.data;
  return (
    <>
      <SectionIntro title="What is this story about?" text="See the primary topic, related categories and the evidence behind them." />
      <RunPanel task={task} onRun={onRun} idleText="Classify this article" loadingText="Analyzing article topics..." loadedText="Classify article again" />
      <Thread task={task} prompt="What topic is this article about?" loadingMessage="Identifying the main subject and related news categories...">
        {result && (
          <>
            <div>
              <p className={eyebrow}>Primary category</p>
              <h4 className={`${serif} mt-1 text-3xl font-semibold tracking-tight text-[#1F1E1D]`}>{result.primary_category}</h4>
            </div>
            <ResponseSection title="Related topics">
              {result.secondary_categories.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.secondary_categories.map((category) => (
                    <Chip key={category} className="border-[#E8E6E0] bg-white text-[#4A4945]">{category}</Chip>
                  ))}
                </div>
              ) : (
                <p className={`${sans} text-sm text-[#6B6A66]`}>No additional categories identified.</p>
              )}
            </ResponseSection>
            <ConfidenceMeter title="Confidence estimate" value={result.confidence} />
            <ResponseSection title="Reasoning">
              <p className={bodyText}>{result.reasoning}</p>
            </ResponseSection>
            <EvidenceBlock evidence={result.evidence} />
          </>
        )}
      </Thread>
    </>
  );
}

function SentimentTab({ task, onRun }: { task: AITask<NewsSentiment>; onRun: () => void }) {
  const result = task.data;
  return (
    <>
      <SectionIntro title="The tone of the story" text="Understand the overall sentiment of this article and the language behind it." />
      <RunPanel task={task} onRun={onRun} idleText="Analyze article sentiment" loadingText="Analyzing sentiment..." loadedText="Analyze again" />
      <Thread task={task} prompt="What is the overall tone of this article?" loadingMessage="Examining the article's language, tone and key factors...">
        {result && (
          <>
            <div>
              <p className={eyebrow}>Overall sentiment</p>
              <Chip className={`mt-2 px-4 py-1.5 text-sm ${SENTIMENT_STYLES[result.sentiment].className}`}>
                <span className={`h-2 w-2 rounded-full ${SENTIMENT_STYLES[result.sentiment].dot}`} />
                {SENTIMENT_STYLES[result.sentiment].label}
              </Chip>
            </div>
            <ConfidenceMeter title="Confidence estimate" value={result.confidence} />
            <ResponseSection title="Reasoning">
              <p className={bodyText}>{result.reasoning}</p>
            </ResponseSection>
            <ResponseSection title="Key factors">
              {result.key_factors.length > 0 ? <NumberedList items={result.key_factors} /> : <p className={`${sans} text-sm text-[#6B6A66]`}>No key factors were returned.</p>}
            </ResponseSection>
            <EvidenceBlock evidence={result.evidence} />
          </>
        )}
      </Thread>
    </>
  );
}

interface TranslateTabProps {
  task: AITask<MultilingualNews>;
  sourceLanguage: AILanguage;
  targetLanguage: AILanguage;
  onSourceChange: (value: AILanguage) => void;
  onTargetChange: (value: AILanguage) => void;
  onSwitch: () => void;
  onTranslate: () => void;
}

function LanguageSelect({ label, value, disabled, onChange }: { label: string; value: AILanguage; disabled: boolean; onChange: (value: AILanguage) => void }) {
  return (
    <label className="min-w-0">
      <span className={`${sans} mb-1.5 block text-xs font-medium text-[#6B6A66]`}>{label}</span>
      <select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value as AILanguage)} className={selectClass}>
        {LANGUAGES.map((language) => (
          <option key={language.value} value={language.value}>{language.label}</option>
        ))}
      </select>
    </label>
  );
}

function TranslateTab({ task, sourceLanguage, targetLanguage, onSourceChange, onTargetChange, onSwitch, onTranslate }: TranslateTabProps) {
  const result = task.data;
  return (
    <>
      <SectionIntro title="News without language barriers" text="Translate the article and its AI explanations while preserving names, dates, figures and meaning." />
      <div className={card}>
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
          <LanguageSelect label="From" value={sourceLanguage} disabled={task.loading} onChange={onSourceChange} />
          <button type="button" onClick={onSwitch} disabled={task.loading} aria-label="Switch languages" className={`mb-0.5 flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E6E0] text-[#14243A] transition hover:bg-[#F5F4EE] disabled:opacity-50 ${focusRing}`}>
            <ArrowLeftRight size={16} />
          </button>
          <LanguageSelect label="To" value={targetLanguage} disabled={task.loading} onChange={onTargetChange} />
        </div>
        <button type="button" onClick={onTranslate} disabled={task.loading} className={`${primaryButton} mt-4`}>
          <Languages size={16} />
          {task.loading ? "Translating article..." : task.loaded ? "Translate again" : "Translate this article"}
        </button>
      </div>
      <Thread task={task} prompt={`Translate this article from ${languageLabel(sourceLanguage)} to ${languageLabel(targetLanguage)}.`} loadingMessage="Translating the article and preparing its summaries and explanation...">
        {result && (
          <>
            <div>
              <p className={eyebrow}>Translated headline</p>
              <h3 className={`${serif} mt-1 text-xl font-semibold leading-snug text-[#1F1E1D]`}>{result.translated_title}</h3>
              <p className={`${bodyText} mt-2 text-[#4A4945]`}>{result.translated_description}</p>
            </div>
            <ResponseSection title="Full article">
              <p className={`${bodyText} whitespace-pre-wrap`}>{result.translated_content}</p>
            </ResponseSection>
            <ResponseSection title="AI explanation">
              <p className={bodyText}>{result.explanation}</p>
            </ResponseSection>
            <ResponseSection title="Translated summaries">
              <div className="space-y-2.5">
                {([["Short", result.short_summary], ["Medium", result.medium_summary], ["Detailed", result.detailed_summary]] as const).map(([label, summary]) => (
                  <div key={label} className="rounded-xl border border-[#E8E6E0] bg-[#FAF9F7] p-4">
                    <p className={eyebrow}>{label} summary</p>
                    <p className={`${bodyText} mt-1.5`}>{summary}</p>
                  </div>
                ))}
              </div>
            </ResponseSection>
            <Takeaways items={result.key_takeaways} />
          </>
        )}
      </Thread>
    </>
  );
}

function SummaryViewer({ result }: { result: NewsExplanation }) {
  const [type, setType] = useState<(typeof SUMMARY_TYPES)[number]>("short");
  return (
    <div className="ai-rise space-y-5">
      <div className={card}>
        <p className={eyebrow}>Generated from AI explainer</p>
        <h4 className={`${serif} mt-1 text-lg font-semibold leading-snug text-[#1F1E1D]`}>{result.headline}</h4>
        <div role="tablist" aria-label="Summary length" className="mt-4 inline-flex rounded-full bg-[#F1EFE9] p-1">
          {SUMMARY_TYPES.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={type === item}
              onClick={() => setType(item)}
              className={`${sans} rounded-full px-4 py-1.5 text-[13px] font-medium capitalize transition ${focusRing} ${type === item ? "bg-white text-[#1F1E1D] shadow-sm" : "text-[#6B6A66] hover:text-[#1F1E1D]"}`}
            >
              {item}
            </button>
          ))}
        </div>
        <p key={type} className={`${bodyText} ai-rise mt-4`}>{result.summaries[type]}</p>
      </div>
      <Takeaways items={result.key_takeaways} />
    </div>
  );
}

function SummariesTab({ result, onGoExplain }: { result: NewsExplanation | null; onGoExplain: () => void }) {
  return (
    <>
      <SectionIntro title="The story in brief" text="The same story at three levels of detail: short, medium and detailed." />
      {!result ? (
        <div className="rounded-2xl border border-dashed border-[#D8D5CB] bg-white px-6 py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1EFE9] text-[#14243A]">
            <FileText size={22} />
          </div>
          <p className={`${serif} mt-4 text-lg font-semibold text-[#1F1E1D]`}>No summaries yet</p>
          <p className={`${sans} mx-auto mt-1.5 max-w-xs text-sm leading-6 text-[#6B6A66]`}>Generate an explanation first to create the short, medium and detailed summaries.</p>
          <button type="button" onClick={onGoExplain} className={`${outlineButton} mt-5`}>Go to Explain</button>
        </div>
      ) : (
        <>
          <SummaryViewer result={result} />
          <button type="button" onClick={onGoExplain} className={`${outlineButton} w-full`}>Change explanation level</button>
        </>
      )}
    </>
  );
}

function DrawerFooter() {
  return (
    <footer className="shrink-0 border-t border-[#E8E6E0] bg-white px-5 py-3">
      <p className={`${sans} text-center text-[11px] leading-5 text-[#8A8880]`}>AI can make mistakes. Check important information against the original article.</p>
    </footer>
  );
}

export default function AINewsPanel({ articleId }: AINewsPanelProps) {
  const pathname = usePathname() ?? "/";
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AITab>("explain");
  const [level, setLevel] = useState<ExplanationLevel>("beginner");
  const [sourceLanguage, setSourceLanguage] = useState<AILanguage>("en");
  const [targetLanguage, setTargetLanguage] = useState<AILanguage>("ta");

  const explanation = useAITask<NewsExplanation>();
  const entities = useAITask<ExtractedEntity[]>();
  const classification = useAITask<NewsClassification>();
  const sentiment = useAITask<NewsSentiment>();
  const translation = useAITask<MultilingualNews>();

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  function execute<T>(task: AITask<T>, authMessage: string, fallback: string, request: (token: string) => Promise<T>, clear = false) {
    if (!accessToken || !isAuthenticated) {
      task.setError(authMessage);
      return;
    }
    void task.run(() => request(accessToken), fallback, clear);
  }

  const handleExplain = () =>
    execute(explanation, "Please sign in to use the AI News Explainer.", "Unable to generate the explanation.", async (token) => (await explainArticle(articleId, token, level)).data, true);

  const handleExtractEntities = () =>
    execute(entities, "Please sign in to extract article entities.", "Unable to extract entities.", async (token) => (await extractArticleEntities(articleId, token)).data.entities);

  const handleClassify = () =>
    execute(classification, "Please sign in to use AI Topic Classification.", "Unable to classify this article.", async (token) => (await classifyArticle(articleId, token)).data.classification);

  const handleSentiment = () =>
    execute(sentiment, "Please sign in to use AI Sentiment Analysis.", "Unable to analyze article sentiment.", async (token) => (await analyzeArticleSentiment(articleId, token)).data.analysis);

  const handleTranslate = () => {
    if (sourceLanguage === targetLanguage) {
      translation.setError("Please select two different languages.");
      return;
    }
    execute(translation, "Please sign in to use AI Translation.", "Unable to translate this article.", async (token) => (await translateArticle(articleId, token, sourceLanguage, targetLanguage)).data.result, true);
  };

  const handleLevelChange = (value: ExplanationLevel) => {
    setLevel(value);
    explanation.reset();
  };

  const handleSourceChange = (value: AILanguage) => {
    setSourceLanguage(value);
    translation.reset();
    if (value === targetLanguage) setTargetLanguage(value === "en" ? "ta" : "en");
  };

  const handleTargetChange = (value: AILanguage) => {
    setTargetLanguage(value);
    translation.reset();
  };

  const switchLanguages = () => {
    setSourceLanguage(targetLanguage);
    setTargetLanguage(sourceLanguage);
    translation.reset();
  };

  const openPanel = (tab?: AITab) => {
    if (tab) setActiveTab(tab);
    setIsOpen(true);
  };

  if (!isInitialized) {
    return (
      <div className={`${fontVars} ${sans} my-8 flex items-center gap-2 rounded-2xl border border-[#E8E6E0] bg-white px-5 py-4 text-sm text-[#6B6A66]`}>
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#14243A]" />
        Checking your session...
      </div>
    );
  }

  return (
    <div className={`${fontVars} ${sans}`}>
      <style>{animationStyles}</style>
      <AITrigger onOpen={openPanel} />

      <div className={`fixed inset-0 z-100 ${isOpen ? "visible" : "invisible"}`} aria-hidden={!isOpen}>
        <button
          type="button"
          aria-label="Close AI assistant"
          tabIndex={isOpen ? 0 : -1}
          onClick={() => setIsOpen(false)}
          className={`absolute inset-0 h-full w-full bg-[#14130F]/40 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Chronicle AI News Assistant"
          className={`absolute right-0 top-0 flex h-full w-full max-w-xl flex-col bg-[#FAF9F7] text-[#1F1E1D] shadow-[-24px_0_60px_rgba(20,19,15,0.18)] transition-transform duration-300 ease-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}
        >
          <DrawerHeader onClose={() => setIsOpen(false)} />
          <TabNav activeTab={activeTab} onChange={setActiveTab} />

          <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
            {!isAuthenticated ? (
              <GuestNotice pathname={pathname} />
            ) : (
              <div key={activeTab} className="ai-rise space-y-6">
                {activeTab === "explain" && <ExplainTab level={level} task={explanation} onLevelChange={handleLevelChange} onExplain={handleExplain} />}
                {activeTab === "entities" && <EntitiesTab task={entities} onRun={handleExtractEntities} />}
                {activeTab === "classification" && <ClassificationTab task={classification} onRun={handleClassify} />}
                {activeTab === "sentiment" && <SentimentTab task={sentiment} onRun={handleSentiment} />}
                {activeTab === "translate" && (
                  <TranslateTab
                    task={translation}
                    sourceLanguage={sourceLanguage}
                    targetLanguage={targetLanguage}
                    onSourceChange={handleSourceChange}
                    onTargetChange={handleTargetChange}
                    onSwitch={switchLanguages}
                    onTranslate={handleTranslate}
                  />
                )}
                {activeTab === "summaries" && <SummariesTab result={explanation.data} onGoExplain={() => setActiveTab("explain")} />}
              </div>
            )}
          </div>

          <DrawerFooter />
        </aside>
      </div>
    </div>
  );
}