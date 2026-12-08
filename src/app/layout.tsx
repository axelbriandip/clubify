import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://grexclub.vercel.app"
  ),
  applicationName: "Grex Club",
  title: {
    default: "Grex Club — Presencia digital de primera",
    template: "%s · Grex Club",
  },
  description:
    "Portales oficiales autoadministrables para clubes deportivos: partidos, planteles, noticias, socios y sponsors. Autoadministrable desde el celular.",
  openGraph: {
    title: "Grex Club — Presencia digital de primera",
    description:
      "Portales oficiales autoadministrables para clubes deportivos: partidos, planteles, noticias, socios y sponsors.",
    locale: "es_AR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Grex Club — Presencia digital de primera",
    description:
      "Portales oficiales autoadministrables para clubes deportivos: partidos, planteles, noticias, socios y sponsors.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
