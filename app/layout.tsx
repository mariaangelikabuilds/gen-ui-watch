import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans"; // ai-ok: required by CLAUDE.md
import { GeistMono } from "geist/font/mono"; // ai-ok: required by CLAUDE.md

import "./globals.css";

export const metadata: Metadata = {
  title: "Generative UI Watch",
  description:
    "One textarea. One ambiguous travel prompt. The agent emits the right component per turn.",
  openGraph: {
    title: "Generative UI Watch",
    description: "The interface is the output.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans antialiased min-h-dvh">{children}</body>
    </html>
  );
}
