import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/site-shell";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://helpex.dev"),
  title: {
    default: "HelpeX — A home AI agent that asks before it acts",
    template: "%s — HelpeX",
  },
  description:
    "HelpeX is a local-first home AI agent in private alpha. It answers from your own cameras and sensors, and asks before anything changes state.",
  applicationName: "HelpeX",
  openGraph: {
    title: "HelpeX — A home AI agent that asks before it acts",
    description:
      "A local-first home AI agent in private alpha. It answers from your own cameras and sensors, and asks before anything changes state.",
    url: "https://helpex.dev",
    siteName: "HelpeX",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "HelpeX — A home AI agent that asks before it acts",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "HelpeX — A home AI agent that asks before it acts",
    description:
      "A local-first home AI agent in private alpha. It answers from your own cameras and sensors, and asks before anything changes state.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#111110", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${geist.variable} ${geistMono.variable}`}>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
