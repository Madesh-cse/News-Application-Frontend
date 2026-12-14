"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUp, Check, ChevronDown, Clock3, Copy, ExternalLink, Globe, Image as ImageIcon, Link2, LockKeyhole, Menu, Newspaper, Plus, Search, SlidersHorizontal, Sparkles, X, type LucideIcon } from "lucide-react";
import { Inter, Libre_Caslon_Text, Playfair_Display } from "next/font/google";
import { useAuthStore } from "@/store/auth.store";
import { askResearchQuestion } from "@/services/research.service";
import type { ResearchImage, ResearchOptions, ResearchResult, ResearchTimeRange } from "@/types/research.types";

const inter = Inter({ subsets: ["latin"], variable: "--rs-sans", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["500", "700", "800", "900"], style: ["normal", "italic"], variable: "--rs-display", display: "swap" });
const caslon = Libre_Caslon_Text({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--rs-serif", display: "swap" });

/* Headlines: Playfair Display · Body copy: Libre Caslon Text · Interface chrome: Inter */
const sans = "font-[family-name:var(--rs-sans)]";
const serif = "font-[family-name:var(--rs-serif)]";
const display = "font-[family-name:var(--rs-display)]";
const fontVars = `${inter.variable} ${playfair.variable} ${caslon.variable}`;

/* Palette: page white · ink #14181F · muted #5F6672 · line #E3E6EB · navy #14243A · teal #1F7A8C */
const panel = "rounded-xl border border-[#E3E6EB] bg-white";
const sectionLabel = `${sans} text-[13px] font-semibold text-[#5F6672]`;
const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A8C]/40";
const selectClass = `${sans} w-full rounded-lg border border-[#E3E6EB] bg-white px-3 py-2.5 text-base text-[#14181F] outline-none transition focus:border-[#1F7A8C] focus:ring-2 focus:ring-[#1F7A8C]/15 disabled:opacity-50 sm:text-sm`;
const ghostButton = `${sans} inline-flex items-center gap-2 rounded-full border border-[#E3E6EB] bg-white px-3.5 py-2 text-[13px] font-medium text-[#3C424D] transition hover:border-[#C9CFD8] hover:bg-[#F1F3F6] ${focusRing}`;

const DEFAULT_OPTIONS: ResearchOptions = {
  include_internal: true,
  include_web: true,
  max_internal_sources: 5,
  max_web_sources: 5,
  time_range: "any",
};

const TIME_RANGES: { value: ResearchTimeRange; label: string }[] = [
  { value: "day", label: "Past 24 hours" },
  { value: "week", label: "Past week" },
  { value: "month", label: "Past month" },
  { value: "year", label: "Past year" },
  { value: "any", label: "Any time" },
];

const SOURCE_LIMITS = [3, 5, 7, 10];

const SUGGESTIONS = [
  "How have RBI interest rate decisions affected India's economy?",
  "What are the latest developments in Tamil Nadu politics?",
  "How is inflation affecting food prices in India?",
  "Summarise this week's technology news",
];

const READ_SIZES = [
  { label: "Small", text: "text-[15px]", leading: "leading-[1.8]" },
  { label: "Medium", text: "text-[17px]", leading: "leading-[1.85]" },
  { label: "Large", text: "text-[19px]", leading: "leading-[1.9]" },
];

type ResearchTab = "answer" | "sources" | "images" | "details";
type SourceKind = "internal" | "web";
type UpdateOption = <K extends keyof ResearchOptions>(key: K, value: ResearchOptions[K]) => void;

interface SourceItem {
  index: number;
  kind: SourceKind;
  title: string;
  url: string;
  domain: string;
  snippet: string;
  publishedAt: string;
  image: string;
}

type Block = { type: "p" | "h" | "ul" | "ol"; text?: string; items?: string[] };

const TABS: { value: ResearchTab; label: string; icon: LucideIcon }[] = [
  { value: "answer", label: "Answer", icon: Sparkles },
  { value: "sources", label: "Sources", icon: Link2 },
  { value: "images", label: "Images", icon: ImageIcon },
  { value: "details", label: "Details", icon: SlidersHorizontal },
];

const animationStyles = `
  @keyframes rs-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes rs-fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes rs-shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
  @keyframes rs-pulse-dot { 0%, 100% { transform: scale(1); opacity: .9; } 50% { transform: scale(1.5); opacity: .45; } }
  @keyframes rs-pop { 0% { transform: scale(.4); opacity: 0; } 70% { transform: scale(1.15); } 100% { transform: scale(1); opacity: 1; } }
  .rs-rise { animation: rs-rise .5s cubic-bezier(.22,1,.36,1) both; }
  .rs-fade { animation: rs-fade .4s ease both; }
  .rs-pop { animation: rs-pop .35s cubic-bezier(.22,1,.36,1) both; }
  .rs-shimmer { background: linear-gradient(90deg, #E9ECF0 25%, #F6F7F9 50%, #E9ECF0 75%); background-size: 200% 100%; animation: rs-shimmer 1.6s linear infinite; }
  .rs-live-dot { animation: rs-pulse-dot 1.1s ease-in-out infinite; }
  .rs-glow-inner { transition: border-color .2s ease, box-shadow .2s ease; }
  .rs-glow:focus-within .rs-glow-inner { border-color: #14243A; box-shadow: 0 0 0 3px rgba(20,36,58,.08); }
  .rs-rule { border-top: 3px double #14181F; }
  .rs-dropcap > p:first-child::first-letter { float: left; font-family: var(--rs-display), serif; font-size: 3.7em; font-weight: 800; line-height: .82; padding: .06em .1em 0 0; color: #14181F; }
  @media (prefers-reduced-motion: reduce) { .rs-rise, .rs-fade, .rs-pop, .rs-shimmer, .rs-live-dot { animation: none !important; } }
`;

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

interface HistoryEntry {
  id: string;
  question: string;
  options: ResearchOptions;
  result: ResearchResult;
  createdAt: number;
}

const HISTORY_KEY = "chronicle-research-history";
const MAX_HISTORY = 12;

function loadHistory(): HistoryEntry[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(HISTORY_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((entry) => entry && typeof entry.question === "string" && entry.result) : [];
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]) {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
  } catch {
    /* storage unavailable or full — history is a convenience only */
  }
}

function timeAgo(timestamp: number) {
  const minutes = Math.floor((Date.now() - timestamp) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

/* Lets a hovered [n] citation in the answer light up its source in the right rail. */
const SourceFocusContext = createContext<{ active: number | null; setActive: (index: number | null) => void }>({ active: null, setActive: () => {} });

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;

const pickString = (record: Record<string, unknown>, keys: string[]) => {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
};

const getDomain = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

const sourceLabel = (source: SourceItem) => (source.kind === "internal" ? "Chronicle News" : source.domain || "Web");

const formatSourceDate = (date: string) => {
  const parsed = new Date(date);
  if (!date || Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
};

const prettifyKey = (key: string) => key.replace(/_/g, " ").replace(/^\w/, (letter) => letter.toUpperCase());

const cleanSnippet = (text: string, limit = 200) => {
  const plain = text
    .replace(/\[\d+\s*chars?\]/gi, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(^|\s)#{1,6}\s+/g, " ")
    .replace(/(\*\*|__|\*|`)/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > limit ? `${plain.slice(0, limit).replace(/\s+\S*$/, "")}…` : plain;
};

function normalizeSources(raw: unknown, kind: SourceKind): Omit<SourceItem, "index">[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((entry) => {
    const record = asRecord(entry);
    if (!record) return [];

    const slug = pickString(record, ["slug"]);
    const url = pickString(record, ["url", "link", "article_url", "articleUrl"]) || (kind === "internal" && slug ? `/news/${slug}` : "");
    const resolvedKind: SourceKind = url.startsWith("/") ? "internal" : kind;
    const domain = getDomain(url);

    return [{
      kind: resolvedKind,
      title: pickString(record, ["title", "headline", "name"]) || domain || "Untitled source",
      url,
      domain,
      snippet: cleanSnippet(pickString(record, ["snippet", "description", "summary", "content"])),
      publishedAt: pickString(record, ["published_at", "publishedAt", "date"]),
      image: pickString(record, ["image", "image_url", "imageUrl", "thumbnail", "thumbnail_url", "thumbnailUrl", "og_image"]),
    }];
  });
}

function readSources(result: ResearchResult): SourceItem[] {
  const record = result as unknown as Record<string, unknown>;
  const internal = normalizeSources(record.internal_sources, "internal");
  const web = normalizeSources(record.web_sources, "web");
  const generic = internal.length + web.length === 0 ? normalizeSources(record.sources ?? record.citations, "web") : [];
  const seen = new Set<string>();

  return [...internal, ...web, ...generic]
    .filter((source) => {
      const key = source.url || source.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((source, position) => ({ ...source, index: position + 1 }));
}

function parseBlocks(answer: string): Block[] {
  const blocks: Block[] = [];
  const state = { list: null as Block | null };

  const flush = () => {
    if (state.list) blocks.push(state.list);
    state.list = null;
  };

  for (const raw of answer.split("\n")) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }

    const heading = line.match(/^#{1,4}\s+(.*)$/);
    if (heading) {
      flush();
      blocks.push({ type: "h", text: heading[1] });
      continue;
    }

    const bullet = line.match(/^[-*•]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    const match = bullet ?? numbered;

    if (match) {
      const type = bullet ? "ul" : "ol";
      if (!state.list || state.list.type !== type) {
        flush();
        state.list = { type, items: [] };
      }
      state.list.items?.push(match[1]);
      continue;
    }

    flush();
    blocks.push({ type: "p", text: line });
  }

  flush();
  return blocks;
}

function extractTopics(answer: string) {
  return parseBlocks(answer)
    .filter((block) => block.type === "h")
    .map((block) => (block.text ?? "").replace(/\*\*/g, "").replace(/[:：]\s*$/, ""))
    .filter(Boolean)
    .slice(0, 3);
}

/* Keeps half-streamed markdown ("**bol", "[1") from flashing as raw symbols. */
function closeMarkdown(text: string) {
  let value = text.replace(/\[\d*$/, "");
  if ((value.match(/\*\*/g)?.length ?? 0) % 2 === 1) {
    value = value.endsWith("**") ? value.slice(0, -2) : `${value}**`;
  }
  return value;
}

/* Reveals the answer word by word, like a streamed AI response. */
function useStreamedText(text: string, enabled: boolean) {
  const tokens = useMemo(() => text.match(/\S+\s*/g) ?? [], [text]);
  const [count, setCount] = useState(enabled ? 0 : tokens.length);
  const countRef = useRef(enabled ? 0 : tokens.length);

  useEffect(() => {
    if (!enabled) {
      countRef.current = tokens.length;
      setCount(tokens.length);
      return;
    }

    countRef.current = 0;
    setCount(0);
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      if (countRef.current >= tokens.length) return;
      const steps = Math.floor((now - last) / 28);
      if (steps > 0) {
        last = now;
        countRef.current = Math.min(tokens.length, countRef.current + steps * 2);
        setCount(countRef.current);
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [tokens, enabled]);

  const finish = () => {
    countRef.current = tokens.length;
    setCount(tokens.length);
  };

  return { visible: closeMarkdown(tokens.slice(0, count).join("")), done: count >= tokens.length, finish };
}

function SourceLink({ source, className, style, children }: { source: SourceItem; className?: string; style?: CSSProperties; children: ReactNode }) {
  if (!source.url) return <span className={className} style={style}>{children}</span>;
  if (source.url.startsWith("/")) return <Link href={source.url} className={className} style={style}>{children}</Link>;
  return <a href={source.url} target="_blank" rel="noopener noreferrer" className={className} style={style}>{children}</a>;
}

function CitationChip({ source }: { source: SourceItem }) {
  const { setActive } = useContext(SourceFocusContext);

  return (
    <span
      className="group relative mx-0.5 inline-block align-baseline"
      onMouseEnter={() => setActive(source.index)}
      onMouseLeave={() => setActive(null)}
      onFocus={() => setActive(source.index)}
      onBlur={() => setActive(null)}
    >
      <SourceLink source={source} className={`${sans} inline-flex h-4.5 min-w-4.5 -translate-y-0.75 items-center justify-center rounded-full bg-[#E4EEF1] px-1 text-[10px] font-semibold text-[#1F5F6E] transition hover:bg-[#1F7A8C] hover:text-white ${focusRing}`}>
        {source.index}
      </SourceLink>
      <span role="tooltip" className={`${sans} pointer-events-none absolute hidden sm:block bottom-full left-1/2 z-30 mb-2 w-60 -translate-x-1/2 translate-y-1 rounded-lg bg-[#14243A] px-3 py-2 text-left text-xs font-normal leading-5 text-white opacity-0 shadow-lg transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100`}>
        <span className="line-clamp-2 font-medium">{source.title}</span>
        <span className="mt-0.5 block text-[11px] text-white/60">{sourceLabel(source)}</span>
      </span>
    </span>
  );
}

function InlineText({ text, sources }: { text: string; sources: SourceItem[] }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[\d+\])/g).filter(Boolean);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return <strong key={index} className="font-semibold text-[#14181F]">{part.slice(2, -2)}</strong>;
        }
        const citation = part.match(/^\[(\d+)\]$/);
        if (citation) {
          const source = sources.find((item) => item.index === Number(citation[1]));
          return source ? <CitationChip key={index} source={source} /> : <span key={index}>{part}</span>;
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

function AnswerBody({ answer, sources, sizeIndex }: { answer: string; sources: SourceItem[]; sizeIndex: number }) {
  const size = READ_SIZES[sizeIndex];
  const bodyClass = `${serif} ${size.text} ${size.leading} text-[#242932] transition-[font-size] duration-200`;

  return (
    <div className="rs-dropcap max-w-176 space-y-5">
      {parseBlocks(answer).map((block, index) => {
        if (block.type === "h") {
          return <h3 key={index} className={`${display} pt-3 text-[22px] font-bold leading-snug tracking-tight text-[#14181F]`}><InlineText text={block.text ?? ""} sources={sources} /></h3>;
        }
        if (block.type === "ul" || block.type === "ol") {
          const ListTag = block.type === "ul" ? "ul" : "ol";
          return (
            <ListTag key={index} className={`${bodyClass} space-y-2.5 pl-6 ${block.type === "ul" ? "list-disc" : "list-decimal"} marker:text-[#1F7A8C]`}>
              {block.items?.map((item, itemIndex) => (
                <li key={itemIndex} className="pl-1"><InlineText text={item} sources={sources} /></li>
              ))}
            </ListTag>
          );
        }
        return <p key={index} className={bodyClass}><InlineText text={block.text ?? ""} sources={sources} /></p>;
      })}
    </div>
  );
}

function SourceAvatar({ source, size = 20 }: { source: SourceItem; size?: number }) {
  const [failed, setFailed] = useState(false);
  const box = { width: size, height: size };

  if (source.kind === "web" && source.domain && !failed) {
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(source.domain)}&sz=64`}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="shrink-0 rounded-full bg-[#F1F3F6] object-contain p-0.75"
          style={box}
        />
      </>
    );
  }

  return (
    <span className={`${sans} flex shrink-0 items-center justify-center rounded-full font-bold ${source.kind === "internal" ? "bg-[#14243A] text-white" : "bg-[#E9ECF0] text-[#3C424D]"}`} style={{ ...box, fontSize: Math.max(9, size * 0.45) }}>
      {sourceLabel(source).charAt(0).toUpperCase()}
    </span>
  );
}

function ResearchHeader({ tabs, action, onMenuClick }: { tabs?: ReactNode; action?: ReactNode; onMenuClick?: () => void }) {
  const menuButton = onMenuClick && (
    <button type="button" onClick={onMenuClick} aria-label="Open search history" className={`${sans} flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#14181F] transition hover:bg-[#F1F3F6] lg:hidden ${focusRing}`}>
      <Menu size={20} />
    </button>
  );

  if (tabs) {
    return (
      <header className="sticky top-0 z-30 border-b border-[#E3E6EB] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 sm:gap-3 sm:px-5 xl:max-w-280">
          {menuButton}
          <div className="min-w-0 flex-1 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden">{tabs}</div>
          {action}
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#E3E6EB] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-1">
          {menuButton}
          <Link href="/news" className={`${sans} items-center gap-2 text-sm text-[#5F6672] transition hover:text-[#14181F] ${onMenuClick ? "hidden sm:inline-flex" : "inline-flex"} ${focusRing}`}>
            <ArrowLeft size={15} />
            Newsroom
          </Link>
        </div>
        <p className={`${sans} flex items-center gap-2 text-sm font-semibold text-[#14181F]`}>
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#14243A] text-white"><Sparkles size={13} /></span>
          Chronicle Research
        </p>
        <span className={onMenuClick ? "w-9 sm:w-16" : "w-16"} aria-hidden="true" />
      </div>
    </header>
  );
}

interface ComposerProps {
  question: string;
  options: ResearchOptions;
  loading: boolean;
  error: string;
  compact: boolean;
  onQuestionChange: (value: string) => void;
  onOptionChange: UpdateOption;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

function SourceToggle({ icon: Icon, label, active, disabled, onToggle }: { icon: LucideIcon; label: string; active: boolean; disabled: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      disabled={disabled}
      onClick={onToggle}
      className={`${sans} inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-medium transition disabled:opacity-60 ${focusRing} ${active ? "border-[#1F7A8C]/40 bg-[#E4EEF1] text-[#14405A]" : "border-[#E3E6EB] bg-white text-[#5F6672] hover:bg-[#F1F3F6]"}`}
    >
      <Icon size={14} />
      {label}
      {active && <Check size={13} className="rs-pop" />}
    </button>
  );
}

function Composer({ question, options, loading, error, compact, onQuestionChange, onOptionChange, onSubmit }: ComposerProps) {
  const [showOptions, setShowOptions] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const optionsVisible = !compact || showOptions;

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 200)}px`;
  }, [question, compact]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} className="w-full">
      <div className="rs-glow">
        <div className="rs-glow-inner rounded-[22px] border border-[#E3E6EB] bg-white p-3 shadow-[0_1px_3px_rgba(20,36,58,0.06)]">
          <label htmlFor="research-question" className="sr-only">What would you like to research?</label>
          <textarea
            ref={textareaRef}
            id="research-question"
            value={question}
            onChange={(event) => onQuestionChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={compact ? "Ask a follow-up…" : "Ask anything about the news…"}
            maxLength={2000}
            rows={compact ? 1 : 2}
            disabled={loading}
            className={`${sans} block w-full resize-none bg-transparent px-2 pt-1.5 text-[16px] leading-7 text-[#14181F] outline-none placeholder:text-[#9AA1AC] disabled:opacity-60`}
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex flex-wrap items-center gap-2">
              {optionsVisible && (
                <>
                  <SourceToggle icon={Newspaper} label="Chronicle News" active={options.include_internal} disabled={loading} onToggle={() => onOptionChange("include_internal", !options.include_internal)} />
                  <SourceToggle icon={Globe} label="Web" active={options.include_web} disabled={loading} onToggle={() => onOptionChange("include_web", !options.include_web)} />
                </>
              )}
              {compact && (
                <button type="button" onClick={() => setShowOptions((value) => !value)} aria-expanded={showOptions} className={ghostButton}>
                  <SlidersHorizontal size={14} />
                  Options
                  <ChevronDown size={14} className={`transition-transform ${showOptions ? "rotate-180" : ""}`} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {!compact && question.length > 0 && <span className={`${sans} rs-fade text-xs tabular-nums text-[#9AA1AC]`}>{question.length}/2000</span>}
              <button
                type="submit"
                disabled={loading || !question.trim()}
                aria-label="Start research"
                className={`flex h-10 w-10 items-center justify-center rounded-xl bg-[#14243A] text-white transition hover:bg-[#0D1A2C] active:scale-95 disabled:cursor-not-allowed disabled:bg-[#D5D9E0] disabled:active:scale-100 ${focusRing}`}
              >
                {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <ArrowUp size={18} />}
              </button>
            </div>
          </div>

          {optionsVisible && (
            <div className="rs-fade mt-3 grid gap-3 border-t border-[#EDEFF3] px-1 pt-3 sm:grid-cols-2">
              <label className="block">
                <span className={`${sans} mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#5F6672]`}><Clock3 size={13} />Web research time range</span>
                <select value={options.time_range} disabled={loading} onChange={(event) => onOptionChange("time_range", event.target.value as ResearchTimeRange)} className={selectClass}>
                  {TIME_RANGES.map((range) => <option key={range.value} value={range.value}>{range.label}</option>)}
                </select>
              </label>
              <label className="block">
                <span className={`${sans} mb-1.5 block text-xs font-medium text-[#5F6672]`}>Maximum sources per provider</span>
                <select
                  value={options.include_internal ? options.max_internal_sources : options.max_web_sources}
                  disabled={loading}
                  onChange={(event) => {
                    const limit = Number(event.target.value);
                    onOptionChange("max_internal_sources", limit);
                    onOptionChange("max_web_sources", limit);
                  }}
                  className={selectClass}
                >
                  {SOURCE_LIMITS.map((limit) => <option key={limit} value={limit}>{limit} sources</option>)}
                </select>
              </label>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className={`${sans} rs-rise mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700`}>{error}</div>
      )}
    </form>
  );
}

function HomeView(props: ComposerProps & { onPickSuggestion: (value: string) => void }) {
  const { onPickSuggestion, ...composerProps } = props;

  return (
    <div className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 pb-16 pt-10">
      <div className="rs-rise text-center">
        <p className={`${sans} text-[11px] font-semibold uppercase tracking-[0.28em] text-[#5F6672]`}>Chronicle Research Desk</p>
        <div className="rs-rule mx-auto mt-3 max-w-xs" />
        <h1 className={`${display} mt-6 text-4xl font-black tracking-tight text-[#14181F] sm:text-5xl`}>What do you want to know?</h1>
        <p className={`${serif} mx-auto mt-3 max-w-md text-[16px] italic leading-7 text-[#5F6672]`}>Ask a question. Chronicle Research reads our published news and the wider web, then answers with sources you can open.</p>
      </div>

      <div className="rs-rise mt-8" style={delay(100)}>
        <Composer {...composerProps} />
      </div>

      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {SUGGESTIONS.map((suggestion, position) => (
          <li key={suggestion} className="rs-rise" style={delay(220 + position * 70)}>
            <button type="button" onClick={() => onPickSuggestion(suggestion)} disabled={composerProps.loading} className={`${serif} group flex h-full w-full items-start gap-3 rounded-xl border border-[#E3E6EB] bg-white px-3.5 py-3 text-left text-sm leading-5 text-[#3C424D] transition hover:border-[#14243A]/40 hover:bg-[#F6F7F9] ${focusRing}`}>
              <Sparkles size={14} className="mt-0.5 shrink-0 text-[#1F7A8C]" />
              <span className="flex-1">{suggestion}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TimelineItem({ active, children }: { active?: boolean; children: ReactNode }) {
  return (
    <div className="relative pl-7">
      <span className={`absolute left-0 top-2.5 h-2.5 w-2.5 rounded-full ${active ? "rs-live-dot bg-[#1F7A8C]" : "bg-[#C9CFD8]"}`} />
      {children}
    </div>
  );
}

function SearchChip({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <span className={`${sans} inline-flex max-w-full items-center gap-2 rounded-lg bg-[#F1F3F6] px-3 py-2 text-sm text-[#3C424D]`}>
      <Icon size={14} className="shrink-0 text-[#5F6672]" />
      <span className="truncate">{label}</span>
    </span>
  );
}

function SourceRow({ source }: { source: SourceItem }) {
  return (
    <SourceLink source={source} className={`flex min-w-0 items-center gap-3 px-4 py-2.5 transition hover:bg-[#F6F7F9] ${focusRing}`}>
      <SourceAvatar source={source} />
      <span className={`${sans} min-w-0 flex-1 truncate text-[15px] text-[#14181F]`}>{source.title}</span>
      <span className={`${sans} max-w-36 shrink-0 truncate text-[13px] text-[#8A919C]`}>{sourceLabel(source)}</span>
    </SourceLink>
  );
}

function ProcessPanel({ question, options, sources, count, loading }: { question: string; options: ResearchOptions; sources: SourceItem[]; count: number; loading: boolean }) {
  const [open, setOpen] = useState(true);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (!loading) {
      setOpen(false);
      return;
    }
    setStage(0);
    const timer = window.setTimeout(() => setStage(1), 1400);
    return () => window.clearTimeout(timer);
  }, [loading]);

  const rangeLabel = TIME_RANGES.find((range) => range.value === options.time_range)?.label ?? options.time_range;
  const total = sources.length || count;
  const showSources = !loading && sources.length > 0;

  return (
    <section aria-label="Research process" role={loading ? "status" : undefined}>
      {loading ? (
        <p className={`${sans} flex items-center gap-2 text-[17px] text-[#5F6672]`}>
          <span className="rs-live-dot h-2 w-2 rounded-full bg-[#1F7A8C]" />
          Researching…
        </p>
      ) : (
        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className={`${sans} inline-flex items-center gap-1.5 text-[17px] text-[#5F6672] transition hover:text-[#14181F] ${focusRing}`}>
          Reviewed {total} {total === 1 ? "source" : "sources"}
          <ChevronDown size={16} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
      )}

      {(loading || open) && (
        <div className="rs-fade relative mt-5 space-y-6">
          <span className="absolute bottom-3 left-[4.5px] top-3 w-px bg-[#E3E6EB]" aria-hidden="true" />

          <TimelineItem active={loading}>
            <p className={`${sans} text-[17px] leading-7 text-[#5F6672]`}>Researching your question.</p>

            <p className={`${sans} mt-5 text-[15px] text-[#5F6672]`}>Searching</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <SearchChip icon={Search} label={question} />
              {options.include_internal && <SearchChip icon={Newspaper} label="Chronicle News" />}
              {options.include_web && <SearchChip icon={Globe} label={`Web · ${rangeLabel}`} />}
            </div>

            {(loading ? stage >= 1 : showSources) && (
              <div className="rs-fade">
                <p className={`${sans} mt-6 text-[15px] text-[#5F6672]`}>Reviewing sources{!loading && total > 0 ? ` · ${total}` : ""}</p>
                {loading ? (
                  <div className="mt-2.5 space-y-2 rounded-2xl border border-[#E3E6EB] p-4">
                    {[0, 1, 2].map((item) => <div key={item} className="rs-shimmer h-5 w-full rounded-md" style={delay(item * 120)} />)}
                  </div>
                ) : (
                  <div className="mt-2.5 max-h-88 divide-y divide-[#F1F3F6] overflow-y-auto rounded-2xl border border-[#E3E6EB] py-1">
                    {sources.map((source) => <SourceRow key={source.index} source={source} />)}
                  </div>
                )}
              </div>
            )}
          </TimelineItem>

          {!loading && (
            <TimelineItem>
              <p className={`${sans} text-[17px] leading-7 text-[#5F6672]`}>Finished</p>
            </TimelineItem>
          )}
        </div>
      )}
    </section>
  );
}

function AnswerSkeleton() {
  return (
    <div className="mt-8 max-w-176 space-y-3" aria-hidden="true">
      <div className="rs-shimmer h-3.5 w-full rounded-full" />
      <div className="rs-shimmer h-3.5 w-11/12 rounded-full" />
      <div className="rs-shimmer h-3.5 w-4/5 rounded-full" />
      <div className="rs-shimmer h-3.5 w-2/3 rounded-full" />
    </div>
  );
}

function ResultTabs({ active, sourceCount, imageCount, onChange }: { active: ResearchTab; sourceCount: number; imageCount: number; onChange: (tab: ResearchTab) => void }) {
  const counts: Partial<Record<ResearchTab, number>> = { sources: sourceCount, images: imageCount };

  return (
    <div role="tablist" aria-label="Research views" className="flex gap-1">
      {TABS.map(({ value, label, icon: Icon }) => {
        const selected = active === value;
        const count = counts[value] ?? 0;

        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(value)}
            className={`${sans} relative inline-flex shrink-0 items-center gap-2 px-2.5 py-3.5 text-sm font-medium transition sm:px-3 sm:py-4 sm:text-[15px] ${focusRing} ${selected ? "text-[#14181F]" : "text-[#5F6672] hover:text-[#14181F]"}`}
          >
            <Icon size={16} className={selected ? "text-[#1F7A8C]" : ""} />
            {label}
            {count > 0 && <span className="rounded-full bg-[#E9ECF0] px-1.5 text-[11px] font-semibold text-[#3C424D]">{count}</span>}
            <span className={`absolute inset-x-2 bottom-0 h-0.5 origin-left rounded-full bg-[#1F7A8C] transition-transform duration-300 ${selected ? "scale-x-100" : "scale-x-0"}`} />
          </button>
        );
      })}
    </div>
  );
}

function AnswerTab({ result, sources, copied, onCopy, onNewSearch, animate }: { result: ResearchResult; sources: SourceItem[]; copied: boolean; onCopy: () => void; onNewSearch: () => void; animate: boolean }) {
  const [sizeIndex, setSizeIndex] = useState(1);
  const [shouldAnimate] = useState(() => animate && typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const { visible, done, finish } = useStreamedText(result.answer, shouldAnimate);

  return (
    <div className="space-y-8">
      <section aria-live="off" className="border-t-[3px] border-double border-[#14181F] pt-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className={`${sectionLabel} flex items-center gap-2`}>
            <Sparkles size={15} className="text-[#1F7A8C]" />
            Answer
            {!done && <span className="rs-live-dot h-1.5 w-1.5 rounded-full bg-[#1F7A8C]" aria-label="Writing" />}
          </p>
          <div className="flex items-center gap-1" role="group" aria-label="Text size">
            {READ_SIZES.map((size, index) => (
              <button
                key={size.label}
                type="button"
                onClick={() => setSizeIndex(index)}
                aria-pressed={sizeIndex === index}
                aria-label={`${size.label} text`}
                className={`${sans} flex h-8 w-8 items-center justify-center rounded-lg font-semibold transition ${focusRing} ${sizeIndex === index ? "bg-[#E4EEF1] text-[#14405A]" : "text-[#8A919C] hover:bg-[#EDEFF3]"}`}
                style={{ fontSize: 11 + index * 2 }}
              >
                A
              </button>
            ))}
          </div>
        </div>

        <AnswerBody answer={visible} sources={sources} sizeIndex={sizeIndex} />

        {!done && (
          <button type="button" onClick={finish} className={`${sans} mt-5 text-[13px] font-medium text-[#5F6672] transition hover:text-[#14181F] ${focusRing}`}>
            Show full answer
          </button>
        )}
      </section>

      {done && (
        <div className="rs-fade flex flex-wrap items-center gap-2 border-t border-[#E3E6EB] pt-4">
          <button type="button" onClick={onCopy} className={ghostButton}>
            {copied ? <Check size={14} className="rs-pop text-green-600" /> : <Copy size={14} />}
            {copied ? "Copied" : "Copy answer"}
          </button>
          <button type="button" onClick={onNewSearch} className={ghostButton}>
            <Plus size={14} />
            New search
          </button>
          <p className={`${sans} w-full text-xs text-[#8A919C] sm:ml-auto sm:w-auto`}>AI can make mistakes. Check important details against the sources.</p>
        </div>
      )}
    </div>
  );
}

function SourcesTab({ sources, result }: { sources: SourceItem[]; result: ResearchResult }) {
  const metadata = result.research_metadata;

  if (sources.length === 0) {
    return (
      <div className="rs-rise rounded-xl border border-dashed border-[#D5D9E0] bg-white px-6 py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E4EEF1] text-[#1F5F6E]"><Link2 size={22} /></div>
        <p className={`${display} mt-4 text-lg font-bold text-[#14181F]`}>Source links aren&apos;t available</p>
        <p className={`${serif} mx-auto mt-1.5 max-w-sm text-[15px] leading-6 text-[#5F6672]`}>
          This answer used {metadata.retrieved_internal_sources} Chronicle {metadata.retrieved_internal_sources === 1 ? "article" : "articles"} and {metadata.retrieved_web_sources} web {metadata.retrieved_web_sources === 1 ? "source" : "sources"}, but no links were returned with it.
        </p>
      </div>
    );
  }

  return (
    <div className="rs-rise">
      <p className={`${sans} text-sm text-[#8A919C]`}>
        Search results for: <span className="text-[#3C424D]">{result.question}</span>
      </p>

      <ul className="mt-2 divide-y divide-[#EDEFF3]">
        {sources.map((source, position) => {
          const date = formatSourceDate(source.publishedAt);

          return (
            <li key={source.index} className="rs-rise" style={delay(position * 40)}>
              <SourceLink source={source} className={`group flex items-start gap-4 py-5 ${focusRing}`}>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-3">
                    <SourceAvatar source={source} size={28} />
                    <span className="min-w-0">
                      <span className={`${sans} flex items-center gap-2 text-[15px] font-semibold text-[#14181F]`}>
                        <span className="truncate">{sourceLabel(source)}</span>
                        <span className="shrink-0 rounded-full bg-[#E4EEF1] px-1.5 text-[10px] font-semibold text-[#1F5F6E]">{source.index}</span>
                      </span>
                      <span className={`${sans} block truncate text-[13px] text-[#8A919C]`}>{source.url}</span>
                    </span>
                  </span>

                  <span className={`${display} mt-2.5 line-clamp-2 text-[18px] font-bold leading-snug text-[#1F7A8C] group-hover:underline`}>{source.title}</span>

                  {(source.snippet || date) && (
                    <span className={`${serif} mt-1 line-clamp-2 text-[14.5px] leading-6 text-[#5F6672]`}>
                      {date && <span className="text-[#8A919C]">{date}{source.snippet ? " — " : ""}</span>}
                      {source.snippet}
                    </span>
                  )}
                </span>

                {source.image && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={source.image}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(event) => { event.currentTarget.style.display = "none"; }}
                      className="h-16 w-16 shrink-0 rounded-lg border border-[#E3E6EB] object-cover sm:h-22 sm:w-22"
                    />
                  </>
                )}
              </SourceLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ImagesTab({ images }: { images: ResearchImage[] }) {
  if (!images || images.length === 0) {
    return (
      <div className="rs-rise rounded-xl border border-dashed border-[#D5D9E0] bg-white px-6 py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E4EEF1] text-[#1F5F6E]">
          <ImageIcon size={22} />
        </div>
        <p className={`${display} mt-4 text-lg font-semibold text-[#14181F]`}>No images found</p>
        <p className={`${sans} mx-auto mt-1.5 max-w-sm text-sm leading-6 text-[#5F6672]`}>
          Images related to your research question will appear here when they are available.
        </p>
      </div>
    );
  }

  return (
    <div className="rs-rise space-y-5">
      <div>
        <p className={sectionLabel}>Research images ({images.length})</p>
        <p className={`${sans} mt-1 text-sm text-[#8A919C]`}>Visual references related to your research question.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {images.map((image, index) => (
          <a
            key={`${image.url}-${index}`}
            href={image.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${panel} group overflow-hidden transition hover:border-[#1F7A8C]/50 ${focusRing}`}
          >
            <div className="aspect-4/3 overflow-hidden bg-[#F1F3F6]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt={image.description || `Research image ${index + 1}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>

            <div className="flex items-start justify-between gap-2 p-3">
              <p className={`${sans} line-clamp-2 text-sm leading-5 text-[#3C424D]`}>{image.description || "Research image"}</p>
              <ExternalLink size={14} className="mt-0.5 shrink-0 text-[#8A919C]" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#EDEFF3] py-3 last:border-0">
      <dt className={`${sans} text-sm text-[#5F6672]`}>{label}</dt>
      <dd className={`${sans} text-sm font-medium text-[#14181F]`}>{value}</dd>
    </div>
  );
}

function StatTile({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return (
    <div className={`${panel} p-4`}>
      <Icon size={16} className="text-[#1F7A8C]" />
      <p className={`${display} mt-3 text-3xl font-semibold text-[#14181F]`}>{value}</p>
      <p className={`${sans} mt-0.5 text-xs text-[#5F6672]`}>{label}</p>
    </div>
  );
}

function DetailsTab({ result, options }: { result: ResearchResult; options: ResearchOptions }) {
  const metadata = result.research_metadata;
  const extra = Object.entries(metadata as unknown as Record<string, unknown>).filter(
    ([key, value]) => !key.startsWith("retrieved_") && ["string", "number", "boolean"].includes(typeof value),
  );
  const rangeLabel = TIME_RANGES.find((range) => range.value === options.time_range)?.label ?? options.time_range;

  return (
    <div className="rs-rise space-y-7">
      <div className="grid grid-cols-3 gap-3">
        <StatTile icon={Newspaper} label="Chronicle articles" value={metadata.retrieved_internal_sources} />
        <StatTile icon={Globe} label="Web sources" value={metadata.retrieved_web_sources} />
        <StatTile icon={Link2} label="Total sources" value={metadata.retrieved_internal_sources + metadata.retrieved_web_sources} />
      </div>

      <section>
        <p className={`${sectionLabel} mb-2`}>Search settings</p>
        <dl className={`${panel} px-4`}>
          <DetailRow label="Chronicle News" value={options.include_internal ? "Searched" : "Off"} />
          <DetailRow label="External web" value={options.include_web ? "Searched" : "Off"} />
          <DetailRow label="Web time range" value={rangeLabel} />
          <DetailRow label="Max sources per provider" value={String(options.include_internal ? options.max_internal_sources : options.max_web_sources)} />
        </dl>
      </section>

      {extra.length > 0 && (
        <section>
          <p className={`${sectionLabel} mb-2`}>Run details</p>
          <dl className={`${panel} px-4`}>
            {extra.map(([key, value]) => <DetailRow key={key} label={prettifyKey(key)} value={String(value)} />)}
          </dl>
        </section>
      )}
    </div>
  );
}

function HistorySidebar({ history, activeId, disabled, isOpen, onClose, onNew, onSelect, onDelete, onClear }: { history: HistoryEntry[]; activeId: string | null; disabled: boolean; isOpen: boolean; onClose: () => void; onNew: () => void; onSelect: (entry: HistoryEntry) => void; onDelete: (id: string) => void; onClear: () => void }) {
  return (
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-[#E3E6EB] bg-white transition-[transform,visibility] duration-300 lg:visible lg:z-40 lg:w-64 lg:max-w-none lg:translate-x-0 lg:shadow-none ${isOpen ? "visible translate-x-0 shadow-xl" : "invisible -translate-x-full"}`} aria-label="Research history">
      <div className="flex items-center justify-between gap-2 px-5 pb-3 pt-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#14243A] text-white"><Sparkles size={14} /></span>
          <span className={`${display} text-base font-bold text-[#14181F]`}>Chronicle Research</span>
        </div>
        <button type="button" onClick={onClose} aria-label="Close history" className={`flex h-8 w-8 items-center justify-center rounded-full text-[#5F6672] transition hover:bg-[#F1F3F6] lg:hidden ${focusRing}`}>
          <X size={18} />
        </button>
      </div>

      <div className="px-4 pb-3">
        <button type="button" onClick={onNew} disabled={disabled} className={`${sans} flex w-full items-center gap-2 rounded-xl border border-[#E3E6EB] px-3 py-2.5 text-sm font-medium text-[#3C424D] transition hover:bg-[#F1F3F6] disabled:opacity-50 ${focusRing}`}>
          <Plus size={15} />
          New search
        </button>
      </div>

      <div className="flex items-center justify-between px-5 pb-2 pt-2">
        <p className={sectionLabel}>Recent</p>
        {history.length > 0 && <button type="button" onClick={onClear} className={`${sans} text-xs text-[#8A919C] transition hover:text-[#14181F] ${focusRing}`}>Clear</button>}
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {history.length === 0 ? (
          <p className={`${sans} px-3 py-2 text-[13px] leading-5 text-[#8A919C]`}>Your recent searches will appear here.</p>
        ) : (
          <ul className="space-y-0.5">
            {history.map((entry) => {
              const active = entry.id === activeId;
              return (
                <li key={entry.id} className="group relative">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelect(entry)}
                    aria-current={active ? "page" : undefined}
                    className={`${sans} block w-full rounded-lg px-3 py-2 text-left transition disabled:opacity-60 ${focusRing} ${active ? "bg-[#F1F3F6] text-[#14181F]" : "text-[#3C424D] hover:bg-[#F6F7F9]"}`}
                  >
                    <span className={`line-clamp-2 pr-5 text-[13px] leading-5 ${active ? "font-medium" : ""}`}>{entry.question}</span>
                    <span className="mt-0.5 block text-[11px] text-[#8A919C]">{timeAgo(entry.createdAt)}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Remove from history"
                    onClick={() => onDelete(entry.id)}
                    className={`absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-md text-[#8A919C] opacity-0 transition hover:bg-[#E9ECF0] hover:text-[#14181F] focus-visible:opacity-100 group-hover:opacity-100 ${focusRing}`}
                  >
                    <X size={13} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <div className="border-t border-[#E3E6EB] p-3">
        <Link href="/news" className={`${sans} flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#5F6672] transition hover:bg-[#F6F7F9] hover:text-[#14181F] ${focusRing}`}>
          <Newspaper size={15} />
          Newsroom
        </Link>
      </div>
    </aside>
  );
}

function GoDeeper({ answer, onAsk }: { answer: string; onAsk: (question: string) => void }) {
  const topics = useMemo(() => extractTopics(answer), [answer]);
  if (topics.length === 0) return null;

  return (
    <section className="mt-8 xl:hidden">
      <p className={`${sectionLabel} mb-2.5 flex items-center gap-2`}><Sparkles size={14} />Go deeper</p>
      <ul className="flex flex-wrap gap-2">
        {topics.map((topic) => (
          <li key={topic}>
            <button type="button" onClick={() => onAsk(`Tell me more about ${topic}`)} className={`${sans} rounded-full border border-[#E3E6EB] bg-white px-3.5 py-2 text-left text-[13px] leading-5 text-[#3C424D] transition hover:border-[#14243A]/40 hover:bg-[#F6F7F9] ${focusRing}`}>{topic}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RailSection({ icon: Icon, title, action, children }: { icon: LucideIcon; title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rs-fade">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p className={`${sectionLabel} flex items-center gap-2`}><Icon size={14} />{title}</p>
        {action}
      </div>
      {children}
    </section>
  );
}

function ResearchRail({ result, sources, images, loading, onViewSources, onViewImages, onAsk }: { result: ResearchResult | null; sources: SourceItem[]; images: ResearchImage[]; loading: boolean; onViewSources: () => void; onViewImages: () => void; onAsk: (question: string) => void }) {
  const { active } = useContext(SourceFocusContext);

  const publishers = useMemo(() => {
    const counts = new Map<string, number>();
    sources.forEach((source) => counts.set(sourceLabel(source), (counts.get(sourceLabel(source)) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  }, [sources]);

  const topics = useMemo(() => (result ? extractTopics(result.answer) : []), [result]);

  if (loading || !result) {
    return (
      <div className="space-y-3" aria-hidden="true">
        {[0, 1, 2, 3].map((item) => <div key={item} className="rs-shimmer h-14 rounded-xl" style={delay(item * 120)} />)}
      </div>
    );
  }

  const maxCount = publishers[0]?.[1] ?? 1;
  const linkButton = `${sans} text-xs font-medium text-[#1F7A8C] transition hover:text-[#14243A] ${focusRing}`;

  return (
    <div className="space-y-7">
      {sources.length > 0 && (
        <RailSection icon={Link2} title="Sources" action={sources.length > 6 ? <button type="button" onClick={onViewSources} className={linkButton}>View all {sources.length}</button> : undefined}>
          <div className="-mx-2.5 space-y-0.5">
            {sources.slice(0, 6).map((source) => (
              <SourceLink key={source.index} source={source} className={`flex min-w-0 items-start gap-2.5 rounded-lg border px-2.5 py-2 transition ${focusRing} ${active === source.index ? "border-[#1F7A8C]/60 bg-[#E4EEF1]/60" : "border-transparent hover:bg-[#F6F7F9]"}`}>
                <span className={`${sans} mt-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#E4EEF1] px-1 text-[10px] font-semibold text-[#1F5F6E]`}>{source.index}</span>
                <span className="min-w-0 flex-1">
                  <span className={`${sans} line-clamp-2 text-[13px] leading-5 text-[#14181F]`}>{source.title}</span>
                  <span className={`${sans} mt-0.5 block truncate text-[11px] text-[#8A919C]`}>{sourceLabel(source)}</span>
                </span>
              </SourceLink>
            ))}
          </div>
        </RailSection>
      )}

      {images.length > 0 && (
        <RailSection icon={ImageIcon} title="Images" action={images.length > 4 ? <button type="button" onClick={onViewImages} className={linkButton}>View all {images.length}</button> : undefined}>
          <div className="grid grid-cols-2 gap-2">
            {images.slice(0, 4).map((image, index) => (
              <button key={`${image.url}-${index}`} type="button" onClick={onViewImages} className={`aspect-4/3 overflow-hidden rounded-lg bg-[#F1F3F6] ${focusRing}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt={image.description || `Research image ${index + 1}`} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition duration-300 hover:scale-105" />
              </button>
            ))}
          </div>
        </RailSection>
      )}

      {topics.length > 0 && (
        <RailSection icon={Sparkles} title="Go deeper">
          <ul className="space-y-1.5">
            {topics.map((topic) => (
              <li key={topic}>
                <button type="button" onClick={() => onAsk(`Tell me more about ${topic}`)} className={`${sans} group flex w-full items-start gap-2 rounded-lg border border-[#E3E6EB] px-3 py-2 text-left text-[13px] leading-5 text-[#3C424D] transition hover:border-[#14243A]/40 hover:bg-[#F6F7F9] ${focusRing}`}>
                  <span className="flex-1">{topic}</span>
                  <ArrowUp size={13} className="mt-1 shrink-0 rotate-45 text-[#8A919C] transition group-hover:text-[#14243A]" />
                </button>
              </li>
            ))}
          </ul>
        </RailSection>
      )}

      {publishers.length > 0 && (
        <RailSection icon={Newspaper} title="Coverage">
          <ul className="space-y-2.5">
            {publishers.map(([name, count]) => (
              <li key={name}>
                <div className={`${sans} flex items-center justify-between gap-2 text-xs text-[#5F6672]`}>
                  <span className="truncate">{name}</span>
                  <span className="shrink-0 tabular-nums text-[#8A919C]">{count}</span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-[#EDEFF3]">
                  <div className="h-full rounded-full bg-[#1F7A8C] transition-[width] duration-500" style={{ width: `${(count / maxCount) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </RailSection>
      )}
    </div>
  );
}

interface ThreadViewProps {
  question: string;
  loading: boolean;
  result: ResearchResult | null;
  sources: SourceItem[];
  options: ResearchOptions;
  activeTab: ResearchTab;
  copied: boolean;
  resultKey: number;
  animate: boolean;
  onCopy: () => void;
  onNewSearch: () => void;
  onTabChange: (tab: ResearchTab) => void;
  onAsk: (question: string) => void;
}

function ThreadView({ question, loading, result, sources, options, activeTab, copied, resultKey, animate, onCopy, onNewSearch, onTabChange, onAsk }: ThreadViewProps) {
  const [activeSource, setActiveSource] = useState<number | null>(null);
  const focusValue = useMemo(() => ({ active: activeSource, setActive: setActiveSource }), [activeSource]);
  const shownQuestion = result?.question ?? question;
  const metadata = result?.research_metadata;
  const count = metadata ? metadata.retrieved_internal_sources + metadata.retrieved_web_sources : 0;

  return (
    <SourceFocusContext.Provider value={focusValue}>
      <div className="mx-auto w-full max-w-3xl flex-1 px-5 pb-10 pt-8 xl:grid xl:max-w-280 xl:grid-cols-[minmax(0,1fr)_280px] xl:items-start xl:gap-10">
        <div className="min-w-0">
          <div className="rs-rise flex justify-end">
            <h1 className={`${display} max-w-[85%] rounded-3xl bg-[#F1F3F6] px-4 py-2.5 text-lg font-medium leading-7 text-[#14181F] sm:px-5 sm:py-3 sm:text-[22px] sm:leading-8`}>{shownQuestion}</h1>
          </div>

          {/* Stays mounted so switching tabs never replays the streaming animation. */}
          <div hidden={activeTab !== "answer"} className="mt-8">
            <ProcessPanel question={shownQuestion} options={options} sources={sources} count={count} loading={loading || !result} />
            {loading || !result ? (
              <AnswerSkeleton />
            ) : (
              <div className="mt-8">
                <AnswerTab key={resultKey} result={result} sources={sources} copied={copied} onCopy={onCopy} onNewSearch={onNewSearch} animate={animate} />
                <GoDeeper answer={result.answer} onAsk={onAsk} />
              </div>
            )}
          </div>

          {result && activeTab === "sources" && <div className="mt-8"><SourcesTab sources={sources} result={result} /></div>}
          {result && activeTab === "images" && <div className="mt-8"><ImagesTab images={result.images ?? []} /></div>}
          {result && activeTab === "details" && <div className="mt-8"><DetailsTab result={result} options={options} /></div>}
        </div>

        <aside className="hidden xl:block" aria-label="Research sidebar">
          <div className="sticky top-20 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6 pr-1">
            <ResearchRail result={result} sources={sources} images={result?.images ?? []} loading={loading || !result} onViewSources={() => onTabChange("sources")} onViewImages={() => onTabChange("images")} onAsk={onAsk} />
          </div>
        </aside>
      </div>
    </SourceFocusContext.Provider>
  );
}

function CenteredMessage({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-24 text-center">
      <div className="rs-rise flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4EEF1] text-[#1F5F6E]"><Icon size={22} /></div>
      <h1 className={`${display} mt-5 text-3xl font-semibold text-[#14181F]`}>{title}</h1>
      <p className={`${sans} mt-2 text-sm leading-6 text-[#5F6672]`}>{text}</p>
      {children}
    </div>
  );
}

export default function ResearchPage() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<ResearchOptions>(DEFAULT_OPTIONS);

  const [result, setResult] = useState<ResearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [submittedQuestion, setSubmittedQuestion] = useState("");
  const [submittedOptions, setSubmittedOptions] = useState<ResearchOptions>(DEFAULT_OPTIONS);
  const [activeTab, setActiveTab] = useState<ResearchTab>("answer");
  const [copied, setCopied] = useState(false);

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [resultKey, setResultKey] = useState(0);
  const [animateAnswer, setAnimateAnswer] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  useEffect(() => {
    if (!isSidebarOpen) return;

    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setIsSidebarOpen(false);
    };
    const media = window.matchMedia("(min-width: 1024px)");
    const handleResize = () => {
      if (media.matches) setIsSidebarOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    media.addEventListener("change", handleResize);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
      media.removeEventListener("change", handleResize);
    };
  }, [isSidebarOpen]);

  const updateOption: UpdateOption = (key, value) => {
    setOptions((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const runResearch = async (rawQuestion: string) => {
    const text = rawQuestion.trim();

    if (!text) {
      setError("Please enter a research question.");
      return;
    }

    if (!options.include_internal && !options.include_web) {
      setError("Enable at least one research source.");
      return;
    }

    if (!accessToken || !isAuthenticated) {
      setError("Please sign in to use the Research Assistant.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);
      setActiveTab("answer");
      setSubmittedQuestion(text);
      setSubmittedOptions(options);

      const response = await askResearchQuestion(
        {
          question: text,
          conversation_id: null,
          research_options: options,
        },
        accessToken
      );

      const entry: HistoryEntry = { id: String(Date.now()), question: text, options, result: response.data, createdAt: Date.now() };

      setResult(response.data);
      setQuestion("");
      setAnimateAnswer(true);
      setResultKey((value) => value + 1);
      setActiveHistoryId(entry.id);
      setHistory((previous) => {
        const next = [entry, ...previous.filter((item) => item.question !== text)].slice(0, MAX_HISTORY);
        saveHistory(next);
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete your research.");
    } finally {
      setLoading(false);
    }
  };

  const handleResearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runResearch(question);
  };

  const handleAsk = (nextQuestion: string) => {
    setQuestion(nextQuestion);
    void runResearch(nextQuestion);
  };

  const handleRestore = (entry: HistoryEntry) => {
    setError("");
    setLoading(false);
    setSubmittedQuestion(entry.question);
    setSubmittedOptions(entry.options);
    setResult(entry.result);
    setActiveTab("answer");
    setAnimateAnswer(false);
    setResultKey((value) => value + 1);
    setActiveHistoryId(entry.id);
    setIsSidebarOpen(false);
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((previous) => {
      const next = previous.filter((item) => item.id !== id);
      saveHistory(next);
      return next;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveHistory([]);
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.answer);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleNewSearch = () => {
    setResult(null);
    setQuestion("");
    setError("");
    setSubmittedQuestion("");
    setActiveTab("answer");
    setActiveHistoryId(null);
    setIsSidebarOpen(false);
  };

  const sources = useMemo(() => (result ? readSources(result) : []), [result]);
  const composerProps = { question, options, loading, error, onQuestionChange: setQuestion, onOptionChange: updateOption, onSubmit: handleResearch };
  const inThread = loading || result !== null;

  if (!isInitialized) {
    return (
      <main className={`${fontVars} ${sans} flex min-h-dvh items-center justify-center bg-white`}>
        <style>{animationStyles}</style>
        <p className="flex items-center gap-2 text-sm text-[#5F6672]"><span className="rs-live-dot h-1.5 w-1.5 rounded-full bg-[#1F7A8C]" />Checking your session...</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className={`${fontVars} ${sans} flex min-h-dvh flex-col bg-white`}>
        <style>{animationStyles}</style>
        <ResearchHeader />
        <CenteredMessage icon={LockKeyhole} title="Sign in to use Chronicle Research" text="Sign in to research news articles and discover information from the wider web.">
          <Link href="/login?next=%2Fresearch" className={`${sans} mt-6 inline-flex rounded-full bg-[#14243A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#0D1A2C] ${focusRing}`}>Sign in</Link>
        </CenteredMessage>
      </main>
    );
  }

  return (
    <main className={`${fontVars} ${sans} relative isolate min-h-dvh bg-white text-[#14181F]`}>
      <style>{animationStyles}</style>

      {isSidebarOpen && (
        <button type="button" aria-label="Close history" onClick={() => setIsSidebarOpen(false)} className="rs-fade fixed inset-0 z-40 bg-black/30 lg:hidden" />
      )}

      <HistorySidebar history={history} activeId={activeHistoryId} disabled={loading} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} onNew={handleNewSearch} onSelect={handleRestore} onDelete={handleDeleteHistory} onClear={handleClearHistory} />

      <div className="flex min-h-dvh flex-col lg:pl-64">
        <ResearchHeader
          onMenuClick={() => setIsSidebarOpen(true)}
          tabs={result && !loading ? <ResultTabs active={activeTab} sourceCount={sources.length} imageCount={result.images?.length ?? 0} onChange={setActiveTab} /> : undefined}
          action={result && !loading ? <button type="button" onClick={handleNewSearch} aria-label="New search" className={`${ghostButton} shrink-0 px-3 sm:px-3.5 lg:hidden`}><Plus size={14} /><span className="hidden sm:inline">New search</span></button> : undefined}
        />

        {inThread ? (
          <>
            <ThreadView question={submittedQuestion} loading={loading} result={result} sources={sources} options={submittedOptions} activeTab={activeTab} copied={copied} resultKey={resultKey} animate={animateAnswer} onCopy={handleCopy} onNewSearch={handleNewSearch} onTabChange={setActiveTab} onAsk={handleAsk} />
            <div className="sticky bottom-0 z-20 bg-linear-to-t from-white via-white/95 to-transparent pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6">
              <div className="mx-auto max-w-3xl px-5 xl:grid xl:max-w-280 xl:grid-cols-[minmax(0,1fr)_280px] xl:gap-10">
                <div className="min-w-0">
                  <Composer {...composerProps} compact />
                </div>
              </div>
            </div>
          </>
        ) : (
          <HomeView {...composerProps} compact={false} onPickSuggestion={setQuestion} />
        )}
      </div>
    </main>
  );
}