// Turns a research file from the extension into src/data/research.json, which phone checks are matched against.
//   npm run research "C:/Users/you/Downloads/research-for-claude-....json"
import { readFileSync, writeFileSync } from "node:fs";
import { COMMON, parseResearchFile, subjects } from "../../src/lib/engine.ts";

const file = process.argv[2];
if (!file) { console.error("Give the path of the research file."); process.exit(1); }
const text = readFileSync(file, "utf8");
const at = JSON.parse(text).exportedAt;
Date.now = () => Date.parse(at); // count ad ages on the day the research was done, not today

const runs = parseResearchFile(text).filter(run => run.country === "IN");
const all = runs.flatMap(run => run.ads);
const ads = new Set(all.map(ad => ad.id)).size, sellers = new Set(all.map(ad => ad.advertiser.toLowerCase())).size;
const topics = subjects(runs)
  .filter(t => t.base.split(" ").some(word => !COMMON.has(word)))
  .map(({ base, evidence }) => ({ base, evidence: { ...evidence, examples: [] } })) // no ad text: it belongs to the sellers
  .sort((a, b) => a.base.localeCompare(b.base));
writeFileSync(new URL("../../src/data/research.json", import.meta.url), JSON.stringify({ at, ads, sellers, topics }) + "\n");
console.log(`${topics.length} topics from ${ads} ads by ${sellers} sellers saved, checked ${at}`);
