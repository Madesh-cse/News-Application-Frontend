
type AdSize = "skyscraper" | "rectangle" | "banner";

interface AdConfig {
  image?: string;
  href?: string;
  alt?: string;
}

interface AdSlotProps {
  size: AdSize;
  className?: string;
}

const ADS: Record<AdSize, AdConfig> = {
  skyscraper: {},
  rectangle: {},
  banner: {},
};

const AD_BOX: Record<AdSize, string> = {
  skyscraper: "h-[600px] w-[160px]",
  rectangle: "h-[250px] w-[300px]",
  banner: "h-[90px] w-full max-w-[728px]",
};

const AD_LABEL: Record<AdSize, string> = {
  skyscraper: "160 × 600",
  rectangle: "300 × 250",
  banner: "728 × 90",
};

export default function AdSlot({
  size,
  className = "",
}: AdSlotProps) {
  const ad = ADS[size];

  return (
    <aside
      aria-label="Advertisement"
      className={`flex flex-col items-center ${className}`}
    >
      <p className="font-(family-name:--font-label) mb-2 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#9299A3]">
        Advertisement
      </p>

      {ad.image ? (
        <a
          href={ad.href ?? "#"}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className={`group block overflow-hidden ${AD_BOX[size]}`}
        >
          <div
            role="img"
            aria-label={ad.alt ?? "Advertisement"}
            className="h-full w-full bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
            style={{ backgroundImage: `url("${ad.image}")` }}
          />
        </a>
      ) : (
        <div
          className={`flex flex-col items-center justify-center gap-2 border border-dashed border-[#CFCBC0] bg-[#EFEBE2] text-center ${AD_BOX[size]}`}
        >
          <span className="font-(family-name:--font-headline) text-lg font-black italic text-[#B9B3A5]">
            Your ad here
          </span>

          <span className="font-(family-name:--font-label) text-[9px] font-semibold uppercase tracking-[0.22em] text-[#9299A3]">
            {AD_LABEL[size]}
          </span>
        </div>
      )}
    </aside>
  );
}
