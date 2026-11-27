"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Check, LockKeyhole, Loader2 } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const fHeadline = "font-[family-name:var(--font-headline)]";
const fBody = "font-[family-name:var(--font-body)]";
const fLabel = "font-[family-name:var(--font-label)]";

type ArticleAccessProps = {
  slug: string;
  description: string;
  initialContent: string;
};

type ArticleResponse = {
  success: boolean;
  message?: string;
  data?: {
    content?: string | null;
  };
  access?: {
    authenticated: boolean;
    preview: boolean;
  };
};

function getParagraphs(content: string): string[] {
  return content
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export default function ArticleAccess({
  slug,
  description,
  initialContent,
}: ArticleAccessProps) {
  const [content, setContent] = useState(initialContent);
  const [status, setStatus] = useState<
    "checking" | "guest" | "authenticated" | "error"
  >("checking");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const unlockArticle = async () => {
      const token = sessionStorage.getItem("accessToken");

      if (!token) {
        if (!cancelled) setStatus("guest");
        return;
      }

      if (!API_URL) {
        if (!cancelled) {
          setError("API configuration is missing.");
          setStatus("error");
        }
        return;
      }

      try {
        const response = await fetch(
          `${API_URL.replace(/\/$/, "")}/articles/slug/${encodeURIComponent(slug)}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const result: ArticleResponse = await response.json();

        if (!response.ok || !result.success) {
          if (response.status === 401 || response.status === 403) {
            if (!cancelled) setStatus("guest");
            return;
          }

          throw new Error(result.message || "Unable to load the full article.");
        }

        if (!cancelled) {
          setContent(result.data?.content ?? initialContent);
          setStatus("authenticated");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load the article."
          );
          setStatus("error");
        }
      }
    };

    unlockArticle();

    return () => {
      cancelled = true;
    };
  }, [slug, initialContent]);

  const nextPath = `/news/${slug}`;
  const loginHref = `/login?next=${encodeURIComponent(nextPath)}`;
  const registerHref = `/register?next=${encodeURIComponent(nextPath)}`;

  const paragraphs = getParagraphs(content);
  const hasSeparateContent =
    content.length > 0 &&
    content.toLowerCase() !== description.toLowerCase();

  return (
    <div className="space-y-14">
      {description && (
        <section className="relative border border-[#E2E1D9] bg-white p-6 shadow-[0_18px_50px_rgba(20,36,58,0.05)] sm:p-9">
          <span className="absolute left-0 top-0 h-1 w-24 bg-[#C62828]" />

          <div className="mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-[#C62828]" />
            <p className={`${fLabel} text-[10px] font-bold uppercase tracking-[0.24em] text-[#C62828]`}>
              Article Overview
            </p>
          </div>

          <h2 className={`${fHeadline} text-2xl font-black leading-tight tracking-tight text-[#14243A] sm:text-4xl`}>
            What you need to know
          </h2>

          <p className={`${fBody} mt-6 border-l-[3px] border-[#C62828] pl-5 text-lg italic leading-loose text-[#2B3441] sm:pl-7 sm:text-[1.3rem]`}>
            {description}
          </p>
        </section>
      )}

      {hasSeparateContent && (
        <section>
          <div className="mb-8 border-t-[3px] border-double border-[#14243A] pt-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className={`${fLabel} text-[10px] font-bold uppercase tracking-[0.24em] text-[#C62828]`}>
                  Publisher&apos;s Available Excerpt
                </p>
                <h2 className={`${fHeadline} mt-2 text-3xl font-black tracking-tight text-[#14243A] sm:text-4xl`}>
                  Article Details
                </h2>
              </div>

              <span className={`${fLabel} border border-[#D5D8DE] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#737B87]`}>
                {paragraphs.length} {paragraphs.length === 1 ? "paragraph" : "paragraphs"}
              </span>
            </div>

            <p className={`${fBody} mt-3 text-sm italic text-[#737B87]`}>
              Content provided by the original news publisher.
            </p>
          </div>

          <div className="relative">
            <div className={`space-y-8 ${status === "guest" ? "max-h-136 overflow-hidden" : ""}`}>
              {paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={`${fBody} text-lg leading-[2.1] text-[#2B3441] sm:text-[1.25rem] ${
                    index === 0
                      ? "first-letter:float-left first-letter:mr-4 first-letter:mt-2 first-letter:font-(family-name:--font-headline) first-letter:text-[5.5rem] first-letter:font-black first-letter:leading-[0.75] first-letter:text-[#C62828]"
                      : ""
                  }`}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {status === "guest" && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-linear-to-t from-[#F7F5F0] via-[#F7F5F0]/90 to-transparent" />
            )}
          </div>
        </section>
      )}

      {!description && !content && (
        <section className="border border-dashed border-[#D5D8DE] bg-white p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FCEEEE]">
            <BookOpen size={26} className="text-[#C62828]" />
          </div>
          <h2 className={`${fHeadline} mt-5 text-2xl font-black text-[#14243A]`}>
            Article preview unavailable
          </h2>
          <p className={`${fBody} mx-auto mt-3 max-w-md text-base italic leading-8 text-[#737B87]`}>
            The publisher has not provided an article preview.
          </p>
        </section>
      )}

      {status === "checking" && (
        <div className="space-y-4 border border-[#E2E1D9] bg-white p-6">
          <div className={`${fLabel} flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#737B87]`}>
            <Loader2 size={16} className="animate-spin text-[#C62828]" />
            Checking article access...
          </div>
          <div className="space-y-2.5">
            <div className="h-2.5 w-full animate-pulse bg-[#EFEBE2]" />
            <div className="h-2.5 w-11/12 animate-pulse bg-[#EFEBE2]" />
            <div className="h-2.5 w-4/6 animate-pulse bg-[#EFEBE2]" />
          </div>
        </div>
      )}

      {status === "guest" && (
        <section className="relative -mt-6 overflow-hidden bg-[#14243A] p-8 text-white shadow-[0_30px_80px_rgba(20,36,58,0.25)] sm:p-12">
          <span className="absolute left-0 top-0 h-1 w-28 bg-[#C62828]" />
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full border border-white/10" />

          <div className="relative mx-auto max-w-xl text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#C62828] text-white">
              <LockKeyhole size={24} />
            </div>

            <p className={`${fLabel} mt-6 text-[10px] font-bold uppercase tracking-[0.26em] text-[#E5A09A]`}>
              Reader Membership
            </p>

            <h2 className={`${fHeadline} mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl`}>
              Continue reading{" "}
              <span className="font-normal italic text-[#D9A39D]">the full story</span>
            </h2>

            <p className={`${fBody} mt-5 text-base leading-8 text-white/70`}>
              You&apos;ve reached the end of the free article preview.
              Sign in or create a free account to unlock the complete article.
            </p>

            <ul className="mx-auto mt-7 max-w-sm space-y-3 text-left">
              {[
                "Read every full story, free",
                "Follow topics that matter to you",
                "Pick up where you left off",
              ].map((benefit) => (
                <li key={benefit} className={`${fBody} flex items-center gap-3 text-sm text-white/85`}>
                  <Check size={15} className="shrink-0 text-[#D9A39D]" />
                  {benefit}
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href={registerHref}
                className={`${fLabel} inline-flex items-center justify-center gap-2 bg-[#C62828] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-white transition hover:bg-[#A91F1F]`}
              >
                Create free account
                <ArrowUpRight size={15} />
              </Link>

              <Link
                href={loginHref}
                className={`${fLabel} inline-flex items-center justify-center border border-white/40 px-7 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-white transition hover:border-white hover:bg-white hover:text-[#14243A]`}
              >
                Sign in
              </Link>
            </div>

            <p className={`${fLabel} mt-6 text-[10px] uppercase tracking-[0.18em] text-white/40`}>
              Free to join · No card required
            </p>
          </div>
        </section>
      )}

      {status === "error" && (
        <div role="alert" className="border border-red-200 border-l-4 border-l-[#C62828] bg-red-50 p-6">
          <p className={`${fLabel} text-[10px] font-bold uppercase tracking-[0.22em] text-[#C62828]`}>
            Something went wrong
          </p>
          <p className={`${fBody} mt-2 text-base leading-7 text-red-700`}>{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className={`${fLabel} mt-4 inline-flex items-center gap-2 border border-[#C62828] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#C62828] transition hover:bg-[#C62828] hover:text-white`}
          >
            Try again
          </button>
        </div>
      )}

      <div className="flex items-center justify-center gap-3 pt-4 text-[#C62828]">
        <span className="h-px w-10 bg-[#DCD9D1]" />
        <span aria-hidden="true">&#9632;</span>
        <span className="h-px w-10 bg-[#DCD9D1]" />
      </div>
    </div>
  );
}