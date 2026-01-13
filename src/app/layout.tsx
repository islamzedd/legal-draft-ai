import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

// ============================================================
// Fonts
// ============================================================

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// ============================================================
// Metadata
// ============================================================

export const metadata: Metadata = {
  title: {
    default: "LegalDraftAI - Professional Legal Document Generation",
    template: "%s | LegalDraftAI",
  },
  description: "Generate professional-grade Shareholder Agreements and legal documents for English startups. Guided wizard with party-aware drafting.",
  keywords: [
    "legal documents",
    "shareholder agreement",
    "startup legal",
    "document generation",
    "English law",
    "legal automation",
  ],
  authors: [{ name: "LegalDraftAI" }],
  creator: "LegalDraftAI",
  publisher: "LegalDraftAI",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_GB",
    title: "LegalDraftAI - Professional Legal Document Generation",
    description: "Generate professional-grade Shareholder Agreements for English startups.",
    siteName: "LegalDraftAI",
  },
  twitter: {
    card: "summary_large_image",
    title: "LegalDraftAI - Professional Legal Document Generation",
    description: "Generate professional-grade Shareholder Agreements for English startups.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0f172a",
};

// ============================================================
// Root Layout
// ============================================================

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-50 text-slate-900`}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
