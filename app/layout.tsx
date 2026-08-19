import "./globals.css";
import type { Metadata } from "next";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "Northline IT — AI Consulting & Support Analytics",
  description:
    "Report IT problems, get AI diagnosis, manage tickets, and see executive recommendations.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
