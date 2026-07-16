import type { Metadata } from "next";
import { Inter, Playfair_Display, Open_Sans, Lato, Montserrat } from "next/font/google";
import { Toaster } from "sonner";
import Script from 'next/script'
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "latin-ext"],
});

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin", "latin-ext"],
});

const lato = Lato({
  variable: "--font-lato",
  weight: ['100', '300', '400', '700', '900'],
  subsets: ["latin", "latin-ext"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: {
    default: "Parochia.one - Moderná platforma pre farnosti",
    template: "%s | Parochia.one",
  },
  description: "Vytvorte profesionálnu webstránku pre vašu farnosť pomocou AI za pár minút. Aktuality, sv. omše, udalosti a viac.",
  keywords: ["farnosť", "kostol", "katolícky", "webstránka", "omše", "parish", "church"],
  authors: [{ name: "Parochia.one Team" }],
  openGraph: {
    title: "Parochia.one - Moderná platforma pre farnosti",
    description: "Vytvorte profesionálnu webstránku pre vašu farnosť pomocou AI za pár minút.",
    type: "website",
    locale: "sk_SK",
    siteName: "Parochia.one",
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sk" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${playfair.variable} ${openSans.variable} ${lato.variable} ${montserrat.variable} font-sans antialiased`}
      >
        {children}

        {/* Umami Analytics */}
        <Script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id="19084d45-d8ee-47bf-8e73-b7947b67dd5b"
          strategy="afterInteractive"
        />
        <Toaster />
      </body>
    </html>
  );
}
