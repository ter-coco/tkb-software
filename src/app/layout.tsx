import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import { site } from "@/config/site";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MetaPixel } from "@/components/MetaPixel";
import { GoogleTag } from "@/components/GoogleTag";
import { ConsentBanner } from "@/components/ConsentBanner";
import { UtmCapture } from "@/components/UtmCapture";
import "./globals.css";

const plexThai = IBM_Plex_Sans_Thai({
  weight: ["400", "600", "700"],
  subsets: ["thai", "latin"],
  display: "swap",
  variable: "--font-plex-thai",
});

const description =
  "โปรแกรมสำหรับเจ้าของกิจการ ร้านค้า POS สแกนหน้าลงเวลาและงานฝ่ายบุคคล และอีกมากมาย ใช้งานได้จริง ทดลองใช้ฟรี";

export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: {
    default: `${site.name} — โปรแกรมสำหรับเจ้าของกิจการ`,
    template: `%s | ${site.name}`,
  },
  description,
  openGraph: {
    type: "website",
    locale: "th_TH",
    siteName: site.name,
    description,
    images: [{ url: "/screenshots/pos/pos-desk.png", width: 1366, height: 800 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={plexThai.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <ConsentBanner />
        <MetaPixel />
        <GoogleTag />
        <UtmCapture />
      </body>
    </html>
  );
}
