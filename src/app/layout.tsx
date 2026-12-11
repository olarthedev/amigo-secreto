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

const TITLE = "El Misterio del Amigo Secreto";
const DESCRIPTION = "Inscríbete, escribe tus deseos y descubre a quién le darás un regalo esta Navidad.";

// APP_URL lo define quien despliega (dominio real en producción); en local o en un
// preview de Vercel sin esa variable, cae a VERCEL_URL o a localhost para que el
// build nunca truene por falta de metadataBase.
const appUrl = process.env.APP_URL ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    locale: "es_CO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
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
