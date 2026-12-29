import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { ADSENSE_CLIENT, LEGAL_EMAIL, SITE_LANG, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import ChatWidgetLoader from "@/components/ChatWidgetLoader";
import AdBlockingRecovery from "@/components/AdBlockingRecovery";
import AmazonClickTracker from "./AmazonClickTracker";

const OG_DEFAULT_IMAGE = `${SITE_URL}/img/og-default.webp`;

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — SSD Externos, Discos Duros HDD, Consolas, NAS y Formateo`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_TAGLINE,
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Guías Técnicas y Comparativas de Almacenamiento Externo`,
    description: SITE_TAGLINE,
    images: [
      {
        url: OG_DEFAULT_IMAGE,
        width: 1200,
        height: 675,
        alt: `${SITE_NAME} — Guías y Comparativas de Almacenamiento Externo`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — SSD Externos, Discos Duros HDD, Consolas y NAS`,
    description: SITE_TAGLINE,
    images: [OG_DEFAULT_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        inLanguage: "es",
        publisher: { "@id": `${SITE_URL}/#org` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#org`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: { "@id": `${SITE_URL}/#author` },
        email: LEGAL_EMAIL,
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#author`,
        name: "Carlos Eden Lingan Borja",
        alternateName: "Charlie Lingan",
        email: LEGAL_EMAIL,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        sameAs: ["https://charlielingan.com"],
      },
    ],
  };

  return (
    <html lang={SITE_LANG} className={`${outfit.variable} ${inter.variable}`}>
      <head>
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      </head>
      <body className="antialiased">
        {children}
        <ChatWidgetLoader />
        <AdBlockingRecovery />
              <AmazonClickTracker />
      </body>
    </html>
  );
}
