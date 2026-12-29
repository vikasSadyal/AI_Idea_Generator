"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Reads the numbers again every 15 seconds while the page is open and visible.
export function Refresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => { if (!document.hidden) router.refresh(); }, 15_000);
    return () => clearInterval(timer);
  }, [router]);
  return <button className="btn" onClick={() => router.refresh()}>Refresh</button>;
}
