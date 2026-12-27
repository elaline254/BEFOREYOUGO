import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: {
    default: "BEFOREYOUGO — Find it nearby",
    template: "%s | BEFOREYOUGO",
  },
  description:
    "Discover second-hand essentials in nearby communities. Find it nearby. Check before you go.",
  applicationName: "BEFOREYOUGO",
};

export const viewport: Viewport = {
  themeColor: "#123B35",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-KE">
      <body>
        <SiteHeader />
        {children}
        <footer className="site-footer">
          <div className="container footer-inner">
            <span className="footer-brand">BEFOREYOUGO</span>
            <span>Find it nearby. Check before you go.</span>
            <span>Kenya · Early build</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
