import type { Metadata } from "next";
import { DM_Sans, Noto_Sans_Devanagari, Noto_Sans_Malayalam, Outfit } from "next/font/google";
import "./globals.css";
import ReactLenis from "lenis/react";
import { BRAND, DEFAULT_DESCRIPTION, OG_IMAGE, publicSiteUrl } from "@/lib/seo";

// Defaults for every page. Public pages set their own title and description; private ones opt out of indexing.
export const metadata: Metadata = {
  metadataBase: new URL(publicSiteUrl()),
  title: { default: `${BRAND} | Psychotherapy, Counselling & Mediation in Perth`, template: `%s · ${BRAND}` },
  description: DEFAULT_DESCRIPTION,
  applicationName: BRAND,
  openGraph: { type: "website", siteName: BRAND, locale: "en_AU", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image" },
};

const dmsans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
})

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
})

// Malayalam and Hindi text on the public site. Not preloaded: they download only when that script is on the page.
const notoMalayalam = Noto_Sans_Malayalam({
  variable: "--font-noto-ml",
  subsets: ["malayalam"],
  preload: false,
})

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-hi",
  subsets: ["devanagari"],
  preload: false,
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ReactLenis root >
    <html lang="en">
      <body className={`${outfit.variable} ${dmsans.variable} ${notoMalayalam.variable} ${notoDevanagari.variable} antialiased`}>
        {children}
      </body>
    </html>
    </ReactLenis>
  );
}
