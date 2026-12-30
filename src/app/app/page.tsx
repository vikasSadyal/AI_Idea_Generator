"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { IdeaFeed } from "@/components/IdeaFeed";
import { IdeaInput } from "@/components/IdeaInput";
import { Logo } from "@/components/Logo";
import { closeCheck } from "@/lib/checks";
import { STRONG } from "@/lib/engine";
import { openIdea, sortIdeas, useStore } from "@/lib/store";
import { pathOf } from "@/lib/tools";

export default function Dashboard() {
  const { ready, workspace } = useStore();
  const router = useRouter();
  const ideas = sortIdeas(workspace.ideas).filter(i => i.status !== "Dropped"), strong = ideas.filter(i => (i.evidence?.score ?? 0) >= STRONG).length, testing = ideas.filter(i => i.status === "Testing" || i.status === "Building").length;
  const minute = (i: (typeof ideas)[number]) => (i.check?.at ?? i.createdAt).slice(0, 16); // ideas brought in together stay in score order
  const recent = [...ideas].sort((a, b) => minute(b).localeCompare(minute(a)));
  const open = (id: string) => { closeCheck(); openIdea(id); router.push(pathOf("check", "", id)); };
  if (!ready) return <div role="status" aria-label="Loading dashboard" className="mx-auto grid max-w-3xl gap-4 py-14"><div className="mx-auto size-16 animate-pulse rounded-[20px] bg-tint" /><div className="mx-auto h-10 w-72 animate-pulse rounded-xl bg-tint" /><div className="h-16 animate-pulse rounded-2xl bg-tint" /><div className="grid grid-cols-2 gap-3 md:gap-4"><div className="h-36 animate-pulse rounded-[22px] bg-tint" /><div className="h-36 animate-pulse rounded-[22px] bg-tint" /><div className="h-36 animate-pulse rounded-[22px] bg-tint" /><div className="h-36 animate-pulse rounded-[22px] bg-tint" /></div></div>;
  const cards = [
    ["search", "#2f73d8", "Check an idea", "See who already sells it", "/app/idea-validator"], ["file", "#17876a", "Plan a business", "Customer, price and costs", "/app/business-plan"],
    ["bulb", "#7650d4", "Find an idea", "Start from real ads", "/app/research"], ["heart", "#c93b70", "My projects", ideas.length ? `${ideas.length} saved, ${strong} strong, ${testing} in a test` : "Your saved ideas", "/app/projects"],
  ];
  return (
    <>
      <div className="mg-glow -mx-4 -mt-5 px-4 pt-10 md:-mx-5 md:-mt-4 md:px-5 md:pt-14">
        <section className="mx-auto max-w-3xl">
          <span className="mx-auto grid size-16 place-items-center rounded-[20px] bg-black"><Logo className="size-11" /></span>
          <h2 className="mb-8 mt-6 text-center text-4xl font-medium md:text-5xl">What will you sell today?</h2>
          <IdeaInput big />
          <ul className="mt-4 grid grid-cols-2 gap-3 md:gap-4">{cards.map(([icon, color, name, text, href]) => <li key={name}><Link href={href} className="block h-full rounded-[22px] bg-paper p-4 lift-sm transition-colors hover:bg-tint md:p-5"><span className="grid size-11 place-items-center rounded-xl bg-tint" style={{ color }}><Icon name={icon} className="size-6" /></span><strong className="mt-5 block text-lg font-medium">{name}</strong><span className="mt-0.5 block leading-snug">{text}</span></Link></li>)}</ul>
        </section>
      </div>
      <IdeaFeed ideas={recent} open={open} />
    </>
  );
}
