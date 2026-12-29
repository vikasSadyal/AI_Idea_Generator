import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Reading } from "@/components/Reading";
import { POSTS } from "@/lib/content";
import { SITE, SITE_NAME } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return POSTS.find(i => i.slug === slug); };

export const generateStaticParams = () => POSTS.map(({ slug }) => ({ slug }));
export async function generateMetadata(props: Props): Promise<Metadata> {
  const item = await find(props);
  return { title: item?.title, description: item?.summary };
}

export default async function Page(props: Props) {
  const item = await find(props);
  if (!item) notFound();
  const us = { "@type": "Organization", name: SITE_NAME, url: SITE };
  return <><JsonLd data={{ "@type": "BlogPosting", headline: item.title, description: item.summary, datePublished: item.date, url: `${SITE}/blog/${item.slug}`, inLanguage: "en-IN", author: us, publisher: us }} /><Reading item={item} base="/blog" items={POSTS} /></>;
}
