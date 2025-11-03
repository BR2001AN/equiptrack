import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from '@/hooks/useAuth';
import ServiceWorkerRegistration from '@/components/ServiceWorkerRegistration';

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Equiptrack - Precision Maintenance Tracking",
  description: "Professional equipment maintenance tracking system for engineering teams. Monitor equipment performance, track maintenance schedules, and ensure operational excellence.",
  keywords: ["equipment maintenance", "maintenance tracking", "engineering", "calibration", "service management", "inventory management"],
  authors: [{ name: "Equiptrack Team" }],
  robots: "index, follow",
  manifest: "/manifest.json", // Add manifest
  openGraph: {
    title: "Equiptrack - Precision Maintenance Tracking",
    description: "Professional equipment maintenance tracking system for engineering teams",
    type: "website",
    locale: "en_US",
  },
  // Add PWA metadata
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Equiptrack",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000", // Add theme color for PWA
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/* PWA Head Tags */}
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#000000" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Equiptrack" />
        <link rel="apple-touch-icon" href="/image.png" />
        <link rel="icon" type="image/png" href="/favicon.ico" />
      </head>
      <body className={`font-sans antialiased bg-white text-gray-900`}>
        <AuthProvider>
          {children}
          <ServiceWorkerRegistration />
        </AuthProvider>
      </body>
    </html>
  );
}