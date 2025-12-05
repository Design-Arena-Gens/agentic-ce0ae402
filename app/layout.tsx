import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Field Parka Couture Showcase",
  description:
    "High-fidelity 3D field parka ensemble with runway animation and studio lighting."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
