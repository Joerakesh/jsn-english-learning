import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Lora } from "next/font/google";
import "../globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "JSN English Learning | TRB, UGC-NET & TNSET Coaching",
    template: "%s | JSN English Learning",
  },
  description:
    "JSN English Learning is Tamil Nadu's premier TRB, UGC-NET, and TNSET English coaching institute led by Dr. S. Jerald Sagaya Nathan with 13+ years of academic excellence.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${jakarta.variable} ${lora.variable} antialiased flex flex-col min-h-screen bg-white text-slate-900`}
      >
        <Navbar />
        <main className="flex-1 pt-16 lg:pt-[72px]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
