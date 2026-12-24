/**
 * Root layout for the Mixe web app.
 *
 * Fonts are loaded once here so every route can use the same CSS variables.
 */
import type { Metadata } from "next";
import { DM_Sans, DM_Serif_Display, Geist, Geist_Mono, Instrument_Serif, Noto_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const display = DM_Serif_Display({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  subsets: ["latin"],
});

const onest = localFont({
  src: "../../public/fonts/onest-latin-variable.woff2",
  variable: "--font-onest",
  weight: "300 700",
  display: "swap",
});

const playfair = localFont({
  src: [
    {
      path: "../../public/fonts/playfair-display-latin-variable.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "../../public/fonts/playfair-display-latin-italic-variable.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  variable: "--font-playfair-display",
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
});

/** Browser metadata for Mixe. */
export const metadata: Metadata = {
  metadataBase: new URL("https://mixe-ng.com"),
  title: "Mixe",
  description: "Color-aware outfit matching from your wardrobe.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/favicon.ico", sizes: "any" }],
    shortcut: "/favicon.ico",
    apple: "/icon.svg",
  },
  openGraph: {
    url: "https://mixe-ng.com",
    siteName: "Mixe",
  },
};

/** Wraps every page in the shared document shell. */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} ${instrumentSerif.variable} ${onest.variable} ${playfair.variable} ${dmSans.variable} ${notoSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
