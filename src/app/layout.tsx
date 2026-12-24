import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "katex/dist/katex.min.css";
import "./globals.css";
import { OfflineKit } from "@/components/OfflineKit";
import { Shell } from "@/components/Shell";
import { StudyProvider } from "@/components/StudyProvider";

export const metadata: Metadata = {
  title: "Maths with Armaan Sir — Class 7 Exam Prep (3D)",
  description: "Interactive 3D study guide for Ganita Prakash Class 7: Triangles, Fractions and Data, with a step-by-step tutor.",
  applicationName: "Maths with Armaan Sir",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon-512.png", apple: "/icons/icon-512.png" },
  other: { "mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#4f46e5",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-stone-800 antialiased">
        <StudyProvider>
          <OfflineKit />
          <Shell>{children}</Shell>
        </StudyProvider>
      </body>
    </html>
  );
}
