import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SkipBook — Waste Skip Booking",
  description: "Book your waste skip quickly and easily.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
