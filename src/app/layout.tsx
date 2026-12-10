import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "El Misterio del Amigo Secreto",
  description: "Amigo secreto familiar — Navidad 2026",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body
        className={`${cormorant.variable} ${manrope.variable} font-sans min-h-screen relative overflow-x-hidden bg-[radial-gradient(1200px_600px_at_80%_-10%,rgba(201,164,92,.14),transparent_60%),radial-gradient(900px_700px_at_-10%_30%,rgba(23,76,60,.55),transparent_60%),radial-gradient(800px_500px_at_50%_110%,rgba(117,31,50,.28),transparent_60%),#101713]`}
      >
        {children}
      </body>
    </html>
  );
}
