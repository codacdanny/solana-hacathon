"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function SuccessContent() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      return;
    }
    // After Stripe confirms payment, fetch and generate the PDF
    fetch(`/api/generate-pdf/from-session?session_id=${sessionId}`)
      .then((r) => {
        if (!r.ok) throw new Error("failed");
        return r.blob();
      })
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [sessionId]);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        {status === "loading" && (
          <>
            <div className="w-12 h-12 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
            <h1 className="text-2xl font-bold mb-3">Generating your statement…</h1>
            <p className="text-gray-400 text-sm">This usually takes 10–15 seconds.</p>
          </>
        )}

        {status === "ready" && downloadUrl && (
          <>
            <div className="text-5xl mb-6">✅</div>
            <h1 className="text-2xl font-bold mb-3">Your statement is ready</h1>
            <p className="text-gray-400 text-sm mb-8">
              Download your PDF below. Keep it safe — this link is valid for your session only.
            </p>
            <a
              href={downloadUrl}
              download="chainstement.pdf"
              className="inline-block bg-green-500 text-gray-950 px-8 py-4 rounded-full font-bold text-lg hover:bg-green-400 transition mb-4"
            >
              Download PDF
            </a>
            <br />
            <Link href="/statement" className="text-gray-500 text-sm hover:text-gray-400">
              Generate another statement
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <div className="text-5xl mb-6">❌</div>
            <h1 className="text-2xl font-bold mb-3">Something went wrong</h1>
            <p className="text-gray-400 text-sm mb-8">
              Your payment was processed but we couldn&apos;t generate the PDF. Contact support with your session ID: <code className="text-green-400">{sessionId}</code>
            </p>
            <Link href="/statement" className="text-green-400 underline text-sm">
              Try again
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense>
      <SuccessContent />
    </Suspense>
  );
}
