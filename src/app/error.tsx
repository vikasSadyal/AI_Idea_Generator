"use client";

import { useEffect } from "react";
import { report } from "@/lib/problem";

// Shown instead of a page that broke. The Health page in the admin area gets the details.
export default function Broken({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { report(error); }, [error]);
  return (
    <main className="mx-auto grid min-h-[60dvh] max-w-xl content-center justify-items-center gap-4 px-5 py-16 text-center">
      <h1 className="text-4xl">This page didn&apos;t open</h1>
      <p className="text-lg">Something went wrong on our side. Your saved ideas are safe. Try again, or go back to the start.</p>
      {/* A normal link on purpose: a full page load starts clean. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <div className="flex flex-wrap justify-center gap-3"><button className="btn btn-main" onClick={() => retry()}>Try again</button><a href="/app" className="btn">Open the dashboard</a></div>
    </main>
  );
}
