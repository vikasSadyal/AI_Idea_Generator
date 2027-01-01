import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Article } from "@/components/Article";
import { Calculate } from "@/components/Calculate";
import { Box, Cards, Pair, Section, TodoBox, type CardItem } from "@/components/PageParts";
import { CALCULATORS, show } from "@/lib/calculators";
import { CALC_WORDS } from "@/lib/pagewords";

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return CALCULATORS.find(c => c.slug === slug); };

export const generateStaticParams = () => CALCULATORS.map(({ slug }) => ({ slug }));
export async function generateMetadata(props: Props): Promise<Metadata> {
  const c = await find(props);
  return { title: c && (c.title ?? `${c.name} calculator`), description: c && `${c.summary} A free calculator in rupees, with no account needed.` };
}

export default async function Page(props: Props) {
  const c = await find(props);
  if (!c) notFound();
  const words = CALC_WORDS[c.slug], usual = Object.fromEntries(c.inputs.map(i => [i.id, i.value])), main = (v: Record<string, number>) => c.run(v).find(r => r.main)!;
  const others: CardItem[] = CALCULATORS.filter(o => o !== c).sort((a, b) => Number(b.group === c.group) - Number(a.group === c.group)).slice(0, 4).map(o => [o.icon, o.name, o.summary, `/calculators/${o.slug}`]);
  return (
    <Article title={c.title ?? `${c.name} calculator`} intro={c.summary} here="/tools" facts={[[String(c.inputs.length), "numbers to fill in"], ["₹", "and lakhs, the Indian way"], ["Free", "with no account"], ["Private", "nothing you type leaves the page"]]}>
      <Calculate slug={c.slug} />
      <Section title="What changes the answer most" text="We took the example numbers above and made one of them a fifth bigger each time. The rest stayed the same.">
        <Pair wide>
          <Box className="overflow-x-auto"><table className="table text-lg!"><thead><tr><th>If this goes up by 20%</th><th className="num">{main(usual).label}</th></tr></thead><tbody><tr className="bg-cream"><td>The example as it is</td><td className="num font-semibold">{show(main(usual))}</td></tr>{c.inputs.map(i => <tr key={i.id}><td>{i.label}</td><td className="num font-semibold">{show(main({ ...usual, [i.id]: i.value * 1.2 }))}</td></tr>)}</tbody></table></Box>
          <TodoBox title="Before you trust the number" items={[c.tip, words.when, "Change the example numbers to your own. A guess is fine for the first try."]}><p className="text-lg">A calculator only repeats what you put in. To see if people pay for your idea at all, <Link href="/app/ideas" className="font-semibold underline">check it against real ads</Link>.</p></TodoBox>
        </Pair>
      </Section>
      <Section title="Three mistakes to avoid"><dl className="grid gap-5 md:grid-cols-3">{words.mistakes.map(([name, text]) => <div key={name} className="raised rounded-xl p-6"><dt className="text-2xl font-bold leading-tight [font-stretch:88%]">{name}</dt><dd className="mt-2 text-lg text-soft">{text}</dd></div>)}</dl></Section>
      <Section title="More calculators" text={<Link href="/tools" className="font-semibold text-ink underline">See all the free tools</Link>}><Cards items={others} /></Section>
    </Article>
  );
}
