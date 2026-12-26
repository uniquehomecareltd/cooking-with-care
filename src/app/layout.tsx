import type { Metadata, Viewport } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";
import "./globals.css";

const nunito = Nunito_Sans({
  variable: "--font-nunito",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cooking with Care by Unique Homecare",
  description:
    "Cooking with Care is a Unique Homecare service supporting clients to eat and drink well at home.",
  applicationName: "Cooking with Care",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Cooking with Care",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#1a7a72",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB">
      <body className={`${nunito.variable} ${fraunces.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
