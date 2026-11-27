
import type { Article } from "@/types/article.types";

interface ArticleImageProps {
  article: Article;
  className?: string;
  showBadge?: boolean;
}

export default function ArticleImage({
  article,
  className = "",
  showBadge = false,
}: ArticleImageProps) {
  const categoryName = article.category?.name ?? "News";

  return (
    <div className={`relative overflow-hidden bg-[#E9E5DC] ${className}`}>
      {article.coverImage ? (
        <div
          role="img"
          aria-label={article.title}
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
          style={{
            backgroundImage: `url("${article.coverImage}")`,
          }}
        />
      ) : (
        <div className="flex h-full min-h-24 items-center justify-center">
          <span className="font-(family-name:--font-label) text-[10px] uppercase tracking-widest text-[#9299A3]">
            Image unavailable
          </span>
        </div>
      )}

      {showBadge && (
        <span className="font-(family-name:--font-label) absolute left-0 top-0 bg-[#C62828] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-white">
          {categoryName}
        </span>
      )}
    </div>
  );
}
