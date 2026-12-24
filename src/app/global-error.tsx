"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en-IN">
      <body className="min-h-screen flex items-center justify-center bg-[#FFF9F0] text-[#4A281C] p-6 font-sans">
        <div className="max-w-md w-full rounded-xl border border-[#EADCC9] bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">Application Error</h1>
              <p className="text-xs text-[#6E4E42]">Ganachly OS</p>
            </div>
          </div>
          <p className="text-sm text-[#6E4E42]">
            A critical rendering error occurred. Try reloading this page.
          </p>
          {error.digest ? (
            <p className="text-xs font-mono bg-[#F5EBDD] px-2.5 py-1.5 rounded-md">
              Reference ID: {error.digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-lg bg-[#4A281C] px-4 py-2 text-sm font-medium text-[#FFF4E3] hover:bg-[#361C13] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </body>
    </html>
  );
}
