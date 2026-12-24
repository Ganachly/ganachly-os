import type { Metadata, Viewport } from "next";
import { Toaster } from "@/components/ui/sonner";
import { BUSINESS_DEFAULTS } from "@/config/business";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${BUSINESS_DEFAULTS.appName} — ${BUSINESS_DEFAULTS.tagline}`,
    template: `%s | ${BUSINESS_DEFAULTS.appName}`,
  },
  description:
    "Modular bakery ERP and business management platform for Ganachly, Faridabad, Haryana, India.",
};

export const viewport: Viewport = {
  themeColor: "#4A281C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN">
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
