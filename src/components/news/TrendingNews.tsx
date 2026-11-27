
import Link from "next/link";
import { TrendingUp, Eye } from "lucide-react";
import type { Article } from "@/types/article.types";

interface TrendingNewsProps {
  articles: Article[];
}

export default function TrendingNews({
  articles,
}: TrendingNewsProps) {
  return (
    <section className="mt-14">
      <div className="mb-6 flex items-end justify-between border-b-[3px] border-double border-[#14243A] pb-3">
        <div>
          <h2 className="font-(family-name:--font-headline) text-2xl font-black text-[#14243A] sm:text-3xl">
            Trending Stories
          </h2>
          <p className="mt-1 text-sm italic text-[#737B87]">
            Stories readers are following
          </p>
        </div>

        <TrendingUp className="text-[#C62828]" size={24} />
      </div>

      {articles.length === 0 ? (
        <p className="py-6 text-sm text-[#737B87]">
          No trending articles available.
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {articles.slice(0, 6).map((article, index) => (
            <article
              key={article._id}
              className="flex gap-4 border-b border-[#E2E1D9] pb-5"
            >
              <span className="font-(family-name:--font-headline) text-3xl font-black text-[#C62828]/50">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#C62828]">
                  {article.category?.name ?? "News"}
                </p>

                <Link href={`/news/${article.slug}`}>
                  <h3 className="mt-2 font-(family-name:--font-headline) text-lg font-bold leading-snug text-[#14243A] hover:underline">
                    {article.title}
                  </h3>
                </Link>

                <div className="mt-3 flex items-center gap-2 text-xs text-[#9299A3]">
                  <Eye size={13} />
                  {article.viewCount.toLocaleString("en-IN")} views
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
