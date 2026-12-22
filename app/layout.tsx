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
    default: "helpex.dev — Private local AI home companion",
    template: "%s — HelpeX",
  },
  description:
    "A local-first, privacy-respecting AI home companion built in Rust with a native Slint UI. Connects directly to Frigate NVR, ONVIF cameras, and Jablotron JA-100 with fail-closed permission gates.",
  applicationName: "HelpeX",
  openGraph: {
    title: "helpex.dev — Private local AI home companion",
    description:
      "A local-first, privacy-respecting AI home companion built in Rust with a native Slint UI. Connects directly to Frigate NVR, ONVIF cameras, and Jablotron JA-100 with fail-closed permission gates.",
    url: "https://helpex.dev",
    siteName: "HelpeX",
    images: [{ url: "/og.svg", width: 1200, height: 630, alt: "HelpeX" }],
    type: "website",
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
