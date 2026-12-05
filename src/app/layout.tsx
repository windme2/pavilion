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

export const metadata: Metadata = {
  title: { default: "Pavilion — Easily invest in real estate", template: "%s · Pavilion" },
  description:
    "Diversify your portfolio with secure, high-yield real estate properties.",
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
