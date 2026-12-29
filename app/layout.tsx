import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Orders | PaperTrail", template: "%s | PaperTrail" },
  description: "Order tracking for official documents",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
