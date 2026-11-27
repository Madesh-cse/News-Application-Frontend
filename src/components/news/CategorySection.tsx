
import Link from "next/link";

import type { ArticleCategory } from "@/types/article.types";

type ArticleSort = "newest" | "oldest" | "popular" | "leastPopular";

interface CategorySectionProps {
  categories: ArticleCategory[];
  selectedCategory?: string;
  q?: string;
  source?: string;
  from?: string;
  to?: string;
  sort?: ArticleSort;
}

function buildNewsUrl({
  category,
  q,
  source,
  from,
  to,
  sort,
}: {
  category?: string;
  q?: string;
  source?: string;
  from?: string;
  to?: string;
  sort?: ArticleSort;
}) {
  const params = new URLSearchParams();

  if (category) params.set("category", category);
  if (q) params.set("q", q);
  if (source) params.set("source", source);
  if (from) params.set("from", from);
  if (to) params.set("to", to);

  if (sort && sort !== "newest") {
    params.set("sort", sort);
  }

  const query = params.toString();

  return query ? `/news?${query}#latest` : "/news#latest";
}

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-7 flex items-end justify-between gap-4 border-b-[3px] border-double border-[#14243A] pb-3">
      <div className="flex items-stretch gap-3">
        <span className="w-1 bg-[#C62828]" />

        <div>
          <h2 className="font-(family-name:--font-headline) text-2xl font-black tracking-tight text-[#14243A] sm:text-3xl">
            {title}
          </h2>

          {subtitle && (
            <p className="font-(family-name:--font-body) mt-1 text-sm italic text-[#737B87]">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="border border-dashed border-[#D5D8DE] bg-white px-6 py-14 text-center">
      <p className="font-(family-name:--font-body) text-lg italic text-[#737B87]">
        {children}
      </p>
    </div>
  );
}

export default function CategorySection({
  categories,
  selectedCategory,
  q,
  source,
  from,
  to,
  sort,
}: CategorySectionProps) {
  return (
    <section id="categories" className="mt-16">
      <SectionHeading
        title="Explore Categories"
        subtitle="Browse the newsroom by topic"
      />

      {categories.length === 0 ? (
        <EmptyMessage>No categories available.</EmptyMessage>
      ) : (
        <div className="flex flex-wrap gap-3">
          {categories.map((category) => (
            <Link
              key={category._id}
              href={buildNewsUrl({
                category: category.slug,
                q,
                source,
                from,
                to,
                sort,
              })}
              className={`font-(family-name:--font-body) border px-5 py-2.5 text-base italic transition ${
                selectedCategory === category.slug
                  ? "border-[#C62828] bg-[#FCEEEE] text-[#C62828]"
                  : "border-[#D5D8DE] bg-white text-[#596575] hover:-translate-y-0.5 hover:border-[#C62828] hover:bg-[#FCEEEE] hover:text-[#C62828]"
              }`}
            >
              {category.name}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
