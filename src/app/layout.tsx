import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Channel Profit Analyst",
  description: "Evidence-first analytics for owned social channels.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
