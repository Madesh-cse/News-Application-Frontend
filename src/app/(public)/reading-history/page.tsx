
import {
  Playfair_Display,
  Source_Serif_4,
  Libre_Franklin,
} from "next/font/google";

import ReadingHistoryClient from "@/components/reading-history/ReadingHistoryClient";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-headline",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-body",
  display: "swap",
});

const libreFranklin = Libre_Franklin({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-label",
  display: "swap",
});

export default function ReadingHistoryPage() {
  return (
    <main
      className={`${playfair.variable} ${sourceSerif.variable} ${libreFranklin.variable} min-h-screen bg-[#F7F5F0]`}
    >
      <ReadingHistoryClient />
    </main>
  );
}
