import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import ReloadGuard from "./components/ReloadGuard";
import "./globals.css";

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-barlow",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-barlow-condensed",
});

export const metadata: Metadata = {
  title: "LBC Rider Super App",
  description: "LBC Express Rider Super App — We Like To Move It",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable}`}>
      <body style={{ background: "#000" }}>
        <ReloadGuard />
        {children}
      </body>
    </html>
  );
}
