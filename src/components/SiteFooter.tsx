import Link from "next/link";
import { COMPANY, MAIL_LINK, PHONE_LINK } from "@/lib/company";
import { FOOTER } from "@/lib/content";
import { FooterIdea } from "./IdeaInput";
import { Icon } from "./Icon";
import { Brand } from "./Logo";
import { Partners } from "./Partners";
import { PrivacyButton } from "./Privacy";

export function SiteFooter() {
  return (
    <footer>
      {/* The name of the site, very large and only in outline. */}
      <p aria-hidden="true" className="big-name">Idea Generator</p>
      <div className="night rounded-t-[36px]">
        <div className="grid full gap-12 pb-14 pt-10 lg:grid-cols-[3fr_7fr] lg:gap-16">
          <div>
            <FooterIdea />
            <p className="mt-7 text-lg font-semibold">Talk to us</p>
            <ul className="mt-2 grid gap-2">
              {PHONE_LINK && <li><a href={PHONE_LINK} className="flex items-center gap-2.5 hover:underline"><Icon name="phone" className="text-accent" /><span className="pt-1">{COMPANY.phone}</span></a></li>}
              {MAIL_LINK && <li><a href={MAIL_LINK} className="flex items-center gap-2.5 hover:underline"><Icon name="mail" className="text-accent" /><span className="pt-1 [overflow-wrap:anywhere]">{COMPANY.email}</span></a></li>}
            </ul>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 xl:grid-cols-5">
            {FOOTER.map(group => (
              <div key={group.name}>
                <h2 className="text-lg font-semibold text-accent">{group.name}</h2>
                <ul className="mt-2">{group.links.map(([name, href]) => <li key={href}><Link href={href} className="block py-1.5 leading-snug hover:underline">{name}</Link></li>)}{group.name === "Rules" && <li><PrivacyButton /></li>}</ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="full pb-10">
          <div className="grid gap-8 border-t border-white/20 pt-8 xl:grid-cols-[1fr_auto] xl:items-center">
            <Partners />
            <div className="min-w-0 xl:text-right">
              <Link href="/" className="inline-block text-left"><Brand big dark /></Link>
              <p className="mt-2 text-white">Check your idea before you spend money on it.</p>
              <p className="text-white">© 2026 {COMPANY.name || "AI Idea Generator"}</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
