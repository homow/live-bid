import type {Metadata} from "next";

export const SITE_NAME = "Live Bid";

export const SITE_URL = new URL(
  process.env.SITE_URL ?? "http://localhost:3000",
);

export const SITE_DESCRIPTION =
  "Live Bid is a real-time bidding platform designed to make online auctions simple, transparent, and accessible.";

const allowIndexing = process.env.ALLOW_INDEXING === "true";

export const baseOpenGraph = {
  type: "website" as const,
  locale: "en_US",
  url: SITE_URL,
  siteName: SITE_NAME,
  title: "Live Bid | Real-Time Bidding Platform",
  description: SITE_DESCRIPTION,
};

export const baseTwitter = {
  card: "summary" as const,
  title: "Live Bid | Real-Time Bidding Platform",
  description: SITE_DESCRIPTION,
};

export const baseMetaData: Metadata = {
  metadataBase: SITE_URL,

  title: {
    default: "Live Bid | Real-Time Bidding Platform",
    template: "%s | Live Bid",
  },

  description: SITE_DESCRIPTION,

  applicationName: SITE_NAME,

  keywords: [
    "Live Bid",
    "Live Bidding",
    "Online Auctions",
    "Real-Time Bidding",
    "Online Bidding Platform",
  ],

  authors: [{name: SITE_NAME}],
  creator: SITE_NAME,
  publisher: SITE_NAME,

  icons: {
    icon: [
      {url: "/favicon/favicon.ico", sizes: "any"},
      {url: "/favicon/favicon-16x16.png", type: "image/png", sizes: "16x16"},
      {url: "/favicon/favicon-32x32.png", type: "image/png", sizes: "32x32"},
      {url: "/favicon/android-chrome-192x192.png", type: "image/png", sizes: "192x192"},
      {url: "/favicon/android-chrome-512x512.png", type: "image/png", sizes: "512x512"},
    ],
    apple: [
      {url: "/favicon/apple-touch-icon.png", sizes: "180x180", type: "image/png"},
    ],
    shortcut: "/favicon/favicon.ico",
  },
  manifest: "/favicon/site.webmanifest",

  robots: {
    index: allowIndexing,
    follow: allowIndexing,
    googleBot: {
      index: allowIndexing,
      follow: allowIndexing,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  openGraph: baseOpenGraph,
  twitter: baseTwitter,

  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};
