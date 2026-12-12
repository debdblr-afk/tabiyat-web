import type { Metadata, Viewport } from "next";

import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Tabiyat",
  title: {
    default: "Tabiyat — Text what's wrong. See the right doctor today.",
    template: "%s · Tabiyat",
  },
  description:
    "Describe a symptom in English, Hindi, Hinglish or Kannada. Tabiyat finds the right specialist and three nearby private clinics in Bengaluru, ranked by relevant patient reviews.",
  keywords: [
    "doctor near me",
    "clinic Bengaluru",
    "gastroenterologist",
    "book clinic appointment",
    "Tabiyat",
  ],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Tabiyat",
    title: "Text what's wrong. See the right doctor today.",
    description:
      "Bengaluru · private clinics · in English, हिंदी or ಕನ್ನಡ. Three clinics, chosen by relevant patient reviews — not a star average.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Tabiyat" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tabiyat — Text what's wrong. See the right doctor today.",
    description:
      "Find the right specialist and three nearby private clinics in Bengaluru.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/icon.svg",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF9F6",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body>
        <a
          href="#main"
          className="sr-only z-[100] rounded-md bg-accent px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
