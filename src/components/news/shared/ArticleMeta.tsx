
import { Clock3 } from "lucide-react";

interface ArticleMetaProps {
  date: string | null;
  extra?: string;
  className?: string;
}

export function formatArticleDate(date: string | null) {
  if (!date) return "Recently published";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Recently published";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export default function ArticleMeta({
  date,
  extra,
  className = "",
}: ArticleMetaProps) {
  return (
    <div
      className={`font-(family-name:--font-label) flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-[#9299A3] ${className}`}
    >
      <Clock3 size={13} className="text-[#C62828]" />

      <span>{formatArticleDate(date)}</span>

      {extra && (
        <>
          <span>·</span>
          <span>{extra}</span>
        </>
      )}
    </div>
  );
}
