import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, Instrument_Serif, Inter_Tight, Kanit } from "next/font/google";
import { AppProvider } from "@/components/app-provider";
import { SITE_URL } from "@/lib/site";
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

const kanit = Kanit({
  variable: "--font-kanit",
  subsets: ["thai"],
  weight: "300",
  style: "italic",
});

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: { default: "Pavilion | Own a slice of Bangkok real estate", template: "%s | Pavilion" },
  description:
    "Diversify your portfolio with secure, high-yield real estate properties.",
  openGraph: { type: "website", siteName: "Pavilion" },
  twitter: { card: "summary_large_image" },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${interTight.variable} ${ibmPlexThai.variable} ${instrumentSerif.variable} ${kanit.variable}`}
    >
      <body className="min-h-screen">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
