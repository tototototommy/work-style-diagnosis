import type { Metadata } from "next";
import { diagnosisDescription, diagnosisTitle } from "@/content/diagnosis";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: diagnosisTitle,
  description: diagnosisDescription,
  openGraph: {
    title: diagnosisTitle,
    description: diagnosisDescription,
    type: "website",
    locale: "ja_JP",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
