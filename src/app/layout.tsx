import type { Metadata, Viewport } from "next";
import { Anek_Latin } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { isOpen } from "@/lib/open";
import { SITE } from "@/lib/site";
import "./globals.css";

const anek = Anek_Latin({ subsets: ["latin"], weight: "700", variable: "--anek", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  alternates: { canonical: "./" },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  openGraph: { siteName: "Arzi", locale: "en_IN", type: "website", images: [{ url: "/og.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
  title: { default: "Arzi: food complaints, written and followed up", template: "%s | Arzi" },
  robots: isOpen ? undefined : { index: false },
  description:
    "Bad food in India? Arzi helps you write the complaint, shows you where to submit it, and keeps track until someone answers. Free.",
};
export const viewport: Viewport = { themeColor: "#fff9f8", width: "device-width", initialScale: 1 };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={anek.variable}>
      <body>
        {!isOpen && <p className="bar">Preview. Arzi is not taking complaints yet. Nothing is saved or submitted.</p>}
        <header className="top">
          <Link href="/" className="brand" prefetch={false}>
            Arzi <span lang="hi">अर्ज़ी</span>
          </Link>
          <nav className="feet" aria-label="Main">
            <Link href="/guides" prefetch={false}>Guides</Link>
            <Link href="/my" prefetch={false}>My complaints</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <p>
            Arzi is a free writing and tracking tool. It is not a lawyer or a government body, it does not give legal
            advice, and it does not submit complaints for you. Nobody can promise you a result.
          </p>
          <p className="feet">
            <Link href="/guides" prefetch={false}>Guides</Link>
            <Link href="/privacy" prefetch={false}>Your data</Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
