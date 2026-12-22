import type { Metadata, Viewport } from "next";
import { mono, sans } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Biscuit — decisions a codebase already made",
  description:
    "Biscuit keeps the decisions a codebase already made and reads every new pull request against them. Four invariants, one audit row, silence by default.",
  applicationName: "Biscuit",
  keywords: [
    "open source",
    "decision intelligence",
    "engineering knowledge",
    "architectural decision records",
    "developer tools",
  ],
  openGraph: {
    title: "Biscuit — decisions a codebase already made",
    description:
      "The code survives. The reason usually does not. A provenance-first memory for open-source engineering.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        {/* Set before the first paint so the band never shows the finished run and
            then rewinds into it. With JavaScript off this never runs, and the
            server-rendered finished state is what a visitor sees. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.js='1';" }}
        />
        {children}
      </body>
    </html>
  );
}
