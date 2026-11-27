
interface SidebarHeadingProps {
  title: string;
}

export default function SidebarHeading({
  title,
}: SidebarHeadingProps) {
  return (
    <div className="mb-5 flex items-center gap-3 border-b-[3px] border-double border-[#14243A] pb-3">
      <span className="h-5 w-1 bg-[#C62828]" />

      <h2 className="font-(family-name:--font-headline) text-lg font-black tracking-tight text-[#14243A]">
        {title}
      </h2>
    </div>
  );
}
