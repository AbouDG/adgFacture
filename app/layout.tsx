import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  src: "./fonts/inter-latin-variable.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const bricolage = localFont({
  src: "./fonts/bricolage-grotesque-latin-variable.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  title: "IziFacture — Facturez en FCFA et encaissez sur Wave & Orange Money",
  description:
    "Créez des factures professionnelles en FCFA en 2 minutes, téléchargez vos PDF avec logo/NINEA et suivez vos paiements Wave Business, Orange Money, virement ou espèces.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${bricolage.variable} scroll-smooth`}
    >
      <body className="font-sans bg-[#F4F4F5] text-[#18181B] antialiased selection:bg-[#F2542D]/15 selection:text-[#F2542D]">
        {children}
      </body>
    </html>
  );
}
