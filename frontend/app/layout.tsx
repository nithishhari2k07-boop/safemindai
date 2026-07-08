import type { Metadata } from "next";
import { Outfit, Roboto_Mono } from "next/font/google";
import "./globals.css";
import { SimulatorProvider } from "@/context/SimulatorContext";
import { Layout } from "@/components/Layout";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const robotoMono = Roboto_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SafeMind AI – Industrial Safety Intelligence Platform",
  description: "An AI-powered industrial safety platform predicting and preventing workplace accidents by integrating IoT telemetry, CCTV computer vision, and safety compliance engines.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${robotoMono.variable}`}>
      <body>
        <SimulatorProvider>
          <Layout>{children}</Layout>
        </SimulatorProvider>
      </body>
    </html>
  );
}

