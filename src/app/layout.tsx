import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart/cart-provider";
import { SiteFooter } from "@/components/site-chrome";
import { attention } from "@/content/attention";
import "./globals.css";
import "./redesign.css";
import "./operations.css";

const display = localFont({
  src: "../../node_modules/@fontsource/boogaloo/files/boogaloo-latin-400-normal.woff2",
  variable: "--font-display",
  weight: "400",
  display: "swap",
  adjustFontFallback: false,
});

const body = localFont({
  src: "../../node_modules/@fontsource/capriola/files/capriola-latin-400-normal.woff2",
  variable: "--font-body",
  weight: "400",
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: { default: "Attention 9.0", template: "%s | Attention 9.0" },
  description: `${attention.about} Acara berlangsung ${attention.event.date}.`,
};

export const viewport: Viewport = { themeColor: "#0B1228" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`}>
      <body>
        <a className="skip-link" href="#konten">Lewati ke konten</a>
        <CartProvider>
          {children}
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
