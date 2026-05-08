import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: {
    default: "Discipline OS",
    template: "%s · Discipline OS",
  },
  description:
    "Personal life operating system — timeline, gym, diet, and discipline tracker.",
  manifest: "/manifest.webmanifest",
  icons: [
    { rel: "icon", url: "/icons/icon.svg", type: "image/svg+xml" },
    {
      rel: "apple-touch-icon",
      url: "/icons/icon.svg",
      type: "image/svg+xml",
    },
  ],
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Discipline",
  },
  formatDetection: {
    telephone: false,
    email: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="antialiased selection:bg-emerald-500/15">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
