import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { StatementDocument } from "@/lib/pdf-template";
import React from "react";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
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
  } = body;

  if (!wallet || !rows) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  try {
    const buffer = await renderToBuffer(
      // react-pdf expects ReactElement<DocumentProps> but createElement returns FunctionComponentElement
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      React.createElement(StatementDocument, {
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
        generatedAt: new Date().toISOString(),
      }) as any
    );

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="chainstement-${wallet.slice(0, 6)}-${currency}-${from.slice(0, 10)}.pdf"`,
        "Content-Length": String(buffer.byteLength),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "PDF generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
