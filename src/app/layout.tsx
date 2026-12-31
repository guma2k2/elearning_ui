import type { Metadata } from "next";
import { headers } from "next/headers";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { MESSAGES } from "@/i18n/messages";
import { getRequestLanguage } from "@/lib/requestLanguage";
import { getCurrentSite } from "@/lib/siteOrigin";
import { AppProviders } from "@/providers/AppProviders";
import { SiteProvider } from "@/providers/SiteProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
});

export async function generateMetadata(): Promise<Metadata> {
  return MESSAGES[await getRequestLanguage()].site;
}

interface RootLayoutProps {
  children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const language = await getRequestLanguage();

  return (
    <html lang={language} className={inter.variable}>
      <body className="min-h-screen bg-background text-foreground">
        <LanguageProvider language={language}>
          <SiteProvider value={getCurrentSite(await headers())}>
            <AppProviders>{children}</AppProviders>
          </SiteProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
