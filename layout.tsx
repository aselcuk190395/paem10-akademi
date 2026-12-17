import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PAEM10 Akademi | Sınav Hazırlık Platformu",
  description: "PAEM10 adayları için deneme sınavları, soru bankası ve başarı takibi."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}