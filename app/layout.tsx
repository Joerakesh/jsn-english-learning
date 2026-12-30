import type { Metadata } from "next";
import "./globals.css";
import "./editorial.css";
import MotionProvider from "@/components/editorial/MotionProvider";

export const metadata: Metadata = {
  title: { default: "JSN English Learning | TRB, NET & SET Preparation", template: "%s | JSN English Learning" },
  description: "Structured English exam preparation for UG TRB, PG TRB and NET/SET aspirants with Dr. S. Jerald Sagaya Nathan, unit-wise tests, and study materials.",
};
export default function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang="en"><body className="antialiased min-h-screen"><MotionProvider>{children}</MotionProvider></body></html>;
}
