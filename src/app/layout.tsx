import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { ProgressProvider } from "@/components/providers/ProgressProvider";
import { getContentRepository } from "@/content/repository";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const body = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  title: { default: "UgaTalk", template: "%s · UgaTalk" },
  description: "Learn Luganda with short, friendly lessons.",
};

export const viewport: Viewport = {
  themeColor: "#164e3b",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const achievements = await getContentRepository().getAchievements();
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <ProgressProvider achievements={achievements}>{children}</ProgressProvider>
      </body>
    </html>
  );
}
