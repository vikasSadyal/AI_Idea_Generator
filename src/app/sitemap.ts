import type { MetadataRoute } from "next";
import { CALCULATORS } from "@/lib/calculators";
import { GUIDES, POSTS } from "@/lib/content";
import { TEMPLATES } from "@/lib/library";
import { SITE } from "@/lib/site";

// Every public page. Add a new one here too.
const PAGES = ["", "/business-idea-validator", "/examples", "/pricing", "/tools", "/method", "/why-ideas-fail", "/guides", "/blog", "/glossary", "/faq", "/extension", "/about", "/contact", "/privacy", "/terms", "/cookie-policy", "/refund-policy", "/delivery-policy", "/disclaimer"];
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map(path => ({ url: SITE + path })),
    ...POSTS.map(p => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.date })),
    ...GUIDES.map(g => ({ url: `${SITE}/guides/${g.slug}` })),
    ...CALCULATORS.map(c => ({ url: `${SITE}/calculators/${c.slug}` })),
    ...TEMPLATES.map(t => ({ url: `${SITE}/templates/${t.slug}` })),
  ];
}
