import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider, THEME_INIT_SCRIPT } from "@/components/providers/ThemeProvider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Dr. Abdijalil Abdiwahab Adan — Orthopaedics & Trauma Care",
    template: "%s | Dr. Abdijalil",
  },
  description:
    "Bilingual medical portfolio, interactive 3D orthopaedic anatomy education, and patient appointment portal for Dr. Abdijalil Abdiwahab Adan in Mogadishu, Somalia.",
  openGraph: {
    type: "website",
    siteName: "Dr. Abdijalil Abdiwahab Adan",
    title: "Dr. Abdijalil Abdiwahab Adan — Orthopaedics & Trauma Care",
    description:
      "Dedicated to Orthopaedics and Trauma Care in Mogadishu, Somalia. Explore 3D anatomy and book consultations in English or Somali.",
  },
  robots: {
    index: true,
    follow: true,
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
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-light-surface text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface font-body selection:bg-aqua-teal selection:text-deep-teal">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
