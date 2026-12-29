import type { Doc } from "@/lib/legal";
import { Article } from "./Article";
import { Cards, Section, TextCards, type CardItem } from "./PageParts";

const RULES: CardItem[] = [["file", "Terms", "What you may do here, and what we are responsible for.", "/terms"], ["lock", "Privacy", "What we keep, where it is, and how to delete it.", "/privacy"], ["wallet", "Refund policy", "Your first payment back within 7 days.", "/refund-policy"], ["layers", "Delivery policy", "How you get what you paid for.", "/delivery-policy"], ["settings", "Cookie policy", "What stays in your browser, and how to change it.", "/cookie-policy"], ["warning", "Disclaimer", "What a score can and can't promise.", "/disclaimer"]];

// The standard pages (lib/legal.ts): the short version first, then every part, then the other rules.
export function DocPage({ doc, children }: { doc: Doc; children?: React.ReactNode }) {
  return (
    <Article title={doc.title} intro={doc.intro} facts={doc.facts}>
      {doc.short && <div className="mb-10 rounded-2xl bg-sun p-6 lift md:p-8"><h2 className="text-3xl">In short</h2><ul className="mt-4 grid gap-x-10 gap-y-3 text-lg md:grid-cols-3">{doc.short.map(x => <li key={x} className="border-t-2 border-night/25 pt-3 font-medium">{x}</li>)}</ul></div>}
      <TextCards items={doc.parts} />
      {children}
      {doc.date && <><p className="text-lg">Last updated {doc.date}. The full text above is what counts, not the short version.</p><Section title="The other rules"><Cards items={RULES.filter(r => r[1] !== doc.title).slice(0, 4)} /></Section></>}
    </Article>
  );
}
