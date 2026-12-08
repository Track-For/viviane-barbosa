import type { Metadata, Viewport } from "next";
import { Allura, Cormorant_Garamond, DM_Mono, Geist } from "next/font/google";
import type { ReactNode } from "react";
import { ViewTransitions } from "next-view-transitions";

import { Grain } from "@/components/layout/Grain";
import { CinematicMotion } from "@/components/layout/CinematicMotion";
import { Header } from "@/components/layout/Header";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { ScrollColorShift } from "@/components/layout/ScrollColorShift";
import { MotionOrchestrator } from "@/components/motion/MotionOrchestrator";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { CookieConsent } from "@/components/analytics/CookieConsent";
import { WhatsAppClickTracker } from "@/components/analytics/WhatsAppClickTracker";
import { consentDefaultScript, gtmLoaderScript } from "@/components/analytics/consent";
import { getSiteUrl, siteConfig } from "@/lib/site";
import "./globals.css";

const GTM_ID = "GTM-W7VZX735";

const motionBootScript = `(function(d){var h=d.documentElement;h.classList.add('motion-js');setTimeout(function(){if(!h.classList.contains('motion-ready'))h.classList.add('motion-fallback')},3000)})(document);`;

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

const allura = Allura({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-signature",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-editorial",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: siteConfig.title,
    template: "%s | Viviane Barbosa",
  },
  description: siteConfig.description,
  applicationName: siteConfig.alternateName,
  authors: [{ name: siteConfig.name, url: "/" }],
  creator: siteConfig.name,
  publisher: siteConfig.alternateName,
  category: "Psicologia e saúde mental",
  alternates: {
    canonical: "/",
  },
  formatDetection: {
    address: false,
    email: false,
    telephone: false,
  },
  referrer: "origin-when-cross-origin",
  openGraph: {
    type: "website",
    url: "/",
    locale: siteConfig.locale,
    siteName: siteConfig.alternateName,
    title: siteConfig.title,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  robots: {
    index: process.env.VERCEL_ENV !== "preview",
    follow: true,
    "max-image-preview": "large",
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: siteConfig.themeColor,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <ViewTransitions>
      <html
        lang="pt-BR"
        className={`${geist.variable} ${dmMono.variable} ${allura.variable} ${cormorant.variable}`}
      >
        <head>
          {/* Consent Mode v2 antes do GTM: nada é medido até o visitante aceitar. */}
          <script dangerouslySetInnerHTML={{ __html: consentDefaultScript }} />
          <script dangerouslySetInnerHTML={{ __html: gtmLoaderScript(GTM_ID) }} />
          {/* Esconde as palavras do h1 até a intro rodar; se o JS falhar, mostra em 3 s. */}
          <script dangerouslySetInnerHTML={{ __html: motionBootScript }} />
        </head>
        <body>
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
          <MotionOrchestrator>
            <ScrollProgress />
            <ScrollColorShift />
            <CinematicMotion />
            <Header />
            {children}
            <Footer />
            <WhatsAppFloat />
            <WhatsAppClickTracker />
            <CookieConsent />
            <Grain />
          </MotionOrchestrator>
        </body>
      </html>
    </ViewTransitions>
  );
}
