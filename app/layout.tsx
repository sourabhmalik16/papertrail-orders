import type { Metadata } from "next";
import "@fontsource-variable/geist";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Orders | PaperTrail", template: "%s | PaperTrail" },
  description: "Order tracking for official documents",
};

// Runs before the page is drawn, so a saved dark theme doesn't flash white first.
const applySavedTheme = `try{document.documentElement.dataset.theme=localStorage.getItem("papertrail.theme")||"light"}catch{}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
