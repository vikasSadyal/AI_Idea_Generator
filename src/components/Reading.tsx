import Link from "next/link";
import { Article, type Fact } from "./Article";
import { Icon } from "./Icon";
import { TodoBox } from "./PageParts";

type Item = { slug: string; title: string; summary: string; date?: string; todo: readonly string[]; parts: readonly (readonly [string, string])[] };
const day = (date: string) => new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
// Most people read about 200 words a minute.
const minutes = (i: Item) => Math.max(1, Math.round(i.parts.flat().join(" ").split(/\s+/).length / 200));

function List({ base, items, level = "h2" }: { base: string; items: readonly Item[]; level?: "h2" | "h3" }) {
  const Name = level;
  return (
    <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {items.map(i => (
        <li key={i.slug}>
          <Link href={`${base}/${i.slug}`} className="raised raised-link group flex h-full flex-col rounded-xl p-6">
            <span className="grid size-12 place-items-center rounded-lg gloss text-accent"><Icon name={i.date ? "bars" : "book"} className="size-6" /></span>
            <Name className="mt-4 text-2xl font-bold leading-tight group-hover:underline [font-stretch:88%] md:text-3xl">{i.title}</Name>
            <span className="mt-2 text-lg text-soft">{i.summary}</span>
            <span className="mt-4 text-base font-semibold">In it</span>
            <span className="mb-5 mt-1 grid gap-1">{i.parts.slice(0, 3).map(([title]) => <span key={title} className="flex gap-2 leading-snug"><Icon name="tick" className="mt-0.5 size-4 text-brand" />{title}</span>)}</span>
            <span className="mt-auto flex justify-between gap-4 border-t border-line pt-3 text-soft"><span>{minutes(i)} minute read</span>{i.date && <time dateTime={i.date}>{day(i.date)}</time>}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// The list page and the reading page for guides and blog posts.
export function ReadingList({ title, intro, base, items, facts, children }: { title: string; intro: string; base: string; items: readonly Item[]; facts?: readonly Fact[]; children?: React.ReactNode }) {
  return <Article title={title} intro={intro} facts={facts} here={base}><List base={base} items={items} />{children}</Article>;
}

export function Reading({ item, base, items }: { item: Item; base: string; items: readonly Item[] }) {
  const at = items.indexOf(item), next = [1, 2, 3].map(n => items[(at + n) % items.length]);
  const facts: Fact[] = [[String(minutes(item)), minutes(item) === 1 ? "minute to read" : "minutes to read"], [String(item.parts.length), "short parts"], [String(item.todo.length), "things to do after it"], item.date ? [day(item.date).replace(/ \d+$/, ""), "published"] : ["Free", "and no account needed"]];
  return (
    <Article title={item.title} intro={item.summary} facts={facts}>
      <div className="grid gap-5 xl:grid-cols-[2.6fr_1fr]">
        <article className="grid gap-5 md:grid-cols-2">
          {item.parts.map(([title, text], n) => <section key={title} className="raised rounded-xl p-6 md:p-7 md:last:odd:col-span-2"><span className="text-4xl font-bold leading-none text-brand [font-stretch:76%]">{n + 1}</span><h2 className="mt-2 text-3xl">{title}</h2><p className="mt-2 text-lg">{text}</p></section>)}
        </article>
        <aside><TodoBox title="Do this now" items={item.todo}><Link href="/app/ideas" className="btn btn-main btn-lg w-full">Check my idea</Link></TodoBox></aside>
      </div>
      <section className="mt-14"><h2 className="mb-7 text-4xl [font-stretch:80%] md:text-5xl">Keep reading</h2><List base={base} items={next} level="h3" /></section>
    </Article>
  );
}
