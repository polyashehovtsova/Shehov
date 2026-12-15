import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const nunito = localFont({
  src: [
    { path: "./fonts/Nunito-Regular.ttf", weight: "400" },
    { path: "./fonts/Nunito-SemiBold.ttf", weight: "600" },
    { path: "./fonts/Nunito-Bold.ttf", weight: "700" },
    { path: "./fonts/Nunito-ExtraBold.ttf", weight: "800" },
  ],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ExoVet",
  description: "Поиск ветеринара для экзотического питомца",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={nunito.variable}>
      <body>{children}</body>
    </html>
  );
}
