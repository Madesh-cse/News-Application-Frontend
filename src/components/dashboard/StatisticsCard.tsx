
import type { LucideIcon } from "lucide-react";

interface StatisticsCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  iconColor: string;
  iconBackground: string;
}

export default function StatisticsCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor,
  iconBackground,
}: StatisticsCardProps) {
  return (
    <article className="group rounded-xl border border-[#E2E1D9] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#C62828]/30 hover:shadow-lg hover:shadow-[#14243A]/5 sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#737B87]">
            {title}
          </p>

          <h3 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#14243A] sm:text-4xl">
            {value}
          </h3>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconBackground}`}
        >
          <Icon size={22} className={iconColor} />
        </div>
      </div>

      <div className="mt-5 border-t border-[#F0EFEA] pt-4">
        <p className="text-xs text-[#9299A3]">
          {description}
        </p>
      </div>
    </article>
  );
}
