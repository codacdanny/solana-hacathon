import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { SolanaWalletProvider } from "@/components/WalletProvider";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ChainStatement — Blockchain Transaction Statements",
  description:
    "Convert your Solana wallet history into a formal PDF statement in your local currency. Built for crypto freelancers in emerging markets.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={geist.className}>
      <body>
        <SolanaWalletProvider>{children}</SolanaWalletProvider>
      </body>
    </html>
  );
}
