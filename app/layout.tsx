import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://skopljak.net"),
  title: {
    default: "Jusuf Skopljak | Software Developer",
    template: "%s | Jusuf Skopljak",
  },
  description:
    "Portfolio Jusufa Skopljaka, Software Developer iz Zenice, Bosna i Hercegovina. Web stranice, aplikacije, SEO optimizacija i softverska rješenja.",
  keywords: [
    "Jusuf Skopljak",
    "Software Developer",
    "Zenica",
    "Web Development",
    "Next.js",
    "React",
    "C#",
    "SEO",
  ],
  authors: [{ name: "Jusuf Skopljak" }],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Jusuf Skopljak | Software Developer",
    description:
      "Software Developer iz Zenice, Bosna i Hercegovina. Portfolio sa projektima iz web razvoja, SEO optimizacije i softverskih rješenja.",
    url: "https://skopljak.net",
    siteName: "Jusuf Skopljak",
    locale: "bs_BA",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jusuf Skopljak | Software Developer",
    description:
      "Portfolio Jusufa Skopljaka: web razvoj, SEO optimizacija i softverska rješenja.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bs" className="dark scroll-smooth">
      <body className="bg-[#090a0d] text-[#f4f4f5] antialiased selection:bg-[#43553673] selection:text-white flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
