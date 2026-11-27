
import type { ReactNode } from "react";

interface EmptyMessageProps {
  children: ReactNode;
}

export default function EmptyMessage({
  children,
}: EmptyMessageProps) {
  return (
    <div className="border border-dashed border-[#D5D8DE] bg-white px-6 py-14 text-center">
      <p className="font-(family-name:--font-body) text-lg italic text-[#737B87]">
        {children}
      </p>
    </div>
  );
}
