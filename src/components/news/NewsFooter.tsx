
import Link from "next/link";
import { Globe2 } from "lucide-react";

import type { ArticleCategory } from "@/types/article.types";

interface TodayInfo {
  full: string;
  weekday: string;
  day: string;
  monthYear: string;
  time: string;
}

interface NewsFooterProps {
  categories: ArticleCategory[];
  today: TodayInfo;
}

const fHeadline = "font-[family-name:var(--font-headline)]";
const fLabel = "font-[family-name:var(--font-label)]";
const fBody = "font-[family-name:var(--font-body)]";

function DoubleRule() {
  return (
    <div className="space-y-0.75">
      <div className="h-0.5 bg-white/30" />
      <div className="h-px bg-white/30" />
    </div>
  );
}

export default function NewsFooter({
  categories,
  today,
}: NewsFooterProps) {
  return (
    <footer className="mt-20 bg-[#14243A] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 border-b border-white/15 pb-10 md:grid-cols-[1.4fr_1fr]">
          {/* Brand Information */}
          <div className="text-center md:text-left">
            <h2 className={`${fHeadline} text-3xl font-black tracking-tight`}>
              THE DAILY{" "}
              <span className="text-[#D84A4A]">CHRONICLE</span>
            </h2>

            <p
              className={`${fBody} mt-3 max-w-sm text-base italic text-white/60`}
            >
              Independent journalism. Informed perspectives.
            </p>

            <div
              className={`${fLabel} mt-5 flex items-center justify-center gap-2 text-xs uppercase tracking-wider text-white/60 md:justify-start`}
            >
              <Globe2 size={15} />
              News from around the world
            </div>
          </div>

          {/* Category Links */}
          <div>
            <p
              className={`${fLabel} mb-4 text-center text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5A09A] md:text-left`}
            >
              Sections
            </p>

            <div
              className={`${fLabel} flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs uppercase tracking-wider text-white/70 md:justify-start`}
            >
              {categories.map((category) => (
                <Link
                  key={category._id}
                  href={`/news?category=${encodeURIComponent(category.slug)}`}
                  className="transition hover:text-white"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Divider */}
        <div className="mx-auto mt-8 max-w-xs">
          <DoubleRule />
        </div>

        {/* Copyright */}
        <p
          className={`${fLabel} pt-6 text-center text-[11px] tracking-wider text-white/50`}
        >
          © {today.monthYear.split(" ")[1]} The Daily Chronicle. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
}
