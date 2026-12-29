"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMessages } from "@/lib/messages";
import { Icon } from "./Icon";
import { useStart } from "./IdeaInput";
import { toolAt } from "@/lib/tools";
import { IdeaTools } from "./IdeaTools";
import { Look } from "./Look";
import { PageTitle } from "./PageTitle";
import { Profile } from "./Profile";

// The box where an idea is typed. It is in the bar at the top of every dashboard page but the first.
export function IdeaBox({ id, className = "" }: { id: string; className?: string }) {
  const start = useStart();
  return (
    <form action={data => start(String(data.get("idea") ?? ""))} className={`flex items-center gap-2 rounded-full bg-paper pl-4 focus-within:outline-3 focus-within:outline-accent ${className}`}>
      <Icon name="search" className="size-5" />
      <input id={id} name="idea" aria-label="Check a new idea" placeholder="Type an idea and press Enter" required maxLength={200} autoComplete="off" enterKeyHint="go" className="min-w-0 flex-1 bg-transparent pb-1.5 pr-4 pt-2.5 outline-none placeholder:text-soft" />
    </form>
  );
}
export function TopBar() {
  const path = usePathname(), home = path === "/app", busy = Boolean(toolAt(path)); // the tools have three menus here, so the button shows only its icon
  const unread = useMessages().tickets.filter(t => t.userNew).length;
  return (
    <div className="mg-bar no-print panel relative z-30 flex items-center gap-3 rounded-2xl px-3 py-2 max-md:hidden">
      <PageTitle className="flex-1 pl-1" />
      <IdeaTools className="hidden xl:flex" />
      {!home && <IdeaBox id="top-idea" className="w-full max-w-64 lg:max-w-xs" />}
      <Link href="/app/help" title="Suggest a feature" aria-label="Suggest a feature" className="flex h-10 min-w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-paper px-2.5 font-medium hover:bg-tint"><Icon name="bulb" className="size-5" /><span className={`pr-1 pt-1 ${busy ? "max-2xl:hidden" : "max-lg:hidden"}`}>Suggest a feature</span></Link>
      <Link href="/app/help" aria-label={unread ? `Messages, ${unread} new` : "Messages"} className="relative grid size-10 shrink-0 place-items-center rounded-full bg-paper hover:bg-tint"><Icon name="chat" className="size-5" />{unread > 0 && <span className="absolute right-2 top-2 size-2.5 rounded-full bg-accent ring-2 ring-white" />}</Link>
      <Look />
      <Profile />
    </div>
  );
}
