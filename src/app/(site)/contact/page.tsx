import { Duo } from "@/components/Duo";
import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { Box, Cards, Pair, Section, TodoBox } from "@/components/PageParts";
import { WhatsAppForm } from "@/components/WhatsAppForm";
import { Icon } from "@/components/Icon";
import { COMPANY, MAIL_LINK, PHONE_LINK } from "@/lib/company";
import { CONTACT } from "@/lib/legal";
import { CONTACT_SEND, CONTACT_TOPICS, MORE_FAQ } from "@/lib/pagewords";

export const metadata: Metadata = { title: CONTACT.title, description: "Ask AI Idea Generator a question, report a problem or suggest something. You don't need an account to write to us." };

const ANSWERS = [MORE_FAQ[0].list[0], MORE_FAQ[0].list[2], MORE_FAQ[2].list[1], MORE_FAQ[3].list[0]];

export default function Page() {
  return (
    <Article title={CONTACT.title} intro={CONTACT.intro} facts={CONTACT.facts}>
      <ul className="mb-5 grid gap-5 md:grid-cols-3">
        {[["phone", "Call us", COMPANY.phone, PHONE_LINK], ["mail", "Email us", COMPANY.email, MAIL_LINK], ["chat", "Write here", "Send a message", "/app/help"]].filter(w => w[3]).map(([icon, name, text, href]) => (
          <li key={name}>
            {href.startsWith("/") ? (
              <Link href={href} className="raised raised-link flex h-full items-center gap-5 rounded-xl p-6"><span className="grid size-14 shrink-0 place-items-center rounded-lg gloss text-accent"><Icon name={icon} className="size-7" /></span><span className="min-w-0"><span className="block text-lg">{name}</span><strong className="block text-2xl font-bold leading-tight [font-stretch:80%] [overflow-wrap:anywhere]">{text}</strong></span></Link>
            ) : (
              <a href={href} className="raised raised-link flex h-full items-center gap-5 rounded-xl p-6"><span className="grid size-14 shrink-0 place-items-center rounded-lg gloss text-accent"><Icon name={icon} className="size-7" /></span><span className="min-w-0"><span className="block text-lg">{name}</span><strong className="block text-2xl font-bold leading-tight [font-stretch:80%] [overflow-wrap:anywhere]">{text}</strong></span></a>
            )}
          </li>
        ))}
      </ul>
      <Pair wide>
        <Box><h2 className="mb-5 text-4xl"><Duo>Write to us on WhatsApp</Duo></h2><WhatsAppForm phone={COMPANY.phone} /></Box>
        <TodoBox title="What helps us answer" items={CONTACT_SEND}><p className="text-lg">For a payment, add the date, the amount and the payment number. Never send a password, card number or OTP.</p></TodoBox>
      </Pair>
      <Section title="What is it about?" text="These pages may answer you faster than we can."><Cards items={CONTACT_TOPICS} /></Section>
      <Section title="Asked before" text={<>Four short answers. <Link href="/faq" className="font-semibold text-ink underline">Read all the questions</Link></>}>
        <dl className="grid gap-5 md:grid-cols-2">{ANSWERS.map(([q, a]) => <div key={q} className="raised rounded-xl p-6"><dt className="text-2xl font-bold [font-stretch:88%]">{q}</dt><dd className="mt-2 text-lg text-soft">{a}</dd></div>)}</dl>
      </Section>
    </Article>
  );
}
