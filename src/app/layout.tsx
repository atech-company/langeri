import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Amiri, Cormorant_Garamond, Jost, Noto_Kufi_Arabic } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const sans = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jost",
  display: "swap",
});

// Arabic is the primary language, so it gets its own serif and sans faces
// instead of falling back to whatever Arabic font the device happens to ship.
const serifAr = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-arabic-serif",
  display: "swap",
});

const sansAr = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-arabic-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "لانجري كوين | لانجري وملابس نوم",
    template: "%s | لانجري كوين",
  },
  description:
    "لانجري كوين: لانجري وملابس نوم بتصاميم ناعمة وأقمشة فاخرة، مع فروع في سوريا ولبنان والأردن والدفع عند الاستلام.",
  keywords: ["لانجري", "ملابس نوم", "لانجري كوين", "سوريا", "دمشق", "Lingerie Queen"],
  alternates: { canonical: "/" },
  openGraph: {
    title: "لانجري كوين | لانجري وملابس نوم",
    description: "لانجري وملابس نوم بتصاميم ناعمة، مع فروع في سوريا ولبنان والأردن.",
    type: "website",
    siteName: "لانجري كوين",
    locale: "ar_SY",
  },
  twitter: {
    card: "summary_large_image",
    title: "لانجري كوين | لانجري وملابس نوم",
    description: "نعومة، بعد منتصف الليل. لانجري وملابس نوم من دمشق.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${serif.variable} ${sans.variable} ${serifAr.variable} ${sansAr.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-cream text-ink antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
