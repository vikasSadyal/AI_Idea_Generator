"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Idea } from "@/lib/engine";
import { PLANS } from "@/lib/content";
import { changeIdea } from "@/lib/store";
import { track } from "@/lib/track";
import { GROUPS, pathOf, TOOLS, type Tool } from "@/lib/tools";
import { AiBox } from "./AiBox";
import { AdsStep, BrandStep, CanvasStep, CreativesStep, EmailsStep, LogoStep, LookStep, MoneyStep, NameStep, PlanStep, RivalsStep, SocialStep, UgcStep } from "./BrandSteps";
import { CheckReport } from "./CheckReport";
import { IdeaReport } from "./IdeaReport";
import { IdeaTools, useEditing } from "./IdeaTools";
import { MarketReport } from "./MarketReport";
import { NextStep } from "./ResearchSteps";

const FIELDS = [
  ["title", "Idea name", 0, true], ["customer", "Who is it for?", 0, false], ["price", "Price (₹)", 0, false],
  ["problem", "Their problem", 3, false], ["offer", "What you sell", 3, false],
  ["different", "Why choose you?", 2, false], ["first", "First version", 2, false], ["notes", "Notes", 3, true],
] as const;

const VIEWS: Record<Tool, (p: { idea: Idea; openMarket: () => void }) => React.ReactNode> = {
  check: CheckReport, market: MarketReport, rivals: RivalsStep, canvas: CanvasStep, plan: PlanStep, money: MoneyStep, name: NameStep, brand: BrandStep, logo: LogoStep, look: LookStep,
  ads: AdsStep, creatives: CreativesStep, emails: EmailsStep, social: SocialStep, ugc: UgcStep,
};

// One idea: its name, the open tool, and on phones a bar with the other studios.
export function IdeaBuilder({ idea, tool: view }: { idea: Idea; tool: Tool }) {
  const edit = useEditing() === `${idea.id}/${view}`;
  const router = useRouter(), group = GROUPS.find(g => g.id === TOOLS.find(t => t.id === view)!.group)!, tabs = TOOLS.filter(t => t.group === group.id), View = VIEWS[view];
  return (
    <>
      <IdeaReport idea={idea} />
      <article className="no-print">
        <div className={`mb-3 flex flex-wrap items-center gap-3 ${tabs.length > 1 ? "" : "xl:hidden"}`}>
          {tabs.length > 1 && <nav aria-label={group.name} className="mr-auto flex w-fit max-w-full flex-wrap gap-1 rounded-3xl bg-paper p-1 lift-sm">{tabs.map(t => <Link key={t.id} href={pathOf(t.id)} aria-current={view === t.id ? "page" : undefined} onClick={() => track("step", t.id)} className={`rounded-full px-4 pb-1.5 pt-2.5 font-medium ${view === t.id ? "bg-cover text-white" : "hover:bg-tint"}`}>{t.name}</Link>)}</nav>}
          <IdeaTools className="flex flex-wrap xl:hidden" />
        </div>
        {edit && (
          <section className="sheet mb-7 p-5 md:p-7" aria-label="Edit idea">
            <div className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map(([id, label, rows, full]) => {
                const props = { className: "field mt-1 block w-full", value: idea[id], onChange: (x: { target: { value: string } }) => changeIdea(idea.id, { [id]: x.target.value, ...(id !== "notes" && { edited: true }) }) };
                return <label key={id} className={`font-medium ${full ? "sm:col-span-2" : ""}`}>{label}{rows ? <textarea rows={rows} {...props} /> : <input {...props} />}</label>;
              })}
            </div>
            <p className="mt-4 text-soft">Changes are saved as you type.</p>
          </section>
        )}
        {view !== "check" && <NextStep idea={idea} small />}
        <View idea={idea} openMarket={() => router.push(pathOf("market"))} />
        <AiBox key={view} idea={idea} tool={view} />
        <p className="mt-4 text-soft">{group.plan ? `Part of the ${PLANS[group.plan].price} plan. For now it is open with every plan.` : `Part of the ${PLANS[0].price} plan.`}</p>
        <div className="mt-6 flex items-center md:hidden gap-2 rounded-xl bg-paper p-2 lift">
          <nav aria-label="Steps" className="flex min-w-0 gap-1 overflow-x-auto">{GROUPS.map(g => <Link key={g.id} href={pathOf(TOOLS.find(t => t.group === g.id)!.id)} aria-current={group.id === g.id ? "page" : undefined} className={`flex items-center gap-2 shrink-0 whitespace-nowrap rounded-lg px-3 pb-2 pt-3 font-medium ${group.id === g.id ? "bg-tint" : "hover:bg-tint/50"}`}>{g.name}</Link>)}</nav>
        </div>
      </article>
    </>
  );
}
