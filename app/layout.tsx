import type { Metadata } from "next";
import React, { Suspense } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { PostHogProvider } from "@/components/providers/posthog-provider";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "CyberVault - Hands-On Cybersecurity Learning Platform",
  description:
    "Master cybersecurity with hands-on practice. Interactive labs, CTF challenges, structured learning paths, and industry-recognized certifications.",
  keywords: [
    "cybersecurity",
    "ethical hacking",
    "penetration testing",
    "security certification",
    "learn cybersecurity",
    "online security courses",
    "CTF challenges",
    "cyber ranges",
  ],
  authors: [{ name: "CyberVault" }],
  openGraph: {
    title: "CyberVault - Master Cybersecurity Skills",
    description: "Master cybersecurity with hands-on practice and expert guidance",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "hsl(174 80% 40%)",
          colorBackground: "hsl(222.2 84% 4.9%)",
          colorInputBackground: "hsl(217.2 32.6% 17.5%)",
          colorInputText: "hsl(210 40% 98%)",
        },
      }}
    >
      <html lang="en" className="dark">
        <body suppressHydrationWarning>
          <Suspense fallback={<div className="flex items-center justify-center h-32 bg-background text-foreground">Loading navigation...</div>}>
            <Navigation />
          </Suspense>
          <Suspense fallback={null}>
            <PostHogProvider>{children}</PostHogProvider>
          </Suspense>
        </body>
      </html>
    </ClerkProvider>
  );
}

