import type { Metadata, Viewport } from "next";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "RxVerify: check a medicine pack against the NAFDAC register",
  description:
    "Photograph a medicine pack and compare its NAFDAC number, name, manufacturer and expiry date with the NAFDAC Greenbook.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b6e4f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG">
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
