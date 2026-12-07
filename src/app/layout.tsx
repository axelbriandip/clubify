import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://somosclubify.vercel.app"
  ),
  title: "Clubify — Sitios web autoadministrables para clubes deportivos",
  description:
    "La web oficial de tu club lista para jugar: partidos, planteles, noticias, socios y sponsors. Autoadministrable desde el celular.",
  openGraph: {
    title: "Clubify — La web oficial de tu club, lista para jugar",
    description:
      "Partidos, planteles, noticias, socios y sponsors. Autoadministrable desde el celular.",
    locale: "es_AR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Clubify — La web oficial de tu club, lista para jugar",
    description:
      "Partidos, planteles, noticias, socios y sponsors. Autoadministrable desde el celular.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
