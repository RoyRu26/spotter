import type { Metadata, Viewport } from "next";
import { Anton, Heebo } from "next/font/google";
import { Suspense } from "react";
import { BottomNavStatic, TopNavStatic } from "@/components/BottomNav";
import { SessionBottomNav, SessionTopNav } from "@/components/Nav";
import { PointerGlow } from "@/components/PointerGlow";
import "./globals.css";

const heebo = Heebo({ subsets: ["latin"], variable: "--font-heebo" });

// Anton carries every display line: names, numerals, headlines. One weight only.
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton" });

export const metadata: Metadata = {
  title: "Spotter",
  description: "Start any sport with the right coach.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" dir="ltr" className={`${heebo.variable} ${anton.variable} h-full antialiased`}>
      <body className="min-h-full">
        <PointerGlow />
        {/* Phone-width column on the track; from sm it sits centered, from lg it opens to the full track. */}
        <div className="track-lines relative mx-auto flex min-h-dvh w-full max-w-md flex-col sm:border-x sm:border-line lg:max-w-[90rem]">
          <p className="border-b border-line px-4 py-1.5 text-center text-xs text-ink-3">
            Demo data: the coaches, reviews and ratings are fictional
          </p>
          <Suspense fallback={<TopNavStatic />}>
            <SessionTopNav />
          </Suspense>
          <div className="flex flex-1 flex-col">{children}</div>
          <Suspense fallback={<BottomNavStatic />}>
            <SessionBottomNav />
          </Suspense>
        </div>
      </body>
    </html>
  );
}
