import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { ClickGlow } from "@/components/ClickGlow";
import { Privacy } from "@/components/Privacy";
import { Track } from "@/components/Track";
import { LOOK_ON, LOOK_START } from "@/lib/lookstart";
import { ABOUT_SITE, SITE, SITE_NAME } from "@/lib/site";
import "./globals.css";

// Inter, the font of AutoApply CV, with only the letters English and prices need (28 KB). Hindi text uses the device's own Hindi font.
// The numbers below keep its letters slightly high in their line, because buttons and fields have more padding on top.
const inter = localFont({ src: "../fonts/inter.woff2", variable: "--font-inter", weight: "300 800", declarations: [{ prop: "ascent-override", value: "81%" }, { prop: "descent-override", value: "40%" }, { prop: "line-gap-override", value: "0%" }] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: `${SITE_NAME}: business ideas from real ads`, template: `%s | ${SITE_NAME}` },
  description: ABOUT_SITE,
  alternates: { canonical: "./" }, // each page's own address
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", url: "./" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // Browser extensions add their own marks to <html> before React starts. That is harmless, so React needn't report it.
  return (
    <html lang="en" className={inter.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      {LOOK_ON && <head><script dangerouslySetInnerHTML={{ __html: LOOK_START }} /></head>}
      <body>{children}<ClickGlow /><Suspense><Track /><Privacy /></Suspense></body>
    </html>
  );
}
