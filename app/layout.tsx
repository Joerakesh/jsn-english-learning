import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "JSN English Learning | TRB Preparation",
    template: "%s | JSN English Learning",
  },
  description:
    "JSN English Learning is Tamil Nadu's premier TRB coaching center led by Dr. S. Jerald Sagaya Nathan with 13+ years of experience and 95% success rate.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} antialiased flex flex-col min-h-screen`}
      >

        {children}
        <Analytics />
      </body>
    </html>
  );
}
