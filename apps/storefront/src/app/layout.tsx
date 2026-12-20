import type { Metadata, Viewport } from "next";
import { Toaster } from "@repo/ui";
import "@fontsource/hind-siliguri/400.css";
import "@fontsource/hind-siliguri/500.css";
import "@fontsource/hind-siliguri/600.css";
import "@fontsource/hind-siliguri/700.css";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "পাইকারি ও ড্রপশিপিং প্ল্যাটফর্ম — স্টক ছাড়াই অনলাইন ব্যবসা",
  description:
    "ফ্রিতে প্রোডাক্ট নিয়ে বিজনেস করুন। স্টক বা পুঁজি ছাড়াই নিজের ব্র্যান্ডে বিক্রি করুন — প্যাকিং ও সারা দেশে ডেলিভারি আমাদের।",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/win-icon.png", type: "image/png" },
    ],
    shortcut: "/win-icon.png",
    apple: "/win-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn">
      <body className="min-h-screen">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
