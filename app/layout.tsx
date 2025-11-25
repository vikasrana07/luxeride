import type { Metadata } from "next";
import { Geist } from "next/font/google";
import AppLayoutClient from "@/components/AppLayoutClient";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LuxeRide Car Rental",
  description: "Luxury Car Rental Platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.className} antialiased`}>
          <div className="bg-brand-primary min-h-screen text-white font-sans">
            <AppLayoutClient>{children}</AppLayoutClient>
          </div>
      </body>
    </html>
  );
}
