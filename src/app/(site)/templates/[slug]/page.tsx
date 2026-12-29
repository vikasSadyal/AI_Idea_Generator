import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Article } from "@/components/Article";
import { FillIn } from "@/components/FillIn";
import { Box, Cards, Pair, Section, TodoBox, type CardItem } from "@/components/PageParts";
import { TEMPLATES } from "@/lib/library";
import { TEMPLATE_WORDS } from "@/lib/pagewords";

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return TEMPLATES.find(t => t.slug === slug); };

export const generateStaticParams = () => TEMPLATES.map(({ slug }) => ({ slug }));
export async function generateMetadata(props: Props): Promise<Metadata> {
  const t = await find(props);
  return { title: t && `${t.name} template`, description: t && `${t.summary} A free template in simple English.` };
}

export default async function Page(props: Props) {
  const t = await find(props);
  if (!t) notFound();
  const words = TEMPLATE_WORDS[t.slug], others: CardItem[] = TEMPLATES.filter(o => o !== t).map(o => [o.icon, o.name, o.summary, `/templates/${o.slug}`]);
  return (
    <Article title={`${t.name} template`} intro={t.summary} here="/tools" facts={[[String(t.parts.length), "parts to fill in"], ["Word", "file you can download"], ["Free", "with no account"], ["Private", "saved in this browser only"]]}>
      <Pair wide>
        <Box><FillIn key={t.slug} slug={t.slug} name={t.name} parts={t.parts} /></Box>
        <div className="grid gap-5">
          <TodoBox title="Tips" items={words.tips} />
          <Box><h2 className="text-3xl">One part, filled in</h2><p className="mt-3 text-lg font-semibold">{words.example[0]}</p><p className="mt-1 text-lg">{words.example[1]}</p><p className="mt-3 text-soft">We made this example up to show the style.</p></Box>
        </div>
      </Pair>
      <Section title="More templates" text={<Link href="/tools" className="font-semibold text-ink underline">See all the free tools</Link>}><Cards items={others} /></Section>
    </Article>
  );
}
