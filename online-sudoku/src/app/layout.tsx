import type { Metadata } from "next";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Inter, Bricolage_Grotesque } from "next/font/google";
import { SmoothScrollProvider } from "@/providers/SmoothScrollProvider";
import MixpanelTracker from "@/components/MixpanelTracker";
import GoogleAnalyticsTracker from "@/components/GoogleAnalyticsTracker";
import { WebVitals } from "@/components/WebVitals";
import { ExtensionFix } from "@/components/ExtensionFix";
import { GA_MEASUREMENT_ID } from "@/lib/gtag";
import { absoluteUrl, siteName, siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Play Sudoku Online & Learn Solving Techniques | Sudoku King",
    template: "%s | Sudoku King",
  },
  description:
    "Play free Sudoku online, solve puzzles, and learn step-by-step Sudoku solving techniques from beginner to advanced.",
  applicationName: siteName,
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  category: "Games",
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName,
    title: "Play Sudoku Online & Learn Solving Techniques",
    description:
      "Play free Sudoku online, solve puzzles, and learn step-by-step solving techniques.",
    url: absoluteUrl("/"),
  },
  twitter: {
    card: "summary_large_image",
    title: "Play Sudoku Online & Learn Solving Techniques",
    description:
      "Play free Sudoku online, solve puzzles, and learn step-by-step solving techniques.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${inter.variable} ${bricolageGrotesque.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preconnect"
          href="https://pagead2.googlesyndication.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />
        <meta
          name="google-adsense-account"
          content={
            process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID ||
            "ca-pub-6128782678213076"
          }
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-white text-foreground selection:bg-indigo-500/20 selection:text-indigo-900"
        suppressHydrationWarning
      >
        <ExtensionFix />
        <Script
          id="google-adsense"
          async
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-6128782678213076"}`}
          strategy="lazyOnload"
        />
        <SmoothScrollProvider>
          <MixpanelTracker />
          <GoogleAnalyticsTracker />
          <WebVitals />
          {children}
        </SmoothScrollProvider>
        {GA_MEASUREMENT_ID && (
          <GoogleAnalytics
            gaId={GA_MEASUREMENT_ID}
            debugMode={process.env.NODE_ENV === "development"}
          />
        )}
      </body>
    </html>
  );
}
