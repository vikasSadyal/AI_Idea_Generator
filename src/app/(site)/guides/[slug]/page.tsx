import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reading } from "@/components/Reading";
import { GUIDES } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return GUIDES.find(i => i.slug === slug); };

export const generateStaticParams = () => GUIDES.map(({ slug }) => ({ slug }));
export async function generateMetadata(props: Props): Promise<Metadata> {
  const item = await find(props);
  return { title: item?.title, description: item?.summary };
}

export default async function Page(props: Props) {
  const item = await find(props);
  if (!item) notFound();
  return <Reading item={item} base="/guides" items={GUIDES} />;
}
