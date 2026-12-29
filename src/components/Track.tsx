"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { report } from "@/lib/problem";
import { track } from "@/lib/track";

let last = ""; // React runs effects twice while developing, so the same page is counted once

// Counts opened pages, and pages that break.
export function Track() {
  const path = usePathname();
  useEffect(() => { if (path !== last) { last = path; track("view"); } }, [path]);
  useEffect(() => {
    const broke = (e: ErrorEvent | PromiseRejectionEvent) => { const error: unknown = "error" in e ? e.error : e.reason; if (error) report(error); };
    addEventListener("error", broke); addEventListener("unhandledrejection", broke);
    return () => { removeEventListener("error", broke); removeEventListener("unhandledrejection", broke); };
  }, []);
  return null;
}
