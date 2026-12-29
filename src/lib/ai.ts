import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { saveError } from "./errorlog";

// Talks to the AI services. Each one is on only when its key is set, and everything on the site works without any.
// Keys are listed in .env.example. If one service fails, the next one is tried.
export type Answer = { text: string; model: string; sources: { title: string; url: string }[] };
type Service = { id: string; name: string; web: boolean; ready: () => boolean; ask: (rules: string, message: string, web: boolean, light: boolean) => Promise<Omit<Answer, "model">> };
const env = (name: string) => process.env[name]?.trim() ?? "";

// Groq, ChatGPT, Gemini and Grok all accept the same chat format.
// A setting can hold several keys with commas between them. If one key fails, the next one is tried.
// Groq counts each model separately, so a second, smaller model can answer when the first has reached its limit.
const resting = new Map<string, number>(); // a key and model that failed, and when they may be used again
function chat(id: string, name: string, key: string, url: string, model: string, usual = "", small = ""): Service {
  const keys = () => env(key).split(",").map(k => k.trim()).filter(Boolean);
  return {
    id, name, web: false, ready: () => Boolean(keys().length && (env(model) || usual)),
    ask: async (rules, message, _web, light) => {
      const all = keys(), main = env(model) || usual, models = !small ? [main] : light ? [small, main] : [main, small];
      const awake = models.flatMap(use => all.map(k => ({ k, use }))).filter(({ k, use }) => (resting.get(`${use} ${k}`) ?? 0) <= Date.now());
      let problem = "every key is resting";
      for (const { k: one, use } of awake) {
        const rest = (seconds: number, why: string) => { resting.set(`${use} ${one}`, Date.now() + seconds * 1000); problem = why; console.error(`${name} key ${all.indexOf(one) + 1} of ${all.length}, ${use}: ${why}`); };
        let res: Response, data: { choices?: { message?: { content?: string } }[] };
        try {
          res = await fetch(url || env("AI_URL") || "https://api.x.ai/v1/chat/completions", {
            method: "POST", signal: AbortSignal.timeout(45_000),
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${one}` },
            body: JSON.stringify({ model: use, messages: [{ role: "system", content: rules }, { role: "user", content: message }] }),
          });
          // The request itself is wrong, so another key would get the same answer.
          if ([400, 404, 413, 422].includes(res.status)) throw new Error(`HTTP ${res.status}`, { cause: "request" });
          if (!res.ok) { rest(res.status === 429 ? Number(res.headers.get("retry-after")) || 60 : res.status < 500 ? 3600 : 30, `HTTP ${res.status}`); continue; }
          data = await res.json();
        } catch (error) {
          if (error instanceof Error && error.cause === "request") throw error;
          rest(30, "no answer"); continue;
        }
        const text = data.choices?.[0]?.message?.content ?? "";
        if (text.trim()) return { text, sources: [] };
        problem = "empty answer";
      }
      throw new Error(problem);
    },
  };
}

const claude: Service = {
  id: "claude", name: "Claude", web: true, ready: () => Boolean(env("ANTHROPIC_API_KEY")),
  ask: async (rules, message, web) => {
    const client = new Anthropic({ timeout: 120_000, maxRetries: 1 });
    const messages: Anthropic.Beta.Messages.BetaMessageParam[] = [{ role: "user", content: message }];
    const sources = new Map<string, string>();
    let text = "";
    // A long web search can pause. Sending the answer back lets it go on.
    for (let turn = 0; turn < 4; turn++) {
      const answer = await client.beta.messages.stream({
        model: env("CLAUDE_MODEL") || "claude-opus-5-6", max_tokens: 16_000, system: rules, messages, output_config: { effort: "medium" },
        betas: ["server-side-fallback-2026-07-01"], fallbacks: "default", // another Claude model answers if this one declines
        ...(web && { tools: [{ type: "web_search_20260318" as const, name: "web_search" as const, max_uses: 5 }] }),
      }).finalMessage();
      if (answer.stop_reason === "refusal") throw new Error("Claude declined");
      for (const block of answer.content) {
        if (block.type !== "text") continue;
        text += block.text;
        for (const c of block.citations ?? []) if (c.type === "web_search_result_location") sources.set(c.url, c.title ?? c.url);
      }
      if (answer.stop_reason !== "pause_turn") break;
      messages.push({ role: "assistant", content: answer.content });
    }
    return { text, sources: [...sources].slice(0, 12).map(([url, title]) => ({ url, title })) };
  },
};

const SERVICES = [
  claude,
  chat("groq", "Groq", "GROQ_API_KEYS", "https://api.groq.com/openai/v1/chat/completions", "GROQ_MODEL", "openai/gpt-oss-120b", "openai/gpt-oss-20b"),
  chat("chatgpt", "ChatGPT", "OPENAI_API_KEY", "https://api.openai.com/v1/chat/completions", "OPENAI_MODEL"),
  chat("gemini", "Gemini", "GEMINI_API_KEY", "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", "GEMINI_MODEL"),
  chat("grok", "Grok", "AI_KEY", "", "AI_MODEL", "grok-4.3"),
];
export const aiServices = () => SERVICES.filter(s => s.ready()).map(({ id, name, web }) => ({ id, name, web }));

// Global, because Next.js can load this file once for pages and again for API routes.
const count = ((globalThis as { aiCount?: { day: string; used: number } }).aiCount ??= { day: "", used: 0 });
const most = () => Number(env("AI_DAY_LIMIT")) || 200;
const today = () => new Date().toISOString().slice(0, 10);
export const aiToday = () => ({ used: count.day === today() ? Math.min(count.used, most()) : 0, most: most() });
function allowed() { // stops a surprise bill; resets when the server restarts
  if (today() !== count.day) { count.day = today(); count.used = 0; }
  return count.used++ < most();
}
// "light" is for small jobs, which a smaller model does just as well.
// "want" is the service the person chose. Web research only goes to services that can do it.
export async function askAi(rules: string, message: string, want = "", web = false, light = false): Promise<Answer | null> {
  const ready = SERVICES.filter(s => s.ready() && (!web || s.web)).sort((a, b) => Number(b.id === want) - Number(a.id === want));
  if (!ready.length || !allowed()) return null;
  for (const service of ready) {
    try {
      const answer = await service.ask(rules, message, web, light);
      if (answer.text.trim()) return { ...answer, model: service.name };
    } catch (error) {
      const why = error instanceof Error ? error.message : String(error);
      console.error(`${service.name} didn't answer:`, why);
      await saveError({ kind: "Server", message: `${service.name} didn't answer: ${why}`, where: "AI" });
    }
  }
  return null;
}
