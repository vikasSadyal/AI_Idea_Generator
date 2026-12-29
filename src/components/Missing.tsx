import Link from "next/link";

const SITE = { main: ["/", "Go to the home page"], next: ["/app", "Open the dashboard"], more: [["/examples", "Ideas from real ads"], ["/pricing", "Pricing"], ["/blog", "Blog"], ["/contact", "Contact"]] };
const DASHBOARD = { main: ["/app", "Go to Home"], next: ["/app/search", "Search ideas"], more: [["/app/projects", "Projects"], ["/app/history", "History"], ["/app/tools", "Startup tools"], ["/app/help", "Help and feedback"]] };

// What people see when an address has no page. The 0 in 404 is a bulb with a loose contact.
export function Missing({ dashboard = false }: { dashboard?: boolean }) {
  const { main, next, more } = dashboard ? DASHBOARD : SITE;
  return (
    <main className="mx-auto grid max-w-3xl content-center justify-items-center px-5 py-14 text-center md:min-h-[62dvh]">
      <div role="img" aria-label="404" className="flex items-end justify-center text-[clamp(7rem,26vw,15rem)] font-extrabold leading-[.8] tracking-tighter">
        <span aria-hidden="true" className="relative z-10">4</span>
        <svg viewBox="0 0 120 170" aria-hidden="true" className="mx-1 h-[.98em] shrink-0 overflow-visible">
          <circle cx="60" cy="66" r="92" className="lost-glow" fill="var(--color-accent)" opacity=".22" />
          <path d="M60 14a50 50 0 0 0-30 90c6 5 9 11 9 18h42c0-7 3-13 9-18a50 50 0 0 0-30-90z" className="lost-glow" fill="var(--color-accent)" />
          <path d="M60 14a50 50 0 0 0-30 90c6 5 9 11 9 18h42c0-7 3-13 9-18a50 50 0 0 0-30-90z" fill="none" stroke="currentColor" strokeWidth="9" strokeLinejoin="round" />
          <path d="M47 118V78l13 10 13-10v40" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M42 138h36M47 154h26" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
        </svg>
        <span aria-hidden="true" className="relative z-10">4</span>
      </div>
      <h1 className="mt-10 text-4xl md:text-5xl">This page isn&apos;t here</h1>
      <p className="mt-4 max-w-md text-lg">The address has a mistake in it, or the page has moved. Your saved ideas are safe.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3"><Link href={main[0]} className="btn btn-main btn-lg">{main[1]}</Link><Link href={next[0]} className="btn btn-lg">{next[1]}</Link></div>
      <nav aria-label="Other pages" className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2">{more.map(([href, name]) => <Link key={href} href={href} className="font-medium underline underline-offset-4">{name}</Link>)}</nav>
    </main>
  );
}
