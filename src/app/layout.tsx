import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BEFOREYOUGO — Find it nearby",
    template: "%s | BEFOREYOUGO",
  },
  description:
    "Discover second-hand finds nearby before you travel to collect them.",
  applicationName: "BEFOREYOUGO",
};

export const viewport: Viewport = {
  themeColor: "#123B35",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
