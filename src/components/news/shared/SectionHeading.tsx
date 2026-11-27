
import type { ReactNode } from "react";

interface SectionHeadingProps {
  title: string;
  kicker?: string;
  subtitle?: string;
  action?: ReactNode;
}

export default function SectionHeading({
  title,
  kicker,
  subtitle,
  action,
}: SectionHeadingProps) {
  return (
    <div className="mb-7 flex items-end justify-between gap-4 border-b-[3px] border-double border-[#14243A] pb-3">
      <div className="flex items-stretch gap-3">
        <span className="w-1 bg-[#C62828]" />

        <div>
          <h2 className="font-(family-name:--font-headline) text-2xl font-black tracking-tight text-[#14243A] sm:text-3xl">
            {title}
          </h2>

          {subtitle && (
            <p className="font-(family-name:--font-body)` mt-1 text-sm italic text-[#737B87]">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {kicker && (
        <span className="font-(family-name:--font-body)` shrink-0 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C62828]">
          {kicker}
        </span>
      )}

      {action}
    </div>
  );
}
