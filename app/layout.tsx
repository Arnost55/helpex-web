import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/site-shell";
import { assetPath, basePath } from "@/lib/asset-path";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["400", "500", "600"],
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

const siteOrigin =
  process.env.SITE_URL ??
  (basePath ? "https://arnost55.github.io" : "https://helpex.dev");
const metadataBase = new URL(siteOrigin);
const ogImage = new URL(assetPath("/og.png"), metadataBase).toString();
const siteUrl = new URL(assetPath("/"), metadataBase).toString();

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: "HelpeX — All in one control for everything",
    template: "%s — HelpeX",
  },
  description:
    "All in one control for everything. HelpeX is a local-first home AI agent in private alpha. It answers from your own cameras and sensors, and asks before anything changes state.",
  applicationName: "HelpeX",
  icons: {
    icon: [
      {
        url: assetPath("/favicon.ico"),
        sizes: "48x48",
        type: "image/x-icon",
      },
      {
        url: assetPath("/icon.svg"),
        type: "image/svg+xml",
      },
    ],
    apple: [
      {
        url: assetPath("/apple-icon.png"),
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  openGraph: {
    title: "HelpeX — All in one control for everything",
    description:
      "All in one control for everything. A local-first home AI agent in private alpha. It answers from your own cameras and sensors, and asks before anything changes state.",
    url: siteUrl,
    siteName: "HelpeX",
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: "HelpeX — All in one control for everything",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "HelpeX — All in one control for everything",
    description:
      "All in one control for everything. A local-first home AI agent in private alpha. It answers from your own cameras and sensors, and asks before anything changes state.",
    images: [ogImage],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0e0e0f", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
