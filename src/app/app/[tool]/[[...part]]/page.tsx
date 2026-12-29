import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { IdeaRoom } from "@/components/IdeasHome";
import { TOPICS } from "@/components/ScoreSpread";
import { isCode } from "@/lib/address";
import { slugOf, toolAt, TOOLS } from "@/lib/tools";

type Props = { params: Promise<{ tool: string; part?: string[] }> };
export const generateStaticParams = () => TOOLS.map(t => ({ tool: slugOf(t.name), part: [] }));
const find = async ({ params }: Props) => { const { tool } = await params; return toolAt(`/app/${tool}`); };
export async function generateMetadata(props: Props): Promise<Metadata> { return { title: (await find(props))?.name }; }

// One tool, for the idea that is open. The menu shows at once, and the tool comes in as soon as the address is read.
export default function ToolPage(props: Props) {
  return <Suspense><Tool {...props} /></Suspense>;
}
// The research file stays on the server; only the number of subjects goes to the browser.
async function Tool(props: Props) {
  const tool = await find(props), { part = [] } = await props.params;
  if (!tool || part.length > (isCode(part[0]) ? 2 : 1)) notFound();
  return <IdeaRoom tool={tool.id} topics={TOPICS} />;
}
