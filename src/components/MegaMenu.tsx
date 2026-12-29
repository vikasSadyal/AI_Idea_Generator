import Image from "next/image";
import Link from "next/link";
import type { Menu } from "@/lib/content";
import pictures from "../../public/menu.webp";
import { Icon } from "./Icon";

const Lead = ({ lead, done }: { lead: NonNullable<Menu["columns"][number]["lead"]>; done: () => void }) => (
  <Link href={lead.href} onClick={done} className="mb-2 flex items-center gap-3 rounded-xl bg-cream p-2.5 transition-colors hover:bg-butter">
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-night"><Icon name={lead.icon} /></span>
    <span className="leading-tight"><span className="block pt-1 font-semibold">{lead.name}</span><span className="text-[15px]">{lead.text}</span></span>
  </Link>
);

// One open menu: a card on the left, then columns of links. The words come from MENUS in lib/content.ts.
export function MegaMenu({ menu, done }: { menu: Menu; done: () => void }) {
  const { feature, side, columns } = menu;
  return (
    <div className={`grid max-h-[calc(100dvh-8.5rem)] gap-x-7 overflow-y-auto rounded-2xl bg-paper p-5 text-ink shadow-[0_24px_48px_-12px_rgb(var(--shade)_/_.45)] ${columns.length === 2 ? "grid-cols-[210px_1.25fr_1fr]" : "grid-cols-[200px_1.25fr_1fr_1fr]"}`}>
      <div className="flex flex-col">
        <Link href={feature.href} onClick={done} className="group block rounded-2xl bg-sun p-4">
          <span className="flex items-start justify-between"><span className="grid size-10 place-items-center rounded-full bg-paper text-brand"><Icon name={feature.icon} className="size-6" /></span><span className="rounded-full bg-paper/70 px-2.5 pt-1 text-[15px] font-semibold leading-6">{feature.badge}</span></span>
          <span className="mt-4 block text-xl font-bold leading-tight">{feature.name}</span>
          <span className="mt-1 block text-[15px] leading-snug">{feature.text}</span>
          <span className="mt-3 inline-block rounded-full bg-cover px-4 pb-1.5 pt-2.5 font-semibold leading-tight text-white transition-colors group-hover:bg-night">{feature.button}</span>
        </Link>
        <h2 className="mb-1 mt-5 text-base font-semibold">{side.title}</h2>
        <ul>{side.links.map(([name, href]) => <li key={name}><Link href={href} onClick={done} className="-mx-2 block rounded-lg px-2 pb-1 pt-1.5 text-base leading-snug hover:bg-tint">{name}</Link></li>)}</ul>
      </div>
      {columns.map(column => (
        <section key={column.title} className="flex min-w-0 flex-col">
          <h2 className="mb-2.5 text-base font-semibold">{column.title}</h2>
          {column.lead && <Lead lead={column.lead} done={done} />}
          <ul className={column.look === "pictures" ? "grid flex-1 auto-rows-fr grid-cols-2 gap-2.5 lg:grid-cols-4" : column.look === "two" || column.look === "scores" && columns.length === 2 ? "grid flex-1 auto-rows-fr items-center gap-x-2 lg:grid-cols-2" : "grid flex-1 auto-rows-fr items-center"}>
            {column.links.map(link => (
              <li key={link.name}>
                {column.look === "pictures" ? (
                  <Link href={link.href} onClick={done} className="group flex h-full flex-col justify-center rounded-2xl bg-page p-1.5 text-center text-[15px] font-medium leading-tight transition-colors hover:bg-tint">
                    <span className="relative mx-auto mb-1 block aspect-square w-full max-w-24 overflow-hidden transition-transform group-hover:scale-105 motion-reduce:transition-none">
                      <Image src={pictures} alt="" sizes="384px" loading="eager" className="absolute h-auto w-[400%] max-w-none" style={{ left: `${-100 * (Number(link.icon) % 4)}%`, top: Number(link.icon) < 4 ? 0 : "-100%" }} />
                    </span>{link.name}
                  </Link>
                ) : (
                  <Link href={link.href} onClick={done} className="flex items-center gap-2.5 rounded-xl px-1.5 py-1 text-base leading-snug transition-colors hover:bg-tint">
                    {column.look === "scores" ? <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent pt-0.5 text-[15px] font-bold text-night">{link.icon}</span> : <span className="grid size-8 shrink-0 place-items-center rounded-full bg-page text-brand"><Icon name={link.icon} className="size-[18px]" /></span>}
                    <span className="pt-0.5">{link.name}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
          {column.more && <><h2 className="mb-1 mt-4 text-base font-semibold">{column.more.title}</h2><ul className="grid grid-cols-2 gap-x-2">{column.more.links.map(([name, href]) => <li key={name}><Link href={href} onClick={done} className="block rounded-lg px-1.5 pb-1 pt-1.5 text-base leading-snug hover:bg-tint">{name}</Link></li>)}</ul></>}
        </section>
      ))}
    </div>
  );
}
