import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ITR Filing - Simple Tax Returns",
  description: "Simple income tax return filing for Indian taxpayers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
