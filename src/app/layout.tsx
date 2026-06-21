import type { Metadata } from "next";
import { Manrope, Space_Mono } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Base Autopilot",
  description: "Automate DCA and buy-the-dip strategies on Base in three taps.",
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    title: "Base Autopilot",
    description: "Mobile-first DeFi automation for the Base App.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${manrope.variable} ${spaceMono.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
