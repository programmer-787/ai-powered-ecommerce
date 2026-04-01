import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { OfflineBanner } from "@/components/OfflineBanner";
import { Toast } from "@/components/ui/Toast";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { CartSidebar } from "@/components/cart/CartSidebar";
import { AIChatbot } from "@/components/ai/AIChatbot";
import { BehaviorTracker } from "@/components/ai/BehaviorTracker";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Lumina | Premium Technology Products",
    template: "%s | Lumina",
  },
  description:
    "Discover our curated collection of premium tech essentials. Designed for those who appreciate the perfect blend of form and function.",
  keywords: [
    "premium electronics",
    "technology",
    "gadgets",
    "headphones",
    "smartwatch",
    "laptops",
    "accessories",
    "online store",
  ],
  authors: [{ name: "Lumina" }],
  creator: "Lumina",
  publisher: "Lumina",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Lumina",
    title: "Lumina | Premium Technology Products",
    description: "Discover our curated collection of premium tech essentials.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Lumina - Premium Technology Products",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lumina | Premium Technology Products",
    description: "Discover our curated collection of premium tech essentials.",
    images: ["/og-image.jpg"],
    creator: "@lumina",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-white">
        <ErrorBoundary>
          <AuthProvider>
            <CartProvider>
              <BehaviorTracker />
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              <CartSidebar />
              <AIChatbot />
              <OfflineBanner />
              <Toast />
            </CartProvider>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
