import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Landing Detail Page Generator",
  description: "MVP setup for JSON-based landing and detail page generation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
