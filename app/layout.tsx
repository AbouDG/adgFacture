import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-bricolage",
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
