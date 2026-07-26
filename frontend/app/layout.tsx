/**
 * -------------------------------------------------------
 * File: layout.tsx
 *
 * Purpose:
 * Global Next.js App Router root layout definition.
 *
 * Responsibilities:
 * - Configure global HTML `lang` and default font variables (Geist Sans/Mono)
 * - Define root-level Next.js metadata objects for SEO/Tab context
 * - Wrap the entire application tree within core providers (`Theme`, `Auth`, `AppLayout`)
 * -------------------------------------------------------
 */
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/providers/AuthProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { AppLayout } from "@/components/layout/AppLayout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FlowIQ - Team Collaboration Platform",
  description:
    "Streamline your team's workflow with our collaborative project management platform.",
  icons: {
    icon: "/favicon.ico",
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
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen bg-background text-foreground"
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AuthProvider>
            <AppLayout>{children}</AppLayout>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
