"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MENUS } from "@/lib/content";
import { accountsOn, useLoggedIn } from "@/lib/login";
import { GoogleButton } from "./GoogleButton";
import { Icon } from "./Icon";
import { Brand } from "./Logo";
import { Look } from "./Look";
import { MegaMenu } from "./MegaMenu";

const PLAIN = [["Blog", "/blog"], ["Pricing", "/pricing"], ["Contact", "/contact"]];

export function SiteHeader() {
  const login = useLoggedIn();
  const pathname = usePathname();
  const [open, setOpen] = useState<number | null>(null);
  const [mobile, setMobile] = useState(false);
  const header = useRef<HTMLElement>(null);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    const close = () => { setOpen(null); setMobile(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const outside = (e: PointerEvent) => { if (!header.current?.contains(e.target as Node)) close(); };
    addEventListener("keydown", key);
    addEventListener("pointerdown", outside);
    return () => { clearTimeout(closing.current); removeEventListener("keydown", key); removeEventListener("pointerdown", outside); };
  }, []);
  // Hovering opens a menu at once. While one is open, passing over another name on the way into the panel doesn't switch it.
  // Leaving the name or the panel closes it, after a moment that is long enough to move from one to the other.
  const later = (n: number | null, wait: number) => { clearTimeout(closing.current); closing.current = setTimeout(() => setOpen(n), wait); };
  const enter = (n: number) => (e: React.PointerEvent) => { if (e.pointerType === "mouse") later(n, open === null || open === n ? 0 : 160); };
  const leave = (e: React.PointerEvent) => { if (e.pointerType === "mouse") later(null, 220); };
  const done = () => { setOpen(null); setMobile(false); };
  return (
    <header ref={header} className="bar-fit pointer-events-none sticky -top-10 z-50 text-ink *:pointer-events-auto">
      <div className="relative bg-night text-white"><p className="flex h-10 items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap px-4 text-[15px] font-medium">
        <Icon name="shield" className="size-[18px] text-accent max-sm:hidden" /><span className="pt-1 max-sm:hidden">Check an idea before you spend money on it</span><Link href="/examples" className="rounded-full bg-cover px-3.5 pb-0.5 pt-1.5 text-sm font-semibold leading-tight hover:bg-cover-deep">See six ideas from real ads</Link>
      </p>
      {/* The bar below has no room for it on a phone. */}
      <span className="absolute right-2 top-0 sm:hidden"><Look className="hover:bg-white/15" /></span></div>

      <div className="relative z-10 mx-3 mt-3 sm:mx-[clamp(12px,2.4vw,52px)]">
        <div className="flex h-16 items-center gap-2 rounded-full bg-night pl-3 pr-2 text-white shadow-[0_14px_30px_-12px_rgb(var(--shade)_/_.6)] [--focus:var(--color-accent)] sm:pl-6">
          <Link href="/" onClick={done} className="lg:mr-5">
            <Brand dark />
          </Link>
          <nav aria-label="Main" className="hidden items-center lg:flex">
            {MENUS.map((menu, n) => (
              <button key={menu.name} aria-expanded={open === n} aria-controls="submenu" onPointerEnter={enter(n)} onPointerLeave={leave}
                onClick={e => { clearTimeout(closing.current); if ((e.nativeEvent as PointerEvent).pointerType !== "mouse") setOpen(open === n ? null : n); else setOpen(n); }}
                className="relative flex h-16 items-center gap-1.5 whitespace-nowrap px-2.5 pt-1 font-medium xl:px-3.5">
                {menu.name}
                <svg viewBox="0 0 10 6" className={`mb-0.5 w-2.5 transition-transform motion-reduce:transition-none ${open === n ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m1 1 4 4 4-4" /></svg>
                {open === n && <span className="absolute inset-x-2.5 bottom-0 xl:inset-x-3.5 h-[3px] rounded-full bg-accent" />}
              </button>
            ))}
            {PLAIN.map(([name, href]) => {
              const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
              return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`relative px-2.5 pt-1 font-medium hover:underline xl:px-3.5 ${active ? "text-accent" : ""}`}>{name}{active && <span aria-hidden="true" className="absolute inset-x-2.5 -bottom-4 h-[3px] rounded-full bg-accent xl:inset-x-3.5" />}</Link>;
            })}
          </nav>
          <div className="ml-auto flex items-center gap-3 max-sm:gap-1.5 max-[430px]:[&_.btn]:px-2.5 max-[430px]:text-[15px]">
            <span className="max-sm:hidden"><Look className="hover:bg-tint" /></span>
            {accountsOn && login === false && <Link href="/login" className="whitespace-nowrap px-2 pt-1 font-medium hover:underline max-xl:hidden">Use email</Link>}
            {/* Until the browser has looked for a login, the button keeps its place but isn't seen. */}
            {login || !accountsOn ? <Link href="/app" className="btn btn-accent whitespace-nowrap max-[399px]:hidden">{login ? "Dashboard" : "Try it"}</Link>
              : <span className={login === null ? "invisible" : ""}><GoogleButton short /></span>}
            <button className="btn btn-dark lg:hidden" aria-expanded={mobile} aria-controls="mobile-menu" onClick={() => setMobile(!mobile)}>{mobile ? "Close" : "Menu"}</button>
          </div>
        </div>

        {open !== null && (
          <div className="unfold pointer-events-none absolute inset-x-0 top-full hidden lg:block">
            <div id="submenu" onPointerEnter={() => clearTimeout(closing.current)} onPointerLeave={leave} className="pointer-events-auto pt-2"><MegaMenu menu={MENUS[open]} done={done} /></div>
          </div>
        )}

        {mobile && (
          <nav id="mobile-menu" aria-label="Mobile" className="max-h-[calc(100dvh-7rem)] mt-2 overflow-y-auto rounded-3xl bg-paper px-5 pb-4 pt-1 shadow-[0_24px_48px_-12px_rgb(var(--shade)_/_.5)] lg:hidden">
            {MENUS.map(menu => (
              <details key={menu.name} name="menu" className="border-b border-line py-3">
                <summary className="cursor-pointer text-lg font-semibold">{menu.name}</summary>
                {menu.columns.map(column => (
                  <div key={column.title} className="pt-3"><h2 className="pl-4 text-base text-soft">{column.title}</h2>
                    <ul>{[...(column.lead ? [column.lead] : []), ...column.links].map(({ name, href }) => <li key={name}><Link href={href} onClick={done} className="block py-1.5 pl-4">{name}</Link></li>)}</ul>
                  </div>
                ))}
              </details>
            ))}
            {PLAIN.map(([name, href]) => {
              const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
              return <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={done} className={`block border-b border-line py-3 text-lg font-semibold ${active ? "text-brand" : ""}`}>{name}</Link>;
            })}
            <Link href={login ? "/app" : "/login"} onClick={done} className="block py-3 text-lg font-semibold">{login ? "Dashboard" : "Log in"}</Link>
          </nav>
        )}
      </div>
    </header>
  );
}
