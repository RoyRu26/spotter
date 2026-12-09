import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { BottomNav, BottomNavStatic } from "@/components/BottomNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Spotter",
  description: "מוצאים מאמן ומתחילים להתאמן",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f4f4f0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="he" dir="rtl" className="h-full antialiased">
      <body className="min-h-full">
        {/* Phone-width app column; on desktop it sits centered. */}
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-canvas sm:border-x sm:border-line">
          <p className="bg-sunken px-4 py-1.5 text-center text-xs text-ink-2">
            נתוני דמה: המאמנים, הביקורות והדירוגים באפליקציה הזו בדויים
          </p>
          <div className="flex flex-1 flex-col">{children}</div>
          <Suspense fallback={<BottomNavStatic />}>
            <BottomNav />
          </Suspense>
        </div>
      </body>
    </html>
  );
}
