
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { Article } from "@/types/article.types";

interface BreakingNewsProps {
  article?: Article;
}

export default function BreakingNews({ article }: BreakingNewsProps) {
  const message = article
    ? article.title
    : "Stay informed. The latest breaking news and updates.";

  return (
    <section className="mt-6 flex overflow-hidden bg-[#14243A] shadow-[0_12px_30px_rgba(20,36,58,0.18)]">
      <div className="font-(family-name:--font-label) flex shrink-0 items-center gap-2 bg-[#C62828] px-4 py-3">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />

        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white sm:text-xs">
          Breaking
        </span>
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-between gap-4 px-4 py-3">
        <p className="font-(family-name:--font-label) truncate text-sm italic text-white/90 sm:text-base">
          {message}
        </p>

        {article && (
          <Link
            href={`/news/${article.slug}`}
            className="font-(family-name:--font-label) hidden shrink-0 items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#E5A09A] transition hover:text-white sm:flex"
          >
            Read
            <ArrowUpRight size={13} />
          </Link>
        )}
      </div>
    </section>
  );
}
