"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "./Logo";
import { adminLogout } from "@/lib/adminlogin";
import { useFreshLogin } from "@/lib/login";
import { useStore } from "@/lib/store";
import { useMessages } from "@/lib/messages";
import { Dock } from "./Dock";
import { Icon } from "./Icon";
import { ViewingBar } from "./OpenAs";
import { Look } from "./Look";
import { PageTitle } from "./PageTitle";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

const NAV = {
  user: [],
  admin: [["/admin", "Stats", "bars"], ["/admin/activity", "Activity", "clock"], ["/admin/revenue", "Revenue", "trend"], ["/admin/payments", "Payments", "rupee"], ["/admin/users", "Users", "people"], ["/admin/ideas", "Ideas", "bulb"], ["/admin/messages", "Messages", "chat"], ["/admin/health", "Health", "heart"], ["/admin/usage", "Free plan", "shield"], ["/admin/settings", "Settings", "settings"], ["/admin/keywords", "Keyword lists", "file"], ["/admin/ai-test", "Full test", "bulb"]],
} as const;

// Shown on every dashboard page: our notice to everyone, and replies the user hasn't read.
function News() {
  const { notice, tickets } = useMessages();
  const path = usePathname(), unread = tickets.filter(t => t.userNew).length;
  return (
    <div aria-live="polite" className="no-print">
      {notice && <p className="mb-5 flex gap-3 rounded-xl bg-paper px-4 pb-2 pt-3 lift-sm"><Icon name="megaphone" className="size-5 text-brand" /><span className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">{notice}</span></p>}
      {unread > 0 && path !== "/app/help" && <p className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bar-accent px-4 py-3 text-night"><span className="flex-1 pt-1 font-semibold">{unread === 1 ? "We replied to your message." : `We replied to ${unread} of your messages.`}</span><Link href="/app/help" className="btn">Read it</Link></p>}
    </div>
  );
}

export function Shell({ area, badges = {}, usage, alert, children }: { area: keyof typeof NAV; badges?: Record<string, React.ReactNode>; usage?: React.ReactNode; alert?: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname();
  const { error } = useStore();
  useFreshLogin();
  const admin = area === "admin";
  return (
    <div className={`dash ${admin ? "md:grid-cols-[calc(212px*var(--size))_minmax(0,1fr)]" : "mg md:grid-cols-[calc(232px*var(--size))_minmax(0,1fr)]"} compact min-h-dvh md:grid md:gap-2.5 md:p-2.5 print:block print:bg-white`}>
      {!admin ? <Sidebar /> : <nav aria-label="Main" className="panel relative z-40 flex overflow-x-auto md:sticky md:top-2.5 md:h-[calc(100dvh-1.25rem)] md:flex-col md:gap-0.5 md:rounded-2xl md:px-3 md:py-4">
        <Link href="/admin" className="shrink-0 px-4 py-2 md:px-1 md:pb-3 md:pt-0"><Brand /></Link>
        <p className="px-3 text-base text-soft max-md:hidden">Admin</p>
        {NAV[area].map(([href, name, icon]) => {
          const on = path === href;
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex shrink-0 items-center gap-2.5 px-3 pb-1.5 pt-2.5 md:rounded-xl ${on ? "bg-cover font-semibold text-white [&_svg]:text-accent" : "text-soft hover:bg-tint hover:text-ink"}`}>
              <Icon name={icon} className="mb-1 size-5 max-md:hidden" />{name}{badges[href]}
            </Link>
          );
        })}
        <form action={adminLogout} className="shrink-0 md:hidden"><button className="px-3 pb-1.5 pt-2.5 text-soft">Log out</button></form>
      </nav>}
      <div className="min-w-0">
      {admin ? (
        <div className="no-print panel sticky top-2.5 z-30 flex items-center gap-3 rounded-2xl px-4 py-2 max-md:hidden">
          <PageTitle className="mr-auto" />
          {usage}
          <Look />
          <Link href="/app" className="btn">Open the user dashboard</Link>
          <form action={adminLogout}><button className="btn gap-2"><Icon name="exit" className="mb-1 size-4" />Log out</button></form>
        </div>
      ) : <TopBar />}
      <main className={`panel px-4 py-5 ${admin ? "md:pb-3" : "max-md:pb-24 md:pb-24"} md:mt-2.5 md:min-h-[calc(100dvh-6.9rem)] md:rounded-2xl md:px-5 md:pt-4`}>
        {error && <p role="alert" className="mb-6 rounded-md bg-cover px-4 py-3 font-semibold text-white">{error}</p>}
        <PageTitle heading={false} className="no-print mb-4 md:hidden" />
        {alert}
        {!admin && <ViewingBar />}
        {!admin && <News />}
        {children}
      </main>
      </div>
      {!admin && <Dock />}
    </div>
  );
}

export function Verdict({ tone, text }: { tone: "good" | "bad" | "plain"; text: string }) {
  const colour = { good: "bar-accent text-night", bad: "bg-cover text-white", plain: "bg-tint" }[tone];
  return <p aria-live="polite" className={`rounded-md px-4 pb-2.5 pt-3.5 font-semibold ${colour}`}>{text}</p>;
}
