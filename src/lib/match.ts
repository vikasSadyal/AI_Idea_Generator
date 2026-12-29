import { COMMON, type Evidence } from "./engine";

export type Topic = { base: string; evidence: Evidence };

const singular = (word: string) => word.replace(/(?<=ss)es$|(?<=[^s])s$/, "");
const FILLER = new Set([...COMMON, "class", "classes", "want", "start", "sell", "selling", "make", "making", "build", "idea", "small", "near", "home", "new", "people"].map(singular));
const wordsOf = (text: string) => new Set((text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).map(singular).filter(w => !FILLER.has(w)));

// Finds saved research on the same subject. All the topic's own words must be in the idea, and they must be
// at least half of what the idea is about, so "insurance agent crm" does not borrow the score of "insurance".
export function matchTopic(idea: string, topics: Topic[]): Topic | null {
  const wanted = wordsOf(idea);
  let best: { topic: Topic; hits: number } | null = null;
  for (const topic of topics) {
    const own = wordsOf(topic.base);
    if (!own.size || ![...own].every(w => wanted.has(w)) || own.size * 2 < wanted.size) continue;
    if (!best || own.size > best.hits || (own.size === best.hits && topic.evidence.sellers > best.topic.evidence.sellers)) best = { topic, hits: own.size };
  }
  return best?.topic ?? null;
}
