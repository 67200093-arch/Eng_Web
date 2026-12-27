import type { Metadata, Viewport } from "next";
import { Pinyon_Script, Special_Elite } from "next/font/google";
import { Suspense } from "react";
import { UsageTimer } from "@/components/UsageTimer";
import "./globals.css";

const typewriter = Special_Elite({ weight: "400", subsets: ["latin"], variable: "--font-special-elite" });
const signature = Pinyon_Script({ weight: "400", subsets: ["latin"], variable: "--font-pinyon" });

export const metadata: Metadata = {
  title: "English Book",
  description: "Practise English listening, reading and writing for the TOEIC test.",
};

export const viewport: Viewport = { themeColor: "#3a2219" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${typewriter.variable} ${signature.variable}`}>
      <body>
        {children}
        <Suspense>
          <UsageTimer />
        </Suspense>
      </body>
    </html>
  );
}
