import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

// Neutral grotesk for everything, mono for anything countable, and one
// high-contrast serif reserved for a single accent word (AGENTS.md §4.4).
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
});

export const metadata: Metadata = {
  title: "League Dogy",
  description:
    "A pocket-sized co-pilot that drafts with you, sets up your build, and keeps your item path honest as the game changes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-accent="warm"
      className={`${inter.variable} ${jetbrains.variable} ${instrument.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
