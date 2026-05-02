import type { HeliusTransaction } from "./helius";

export interface StatementRow {
  date: Date;
  signature: string;
  description: string;
  mint: string | null;
  tokenAmount: number;
  isCredit: boolean;
}

const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const USDT_MINT = "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB";
const SOL_MINT = "So11111111111111111111111111111111111111112";

export function classifyTransaction(
  tx: HeliusTransaction,
  wallet: string
): StatementRow | null {
  const date = new Date(tx.timestamp * 1000);
  const sig = tx.signature;
  const walletLower = wallet.toLowerCase();

  // Token transfers (USDC, USDT, SPL tokens)
  if (tx.tokenTransfers.length > 0) {
    for (const tt of tx.tokenTransfers) {
      const incoming = tt.toUserAccount?.toLowerCase() === walletLower;
      const outgoing = tt.fromUserAccount?.toLowerCase() === walletLower;
      if (!incoming && !outgoing) continue;

      const amount = tt.tokenAmount / Math.pow(10, tt.decimals);
      if (amount <= 0) continue;

      let desc = "";
      switch (tx.type) {
        case "SWAP":
          desc = "Crypto Exchange";
          break;
        case "NFT_SALE":
          desc = incoming ? "NFT Sale Proceeds" : "NFT Purchase";
          break;
        case "NFT_BUY":
          desc = "NFT Purchase";
          break;
        default:
          desc = incoming ? "Token Transfer Received" : "Token Transfer Sent";
      }

      return {
        date,
        signature: sig,
        description: desc,
        mint: tt.mint,
        tokenAmount: amount,
        isCredit: incoming,
      };
    }
  }

  // Native SOL transfers
  if (tx.nativeTransfers.length > 0) {
    for (const nt of tx.nativeTransfers) {
      const incoming = nt.toUserAccount?.toLowerCase() === walletLower;
      const outgoing = nt.fromUserAccount?.toLowerCase() === walletLower;
      if (!incoming && !outgoing) continue;

      const amount = nt.amount / 1e9;
      if (amount < 0.001) continue;

      let desc = "";
      switch (tx.type) {
        case "SWAP":
          desc = "Crypto Exchange";
          break;
        case "STAKE_REWARD":
        case "STAKING_REWARD":
          desc = "Staking Reward";
          break;
        default:
          desc = incoming ? "SOL Transfer Received" : "SOL Transfer Sent";
      }

      return {
        date,
        signature: sig,
        description: desc,
        mint: SOL_MINT,
        tokenAmount: amount,
        isCredit: incoming,
      };
    }
  }

  return null;
}

export { USDC_MINT, USDT_MINT, SOL_MINT };
