import localFont from "next/font/local";

/**
 * Two faces, both served from this project so the build never reaches for a
 * network font: Inter for everything a person wrote, IBM Plex Mono for anything
 * a machine wrote. Inter is the variable cut, so the single weight the design
 * uses (450) is a real weight rather than a synthesised one.
 */
export const sans = localFont({
  src: "./fonts/Inter-var.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-sans",
  fallback: ["Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
});

export const mono = localFont({
  src: "./fonts/IBMPlexMono-400-normal.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-mono",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});
