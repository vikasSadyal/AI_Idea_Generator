import { CALCULATORS } from "@/lib/calculators";
import { GUIDES, POSTS } from "@/lib/content";
import { TEMPLATES } from "@/lib/library";
import { ABOUT_SITE, SITE, SITE_NAME } from "@/lib/site";

// A short summary of the site for AI tools.
const list = (title: string, links: (readonly [string, string, string])[]) => `## ${title}\n\n${links.map(([name, path, text]) => `- [${name}](${SITE}${path}): ${text}`).join("\n")}\n`;
export function GET() {
  const text = [
    `# ${SITE_NAME}\n\n> ${ABOUT_SITE}\n\nThe score is counted from real Facebook ads in India, and in a fresh scan also from ads on Google, with fixed rules, not by AI. It shows signs of demand, not profit.\n`,
    list("Main pages", [["Business idea validator", "/business-idea-validator", "Type an idea and see how many sellers in India advertise it"], ["Idea examples", "/examples", "Six ideas with their scores, sellers and prices"], ["How we score", "/method", "What the score counts and what it can't tell you"], ["Pricing", "/pricing", "Plans in rupees"], ["Questions and answers", "/faq", "Cost, privacy, AI and the score"], ["Why ideas fail", "/why-ideas-fail", "Six common reasons, and what to do"]]),
    list("Blog", POSTS.map(p => [p.title, `/blog/${p.slug}`, p.summary] as const)),
    list("Guides", GUIDES.map(g => [g.title, `/guides/${g.slug}`, g.summary] as const)),
    list("Free tools", [...CALCULATORS.map(c => [c.name, `/calculators/${c.slug}`, c.summary] as const), ...TEMPLATES.map(t => [`${t.name} template`, `/templates/${t.slug}`, t.summary] as const)]),
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
