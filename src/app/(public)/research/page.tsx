"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUp, Check, Clock3, Copy, ExternalLink, Globe, Link2, LockKeyhole, Newspaper, Plus, SlidersHorizontal, Sparkles, type LucideIcon } from "lucide-react";
import { Inter, Source_Serif_4 } from "next/font/google";
import { useAuthStore } from "@/store/auth.store";
import { askResearchQuestion } from "@/services/research.service";
import type { ResearchOptions, ResearchResult, ResearchTimeRange } from "@/types/research.types";

const inter = Inter({ subsets: ["latin"], variable: "--rs-sans", display: "swap" });
const serifFont = Source_Serif_4({ subsets: ["latin"], style: ["normal", "italic"], variable: "--rs-serif", display: "swap" });

const sans = "font-[family-name:var(--rs-sans)]";
const serif = "font-[family-name:var(--rs-serif)]";
const fontVars = `${inter.variable} ${serifFont.variable}`;

/* Palette: page white · ink #14181F · muted #5F6672 · line #E3E6EB · navy #14243A · teal #1F7A8C */
const panel = "rounded-xl border border-[#E3E6EB] bg-white";
const sectionLabel = `${sans} text-[13px] font-semibold text-[#5F6672]`;
const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A8C]/40";
const selectClass = `${sans} w-full rounded-lg border border-[#E3E6EB] bg-white px-3 py-2.5 text-sm text-[#14181F] outline-none transition focus:border-[#1F7A8C] focus:ring-2 focus:ring-[#1F7A8C]/15 disabled:opacity-50`;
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

type ResearchTab = "answer" | "sources" | "details";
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
}

type Block = { type: "p" | "h" | "ul" | "ol"; text?: string; items?: string[] };

const TABS: { value: ResearchTab; label: string; icon: LucideIcon }[] = [
  { value: "answer", label: "Answer", icon: Sparkles },
  { value: "sources", label: "Sources", icon: Link2 },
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
  @media (prefers-reduced-motion: reduce) { .rs-rise, .rs-fade, .rs-pop, .rs-shimmer, .rs-live-dot { animation: none !important; } }
`;

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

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
      snippet: pickString(record, ["snippet", "description", "summary", "content"]),
      publishedAt: pickString(record, ["published_at", "publishedAt", "date"]),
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
  return (
    <span className="group relative mx-0.5 inline-block align-baseline">
      <SourceLink source={source} className={`${sans} inline-flex h-[18px] min-w-[18px] -translate-y-[3px] items-center justify-center rounded-full bg-[#E4EEF1] px-1 text-[10px] font-semibold text-[#1F5F6E] transition hover:bg-[#1F7A8C] hover:text-white ${focusRing}`}>
        {source.index}
      </SourceLink>
      <span role="tooltip" className={`${sans} pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-60 -translate-x-1/2 translate-y-1 rounded-lg bg-[#14243A] px-3 py-2 text-left text-xs font-normal leading-5 text-white opacity-0 shadow-lg transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100`}>
        <span className="line-clamp-2 block font-medium">{source.title}</span>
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
    <div className="max-w-[44rem] space-y-5">
      {parseBlocks(answer).map((block, index) => {
        if (block.type === "h") {
          return <h3 key={index} className={`${sans} pt-3 text-lg font-semibold tracking-tight text-[#14181F]`}><InlineText text={block.text ?? ""} sources={sources} /></h3>;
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

function SourceAvatar({ source }: { source: SourceItem }) {
  return (
    <span className={`${sans} flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${source.kind === "internal" ? "bg-[#14243A] text-white" : "bg-[#E9ECF0] text-[#3C424D]"}`}>
      {sourceLabel(source).charAt(0).toUpperCase()}
    </span>
  );
}

function SourceStrip({ sources, onViewAll }: { sources: SourceItem[]; onViewAll: () => void }) {
  const visible = sources.slice(0, 4);

  return (
    <section aria-label="Top sources">
      <div className="mb-3 flex items-center justify-between">
        <p className={`${sectionLabel} flex items-center gap-2`}><Link2 size={15} />Sources</p>
        {sources.length > visible.length && (
          <button type="button" onClick={onViewAll} className={`${sans} text-[13px] font-medium text-[#1F7A8C] transition hover:text-[#14243A]`}>View all {sources.length}</button>
        )}
      </div>
      <div className="-mx-5 flex snap-x gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
        {visible.map((source, position) => (
          <SourceLink key={source.index} source={source} style={delay(position * 70)} className={`rs-rise ${panel} block w-44 shrink-0 snap-start bg-white p-3 transition hover:border-[#14243A]/40 hover:bg-[#F6F7F9] sm:w-auto ${focusRing}`}>
            <span className="flex h-full flex-col justify-between gap-3">
              <span className={`${sans} line-clamp-2 block text-[13px] font-medium leading-5 text-[#14181F]`}>{source.title}</span>
              <span className="flex items-center gap-1.5">
                <SourceAvatar source={source} />
                <span className={`${sans} truncate text-[11px] text-[#5F6672]`}>{sourceLabel(source)}</span>
                <span className={`${sans} ml-auto text-[11px] font-semibold text-[#1F7A8C]`}>{source.index}</span>
              </span>
            </span>
          </SourceLink>
        ))}
      </div>
    </section>
  );
}

function SourceCard({ source }: { source: SourceItem }) {
  return (
    <SourceLink
      source={source}
      className={`${panel} group flex min-w-0 items-center gap-3 p-3 transition hover:border-[#1F7A8C]/50 hover:bg-[#F6F7F9] ${focusRing}`}
    >
      <SourceAvatar source={source} />
      <span className="min-w-0 flex-1">
        <span className={`${sans} block truncate text-[11px] text-[#8A919C]`}>
          {sourceLabel(source)}
        </span>

        <span className={`${sans} mt-1 block line-clamp-2 text-[13px] font-medium leading-5 text-[#14181F] group-hover:text-[#1F5F6E]`}>
          {source.title}
        </span>
      </span>

      <ExternalLink
        size={13}
        className="shrink-0 text-[#8A919C]"
      />
    </SourceLink>
  );
}


function ResearchHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E3E6EB] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-3">
        <Link href="/news" className={`${sans} inline-flex items-center gap-2 text-sm text-[#5F6672] transition hover:text-[#14181F] ${focusRing}`}>
          <ArrowLeft size={15} />
          Newsroom
        </Link>
        <p className={`${sans} flex items-center gap-2 text-sm font-semibold text-[#14181F]`}>
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#14243A] text-white"><Sparkles size={13} /></span>
          Chronicle Research
        </p>
        <span className="w-16" aria-hidden="true" />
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
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {!compact && question.length > 0 && <span className={`${sans} rs-fade text-xs tabular-nums text-[#9AA1AC]`}>{question.length}/2000</span>}
              <button
                type="submit"
                disabled={loading || !question.trim()}
                aria-label="Start research"
                className={`flex h-10 w-10 items-center justify-center rounded-full bg-[#14243A] text-white transition hover:bg-[#0D1A2C] active:scale-95 disabled:cursor-not-allowed disabled:bg-[#D5D9E0] disabled:active:scale-100 ${focusRing}`}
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
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#14243A] text-white"><Sparkles size={23} /></div>
        <h1 className={`${serif} mt-6 text-4xl font-semibold tracking-tight text-[#14181F] sm:text-5xl`}>What do you want to know?</h1>
        <p className={`${sans} mx-auto mt-3 max-w-md text-[15px] leading-6 text-[#5F6672]`}>Ask a question. Chronicle Research reads our published news and the wider web, then answers with sources you can open.</p>
      </div>

      <div className="rs-rise mt-8" style={delay(100)}>
        <Composer {...composerProps} />
      </div>

      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {SUGGESTIONS.map((suggestion, position) => (
          <li key={suggestion} className="rs-rise" style={delay(220 + position * 70)}>
            <button type="button" onClick={() => onPickSuggestion(suggestion)} disabled={composerProps.loading} className={`${sans} group flex h-full w-full items-start gap-3 rounded-xl border border-[#E3E6EB] bg-white px-3.5 py-3 text-left text-sm leading-5 text-[#3C424D] transition hover:border-[#14243A]/40 hover:bg-[#F6F7F9] ${focusRing}`}>
              <Sparkles size={14} className="mt-0.5 shrink-0 text-[#1F7A8C]" />
              <span className="flex-1">{suggestion}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ResearchProgress({ options }: { options: ResearchOptions }) {
  const steps = [options.include_internal && "Searching Chronicle News", options.include_web && "Searching the web", "Reading sources", "Writing a sourced answer"].filter(Boolean) as string[];
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrent((value) => Math.min(value + 1, steps.length - 1)), 1500);
    return () => window.clearInterval(timer);
  }, [steps.length]);

  return (
    <div role="status" aria-live="polite" className="space-y-7">
      <ul className="space-y-3">
        {steps.map((step, index) => {
          const done = index < current;
          const active = index === current;
          return (
            <li key={step} className={`flex items-center gap-3 transition-opacity duration-300 ${index > current ? "opacity-30" : "opacity-100"}`}>
              <span className="flex h-5 w-5 items-center justify-center">
                {done ? (
                  <span className="rs-pop flex h-5 w-5 items-center justify-center rounded-full bg-[#1F7A8C] text-white"><Check size={12} strokeWidth={3} /></span>
                ) : active ? (
                  <span className="rs-live-dot h-2.5 w-2.5 rounded-full bg-[#1F7A8C]" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-[#C9CFD8]" />
                )}
              </span>
              <span className={`${sans} text-sm ${active ? "font-medium text-[#14181F]" : "text-[#5F6672]"}`}>{step}{active ? "…" : ""}</span>
            </li>
          );
        })}
      </ul>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[0, 1, 2, 3].map((item) => <div key={item} className="rs-shimmer h-[74px] rounded-xl" style={delay(item * 120)} />)}
      </div>

      <div className="max-w-[44rem] space-y-3">
        <div className="rs-shimmer h-3.5 w-full rounded-full" />
        <div className="rs-shimmer h-3.5 w-11/12 rounded-full" />
        <div className="rs-shimmer h-3.5 w-4/5 rounded-full" />
        <div className="rs-shimmer h-3.5 w-2/3 rounded-full" />
      </div>
    </div>
  );
}

function ResultTabs({ active, sourceCount, onChange }: { active: ResearchTab; sourceCount: number; onChange: (tab: ResearchTab) => void }) {
  return (
    <div role="tablist" aria-label="Research views" className="flex gap-1 border-b border-[#E3E6EB]">
      {TABS.map(({ value, label, icon: Icon }) => {
        const selected = active === value;
        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(value)}
            className={`${sans} relative -mb-px inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium transition ${focusRing} ${selected ? "text-[#14181F]" : "text-[#5F6672] hover:text-[#14181F]"}`}
          >
            <Icon size={15} className={selected ? "text-[#1F7A8C]" : ""} />
            {label}
            {value === "sources" && sourceCount > 0 && <span className="rounded-full bg-[#E9ECF0] px-1.5 text-[11px] font-semibold text-[#3C424D]">{sourceCount}</span>}
            <span className={`absolute inset-x-2 bottom-0 h-0.5 origin-left rounded-full bg-[#1F7A8C] transition-transform duration-300 ${selected ? "scale-x-100" : "scale-x-0"}`} />
          </button>
        );
      })}
    </div>
  );
}

function AnswerTab({ result, sources, copied, onCopy, onNewSearch, onViewSources }: { result: ResearchResult; sources: SourceItem[]; copied: boolean; onCopy: () => void; onNewSearch: () => void; onViewSources: () => void }) {
  const [sizeIndex, setSizeIndex] = useState(1);
  const [animate] = useState(() => typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const { visible, done, finish } = useStreamedText(result.answer, animate);

  return (
    <div className="space-y-8">
      {sources.length > 0 && <SourceStrip sources={sources} onViewAll={onViewSources} />}

      <section aria-live="off">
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
          <p className={`${sans} ml-auto text-xs text-[#8A919C]`}>AI can make mistakes. Check important details against the sources.</p>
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
        <p className={`${serif} mt-4 text-lg font-semibold text-[#14181F]`}>Source links aren&apos;t available</p>
        <p className={`${sans} mx-auto mt-1.5 max-w-sm text-sm leading-6 text-[#5F6672]`}>
          This answer used {metadata.retrieved_internal_sources} Chronicle {metadata.retrieved_internal_sources === 1 ? "article" : "articles"} and {metadata.retrieved_web_sources} web {metadata.retrieved_web_sources === 1 ? "source" : "sources"}, but no links were returned with it.
        </p>
      </div>
    );
  }

  const groups: { title: string; items: SourceItem[] }[] = [
    { title: "Chronicle News", items: sources.filter((source) => source.kind === "internal") },
    { title: "From the web", items: sources.filter((source) => source.kind === "web") },
  ];

  return (
    <div className="rs-rise space-y-8">
      {groups.filter((group) => group.items.length > 0).map((group) => (
        <section key={group.title}>
          <p className={`${sectionLabel} mb-3`}>{group.title} ({group.items.length})</p>
          <div className="space-y-3">
            {group.items.map((source) => <SourceCard key={source.index} source={source} />)}
          </div>
        </section>
      ))}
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
      <p className={`${serif} mt-3 text-3xl font-semibold text-[#14181F]`}>{value}</p>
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

interface ThreadViewProps {
  question: string;
  loading: boolean;
  result: ResearchResult | null;
  options: ResearchOptions;
  activeTab: ResearchTab;
  copied: boolean;
  onTabChange: (tab: ResearchTab) => void;
  onCopy: () => void;
  onNewSearch: () => void;
}


function ThreadView({question,loading,result,options,activeTab,copied, onTabChange, onCopy,onNewSearch,}: ThreadViewProps) {
  const sources = result ? readSources(result) : [];
  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-5 pb-8 pt-8">
      <h1 className={`${serif} rs-rise max-w-200 text-3xl font-semibold leading-tight tracking-tight text-[#14181F] sm:text-[2.1rem]`}>
        {result?.question ?? question}
      </h1>
      {loading || !result ? (
        <div className="mt-8">
          <ResearchProgress options={options} />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="min-w-0">
            <ResultTabs
              active={activeTab}
              sourceCount={sources.length}
              onChange={onTabChange}
            />
            <div role="tabpanel" className="pt-6">
              <div hidden={activeTab !== "answer"}>
                <AnswerTab
                  result={result}
                  sources={sources}
                  copied={copied}
                  onCopy={onCopy}
                  onNewSearch={onNewSearch}
                  onViewSources={() => onTabChange("sources")}
                />
              </div>
              {activeTab === "sources" && (
                <SourcesTab sources={sources} result={result} />
              )}
              {activeTab === "details" && (
                <DetailsTab result={result} options={options} />
              )}
            </div>
          </section>
          {/* Sticky right-side sources */}
          <aside className="hidden min-w-0 lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">
              <div className="mb-4 flex items-center justify-between">
                <p className={`${sectionLabel} flex items-center gap-2`}>
                  <Link2 size={15} />
                  Sources
                </p>
                <span className={`${sans} rounded-full bg-[#E9ECF0] px-2 py-0.5 text-xs font-medium text-[#5F6672]`}>
                  {sources.length}
                </span>
              </div>
              <div className="space-y-2">
                {sources.map((source) => (
                  <SourceCard key={source.index} source={source} />
                ))}
              </div>
            </div>
          </aside>
          <div className="lg:hidden">
            <SourcesTab sources={sources} result={result} />
          </div>
        </div>
      )}
    </div>
  );
}

function CenteredMessage({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-24 text-center">
      <div className="rs-rise flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4EEF1] text-[#1F5F6E]"><Icon size={22} /></div>
      <h1 className={`${serif} mt-5 text-3xl font-semibold text-[#14181F]`}>{title}</h1>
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

  const updateOption: UpdateOption = (key, value) => {
    setOptions((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const handleResearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!question.trim()) {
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
      setSubmittedQuestion(question.trim());
      setSubmittedOptions(options);

      const response = await askResearchQuestion(
        {
          question: question.trim(),
          conversation_id: null,
          research_options: options,
        },
        accessToken
      );

      setResult(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete your research.");
    } finally {
      setLoading(false);
    }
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
  };

  const composerProps = { question, options, loading, error, onQuestionChange: setQuestion, onOptionChange: updateOption, onSubmit: handleResearch };
  const inThread = loading || result !== null;

  if (!isInitialized) {
    return (
      <main className={`${fontVars} ${sans} flex min-h-screen items-center justify-center bg-white`}>
        <style>{animationStyles}</style>
        <p className="flex items-center gap-2 text-sm text-[#5F6672]"><span className="rs-live-dot h-1.5 w-1.5 rounded-full bg-[#1F7A8C]" />Checking your session...</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className={`${fontVars} ${sans} flex min-h-screen flex-col bg-white`}>
        <style>{animationStyles}</style>
        <ResearchHeader />
        <CenteredMessage icon={LockKeyhole} title="Sign in to use Chronicle Research" text="Sign in to research news articles and discover information from the wider web.">
          <Link href="/login?next=%2Fresearch" className={`${sans} mt-6 inline-flex rounded-full bg-[#14243A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#0D1A2C] ${focusRing}`}>Sign in</Link>
        </CenteredMessage>
      </main>
    );
  }

  return (
    <main className={`${fontVars} ${sans} relative isolate flex min-h-screen flex-col bg-white text-[#14181F]`}>
      <style>{animationStyles}</style>
      <ResearchHeader />

      {inThread ? (
        <>
          <ThreadView question={submittedQuestion} loading={loading} result={result} options={submittedOptions} activeTab={activeTab} copied={copied} onTabChange={setActiveTab} onCopy={handleCopy} onNewSearch={handleNewSearch} />
          <div className="sticky bottom-0 z-20 bg-gradient-to-t from-white via-white/95 to-transparent pb-5 pt-6">
            <div className="mx-auto max-w-3xl px-5">
              <Composer {...composerProps} compact />
            </div>
          </div>
        </>
      ) : (
        <HomeView {...composerProps} compact={false} onPickSuggestion={setQuestion} />
      )}
    </main>
  );
}