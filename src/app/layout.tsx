import type { Metadata, Viewport } from "next";
import { Libre_Franklin } from "next/font/google";

import "./globals.css";

const libreFranklin = Libre_Franklin({
  variable: "--font-libre-franklin",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: "Back office", template: "%s | Back office Vench" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#ef7d00",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${libreFranklin.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
