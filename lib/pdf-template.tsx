import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Link,
} from "@react-pdf/renderer";
import type { ConvertedRow } from "@/app/api/convert/route";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 9,
    paddingTop: 40,
    paddingBottom: 50,
    paddingHorizontal: 40,
    color: "#1a1a1a",
    backgroundColor: "#ffffff",
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: "#1a1a1a",
    paddingBottom: 12,
  },
  productName: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 2,
    marginBottom: 2,
  },
  productTagline: {
    fontSize: 9,
    color: "#555",
    marginBottom: 12,
  },
  metaGrid: {
    flexDirection: "row",
    gap: 40,
  },
  metaBlock: {
    flexDirection: "column",
    gap: 2,
  },
  metaLabel: {
    fontSize: 7,
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metaValue: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f4f4f4",
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    marginTop: 16,
  },
  colDate: { width: "13%" },
  colDesc: { width: "32%" },
  colSig: { width: "18%" },
  colDebit: { width: "17%", textAlign: "right" },
  colCredit: { width: "17%", textAlign: "right" },
  colNote: { width: "3%" },
  th: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: "#555",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  row: {
    flexDirection: "row",
    paddingVertical: 5,
    paddingHorizontal: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },
  rowAlt: {
    backgroundColor: "#fafafa",
  },
  td: {
    fontSize: 8.5,
    color: "#222",
  },
  tdMuted: {
    fontSize: 7.5,
    color: "#888",
  },
  tdCredit: {
    fontSize: 8.5,
    color: "#16a34a",
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
  },
  tdDebit: {
    fontSize: 8.5,
    color: "#dc2626",
    textAlign: "right",
  },
  totalsSection: {
    marginTop: 20,
    borderTopWidth: 2,
    borderTopColor: "#1a1a1a",
    paddingTop: 10,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  totalsBox: {
    width: "45%",
    gap: 4,
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },
  totalsLabel: { fontSize: 8.5, color: "#555" },
  totalsValue: { fontSize: 8.5, fontFamily: "Helvetica-Bold" },
  totalsNet: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 6,
  },
  totalsNetLabel: { fontSize: 9.5, fontFamily: "Helvetica-Bold" },
  totalsNetValue: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: "#16a34a",
  },
  disclaimer: {
    position: "absolute",
    bottom: 28,
    left: 40,
    right: 40,
    borderTopWidth: 0.5,
    borderTopColor: "#ccc",
    paddingTop: 8,
  },
  disclaimerText: {
    fontSize: 6.5,
    color: "#999",
    lineHeight: 1.5,
  },
  pageNumber: {
    position: "absolute",
    bottom: 14,
    right: 40,
    fontSize: 7,
    color: "#bbb",
  },
});

function fmt(value: number | null, symbol: string): string {
  if (value == null) return "N/A";
  return `${symbol}${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

interface Props {
  wallet: string;
  from: string;
  to: string;
  currency: string;
  currencySymbol: string;
  currencyName: string;
  rows: ConvertedRow[];
  totalCredits: number;
  totalDebits: number;
  netIncome: number;
  generatedAt: string;
}

export function StatementDocument({
  wallet,
  from,
  to,
  currency,
  currencySymbol,
  currencyName,
  rows,
  totalCredits,
  totalDebits,
  netIncome,
  generatedAt,
}: Props) {
  const shortWallet = wallet.slice(0, 6) + "..." + wallet.slice(-4);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.productName}>CHAINSTEMENT</Text>
          <Text style={styles.productTagline}>
            Blockchain Transaction Statement — Powered by Solana
          </Text>
          <View style={styles.metaGrid}>
            <View style={styles.metaBlock}>
              <Text style={styles.metaLabel}>Wallet Address</Text>
              <Text style={styles.metaValue}>{shortWallet}</Text>
            </View>
            <View style={styles.metaBlock}>
              <Text style={styles.metaLabel}>Statement Period</Text>
              <Text style={styles.metaValue}>
                {fmtDate(from)} – {fmtDate(to)}
              </Text>
            </View>
            <View style={styles.metaBlock}>
              <Text style={styles.metaLabel}>Currency</Text>
              <Text style={styles.metaValue}>
                {currencyName} ({currency})
              </Text>
            </View>
            <View style={styles.metaBlock}>
              <Text style={styles.metaLabel}>Generated</Text>
              <Text style={styles.metaValue}>
                {new Date(generatedAt).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </Text>
            </View>
          </View>
        </View>

        {/* Table header */}
        <View style={styles.tableHeader}>
          <Text style={[styles.th, styles.colDate]}>Date</Text>
          <Text style={[styles.th, styles.colDesc]}>Description</Text>
          <Text style={[styles.th, styles.colSig]}>Tx Reference</Text>
          <Text style={[styles.th, styles.colDebit]}>Debit</Text>
          <Text style={[styles.th, styles.colCredit]}>Credit</Text>
        </View>

        {/* Rows */}
        {rows.map((row, i) => (
          <View
            key={row.signature + i}
            style={[styles.row, i % 2 === 1 ? styles.rowAlt : {}]}
          >
            <Text style={[styles.td, styles.colDate]}>{fmtDate(row.date)}</Text>
            <Text style={[styles.td, styles.colDesc]}>{row.description}</Text>
            <Text style={[styles.tdMuted, styles.colSig]}>{row.shortSig}</Text>
            <Text style={[styles.colDebit, row.isCredit ? styles.tdMuted : styles.tdDebit]}>
              {row.isCredit ? "" : fmt(row.fiatValue, currencySymbol)}
            </Text>
            <Text style={[styles.colCredit, row.isCredit ? styles.tdCredit : styles.tdMuted]}>
              {row.isCredit ? fmt(row.fiatValue, currencySymbol) : ""}
            </Text>
          </View>
        ))}

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalsBox}>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Total Credits</Text>
              <Text style={[styles.totalsValue, { color: "#16a34a" }]}>
                {fmt(totalCredits, currencySymbol)}
              </Text>
            </View>
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Total Debits</Text>
              <Text style={[styles.totalsValue, { color: "#dc2626" }]}>
                {fmt(totalDebits, currencySymbol)}
              </Text>
            </View>
            <View style={styles.totalsNet}>
              <Text style={styles.totalsNetLabel}>Net Income</Text>
              <Text style={styles.totalsNetValue}>
                {fmt(netIncome, currencySymbol)}
              </Text>
            </View>
          </View>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer} fixed>
          <Text style={styles.disclaimerText}>
            DISCLAIMER: This statement is automatically generated from immutable
            on-chain data recorded on the Solana blockchain. Each transaction can
            be independently verified at solscan.io using its reference signature.
            Exchange rates sourced from CoinGecko (token prices) and
            ExchangeRate.host (fiat conversion) at the date of each transaction.
            This document is not an official bank statement and does not constitute
            financial advice. ChainStatement — chainstement.app
          </Text>
        </View>

        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
          fixed
        />
      </Page>
    </Document>
  );
}
