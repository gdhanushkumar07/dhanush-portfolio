import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { publishedContent } from "@/lib/content";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains", display: "swap" });

const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-space-grotesk", display: "swap" });

const { meta, profile } = publishedContent;

export const metadata: Metadata = {
  metadataBase: meta.siteUrl ? new URL(meta.siteUrl) : undefined,
  title: { default: meta.siteTitle, template: `%s · ${profile.name}` },
  description: meta.siteDescription,
  authors: [{ name: profile.fullName }],
  keywords: [profile.fullName, profile.name, "Machine Learning", "Generative AI", "Data Science", "Backend Developer", "CBIT Hyderabad", "Portfolio"],
  openGraph: {
    type: "website",
    title: meta.siteTitle,
    description: meta.siteDescription,
    siteName: profile.name,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: meta.siteTitle, description: meta.siteDescription },
};

export const viewport: Viewport = {
  themeColor: "#070f20",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${instrument.variable} ${mono.variable} ${grotesk.variable}`} suppressHydrationWarning>
      <head>
        {/* Lets CSS hide reveal-on-scroll content only when JS is running to reveal it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="text-ivory antialiased">{children}</body>
    </html>
  );
}
