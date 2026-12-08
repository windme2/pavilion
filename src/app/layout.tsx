import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, Instrument_Serif, Inter_Tight, Noto_Serif_Thai } from "next/font/google";
import { AppProvider } from "@/components/app-provider";
import "./globals.css";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

const ibmPlexThai = IBM_Plex_Sans_Thai({
  variable: "--font-ibm-plex-thai",
  subsets: ["thai"],
  weight: ["400", "500", "600", "700"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const notoSerifThai = Noto_Serif_Thai({
  variable: "--font-noto-serif-thai",
  subsets: ["thai"],
  weight: ["400", "500", "600"],
});

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (vercelHost ? `https://${vercelHost}` : `http://localhost:${process.env.PORT || 3000}`),
  ),
  title: { default: "Pavilion — Easily invest in real estate", template: "%s · Pavilion" },
  description:
    "Diversify your portfolio with secure, high-yield real estate properties.",
  openGraph: { type: "website", siteName: "Pavilion" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${ibmPlexThai.variable} ${instrumentSerif.variable} ${notoSerifThai.variable}`}
    >
      <body className="min-h-screen">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
