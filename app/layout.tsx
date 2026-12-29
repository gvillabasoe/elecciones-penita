import type { Metadata, Viewport } from "next";
import { Barlow_Condensed } from "next/font/google";
import "./globals.css";

/** Tipografía de rótulos y cifras. Next la sirve desde el propio dominio. */
const condensada = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--fuente-condensada"
});

export const metadata: Metadata = {
  title: "Elecciones a la Presidencia de la Peñita 2027",
  description: "Aplicación privada de la Peñita para presentar candidaturas y votar a la presidencia.",
  applicationName: "Elecciones Peñita 2027",
  manifest: "/manifest.webmanifest",
  formatDetection: { telephone: false, address: false, email: false },
  robots: { index: false, follow: false }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  colorScheme: "light",
  themeColor: "#0B1426"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={condensada.variable}>
      <body>{children}</body>
    </html>
  );
}
