"use client";

import { usePathname } from "next/navigation";
import { accountsOn, useAccount } from "@/lib/login";
import { PAGES } from "@/lib/pages";
import { useOpenIdea, useStore } from "@/lib/store";
import { toolAt } from "@/lib/tools";

// The page's title and the line under it. It is in the bar at the top, and on phones above the page.
export function PageTitle({ className = "", heading = true }: { className?: string; heading?: boolean }) {
  const path = usePathname(), { ready, workspace } = useStore(), idea = useOpenIdea(), { login, name } = useAccount();
  let [title, text] = PAGES[path] ?? ["AI Idea Generator", ""];
  const tool = path.startsWith("/app/") && !PAGES[path] ? toolAt(path) : undefined;
  if (tool) {
    title = tool.name; text = idea ? idea.title || "Untitled idea" : ready ? "Check an idea first." : "";
  }
  if (path === "/app" && ready) {
    const hour = new Date().getHours(), first = login || !accountsOn ? (workspace.name.trim() || name).split(" ")[0] : ""; // no name while logged out
    title = (hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 17 ? "Good afternoon" : "Good evening") + (first ? `, ${first}` : "");
  }
  const Title = heading ? "h1" : "p";
  return <header className={`min-w-0 leading-tight ${className}`}><Title className="truncate pt-1 text-2xl font-bold leading-none tracking-tight">{title}</Title><p title={text} className="mt-0.5 md:truncate">{text || "\u00a0"}</p></header>;
}
