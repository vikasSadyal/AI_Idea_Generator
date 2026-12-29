"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { closeCheck } from "@/lib/checks";
import { PLANS } from "@/lib/content";
import { useMessages } from "@/lib/messages";
import { useStore } from "@/lib/store";
import { GROUPS, pathOf, toolAt, TOOLS } from "@/lib/tools";
import { Icon } from "./Icon";
import { Brand } from "./Logo";
import { Look } from "./Look";
import { Profile } from "./Profile";

const MAIN = [["/app", "Home", "home"], ["/app/search", "Search", "search"], ["/app/history", "History", "history"], ["/app/projects", "Projects", "folder"], ["/app/favorites", "Favorites", "heart"]];
const MORE_TOOLS = [["/app/research", "Idea generator", "spark"], ["/app/trending", "Trending ideas", "trend"], ["/app/compare", "Compare ideas", "scale"], ["/app/tools", "Startup tools", "calculator"]];
const UPDATES = [["/app/favorites", "Favorites"], ["/app/history", "History of checks"], ["/app#discover", "Discover ideas"]]; // newest first; change it when something new is ready
const OURS = [["/extension", "Chrome extension", "open"], ["/blog", "Blog", "book"], ["/app/help", "Help and feedback", "chat"], ["/app/settings", "Settings", "settings"]];

const ICONS = { validator: "shield", research: "globe", planner: "file", brand: "palette", marketing: "megaphone" };
const title = "px-3 pt-5";

// The dashboard's menu. The studios work on the idea opened last, or on the best one. On phones it is a bar with a menu.
export function Sidebar() {
  const path = usePathname();
  const { saved } = useStore();
  const unread = useMessages().tickets.filter(t => t.userNew).length;
  const [open, setOpen] = useState(false);
  const group = toolAt(path)?.group;
  const look = (on: boolean) => `flex w-full items-center gap-2.5 rounded-[10px] px-3 pb-1 pt-2 text-left font-medium ${on ? "bg-black/8" : "hover:bg-black/4"}`;
  const page = ([href, name, icon]: string[]) => <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={path === href ? "page" : undefined} className={look(path === href)}><Icon name={icon} className="mb-1 size-5" />{name}{href === "/app/help" && unread > 0 && <span className="ml-auto rounded-full bg-accent px-2.5 pt-0.5 font-bold text-night">{unread}<span className="sr-only"> new replies</span></span>}</Link>;
  return (
    <nav aria-label="Main" className="no-print panel relative z-40 md:sticky md:top-2.5 md:flex md:h-[calc(100dvh-1.25rem)] md:flex-col md:rounded-2xl">
      <div className="flex items-center justify-between px-4 py-3 max-md:px-2.5 max-[399px]:[&_.btn]:px-2.5 md:pt-4">
        <Link href="/"><Brand /></Link>
        <span className="ml-auto mr-1 md:hidden"><Look /></span><Profile className="mr-1.5 md:hidden" />
        <button aria-expanded={open} aria-controls="side" onClick={() => setOpen(!open)} className="rounded-md bg-paper px-3 pb-1 pt-2 font-medium md:hidden">{open ? "Close" : "Menu"}{!open && unread > 0 && <span className="ml-2 rounded-full bg-accent px-2 pt-0.5 text-night">{unread}<span className="sr-only"> new replies</span></span>}</button>
      </div>
      <div id="side" className={`${open ? "flex" : "hidden"} relative min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-4 md:flex`}>
        <div className="mt-1 grid gap-0.5">{MAIN.map(page)}</div>
        <p className={title}>Tools</p>
        <div className="mt-1 grid gap-0.5">
          {GROUPS.map(g => { const on = group === g.id; return <Link key={g.id} href={pathOf(TOOLS.find(t => t.group === g.id)!.id)} aria-current={on ? "page" : undefined} onClick={() => { closeCheck(); setOpen(false); }} className={look(on)}><Icon name={ICONS[g.id]} className="mb-1 size-5" />{g.name}</Link>; })}
          {MORE_TOOLS.map(page)}
        </div>
        <p className={title}>Recent updates</p>
        <ul className="mt-1 grid gap-0.5">{UPDATES.map(([href, name], n) => <li key={href}><Link href={href} onClick={() => setOpen(false)} className={look(false)}>{name}{n === 0 && <span className="ml-auto text-sm font-bold text-brand">New</span>}</Link></li>)}</ul>
        <p className={title}>More from us</p>
        <div className="mt-1 grid gap-0.5">{OURS.map(page)}</div>
      </div>
      <div className={`${open ? "block" : "hidden"} px-3 pb-4 pt-3 md:block`}>
        <p className="flex gap-4 px-3">{[["/terms", "Terms"], ["/privacy", "Privacy"], ["/refund-policy", "Refund"]].map(([href, name]) => <Link key={href} href={href} className="hover:underline">{name}</Link>)}</p>
        <Link href="/app/billing" onClick={() => setOpen(false)} className="mg-offer mt-2 flex items-center gap-3 rounded-xl px-3 pb-2 pt-3 leading-snug"><span className="flex-1"><strong className="block font-semibold">Plans <span className="text-brand">from {PLANS[0].price}</span></strong>View your plan</span><Icon name="tag" className="size-5" /></Link>
        <div className="mt-4 flex items-center justify-between gap-2"><Link href="/app" onClick={() => { setOpen(false); scrollTo({ top: 0 }); }} className="mg-start rounded-xl bg-black px-4 pb-2 pt-3 font-semibold leading-tight text-white">Get Started</Link><Link href="/pricing" className="pr-2 pt-1 font-medium hover:underline">See plans</Link></div>
        {saved === "waiting" && <p role="status" className="px-3 pt-2">Waiting for the internet to save</p>}
      </div>
    </nav>
  );
}
