import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google"; // Using Inter and Outfit for a premium look
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GymFlow Pro | Multi-Tenant Gym Management",
  description: "Scale your gym business with GymFlow Pro. Manage members, payments, and classes with ease.",
};

import GlobalAnnouncementBanner from "@/components/GlobalAnnouncementBanner";
import DynamicTheme from "@/components/DynamicTheme";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
      <html lang="en">
        <body className={`${inter.variable} ${outfit.variable}`}>
          <DynamicTheme />
          <GlobalAnnouncementBanner />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
