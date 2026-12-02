import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { REGION } from "@/lib/region";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SHARE_IMAGE = {
  url: `/brand/og-${REGION.id}.png`,
  width: 1280,
  height: 640,
  alt: `${REGION.name}: live flood conditions for ${REGION.id === "bay" ? "the SF Bay Area" : REGION.place}`,
};

export const metadata: Metadata = {
  metadataBase: new URL(REGION.siteUrl),
  title: REGION.name,
  description: `Live flood alerts, creek gauges, and tide outlook for ${REGION.id === "bay" ? "the San Francisco Bay Area" : REGION.place}.`,
  applicationName: REGION.name,
  // Installed to the iPhone home screen: full-screen, with the status bar over our dark header color.
  appleWebApp: {
    capable: true,
    title: "Flood Watch",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: REGION.name,
    description: `Live flood conditions for ${REGION.id === "bay" ? "the SF Bay Area" : REGION.place}: NWS alerts, evacuations, creek gauges, ${REGION.tideLayer.toLowerCase()}, road closures, power outages, and traffic cams.`,
    url: "/",
    siteName: REGION.name,
    type: "website",
    images: [SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", images: [SHARE_IMAGE] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7f9" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1016" },
  ],
  // Let content extend under the notch and home indicator; safe-area insets keep controls clear.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <ServiceWorkerRegister />
        <Analytics />
      </body>
    </html>
  );
}
