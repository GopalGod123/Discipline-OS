"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-xl font-bold text-white">Something went wrong</h1>
      <p className="max-w-sm text-sm text-zinc-500">
        Try a fresh restart: stop the dev server, run{" "}
        <code className="text-emerald-400">npm run dev:fresh</code>, then reload.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="rounded-xl bg-emerald-400/15 px-6 py-3 text-sm font-bold text-emerald-400"
      >
        Try again
      </button>
    </div>
  );
}
