import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "OrderLink — Your local shops, online", description: "A simple online ordering platform for local businesses." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}