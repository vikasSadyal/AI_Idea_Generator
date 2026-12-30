import type { SupabaseClient } from "@supabase/supabase-js";
import type { Idea, KeywordRow } from "./engine";
import { accountsOn, loggedIn, supabase } from "./login";
import { viewing } from "./viewing";

export type Workspace = { name: string; language: string; ideas: Record<string, Idea>; keywords: KeywordRow[]; importedAt: string | null };
export const emptyWorkspace: Workspace = { name: "", language: "English", ideas: {}, keywords: [], importedAt: null };

// Everything is kept in this browser. When someone is logged in, their ideas are also kept in the "ideas" table
// (supabase/migrations), so they are there on every device. Nothing else in the app touches storage.
// Old site name kept on purpose: a new key would hide work people already saved.
const KEY = "parakh.workspace", SYNC = "ideagenerator.sync";
// owner: whose ideas this browser holds, "" when they were made without an account.
// waiting: ideas changed or deleted here that the account doesn't have yet. It survives closing the page.
type Sync = { owner: string; waiting: string[] };
let sync: Sync = { owner: "", waiting: [] }, last: Record<string, Idea> = {}, online: { db: SupabaseClient; user: string } | null = null, listening = false;

const readSync = (): Sync => { try { return { owner: "", waiting: [], ...(JSON.parse(localStorage.getItem(SYNC) ?? "{}") as Partial<Sync>) }; } catch { return { owner: "", waiting: [] }; } };
const keepSync = (change: Partial<Sync>) => { sync = { ...sync, ...change }; localStorage.setItem(SYNC, JSON.stringify(sync)); };
const keepLocal = (w: Workspace) => { localStorage.setItem(KEY, JSON.stringify(w)); last = w.ideas; };
const readLocal = (): Workspace => { try { const saved = localStorage.getItem(KEY); return saved ? { ...emptyWorkspace, ...(JSON.parse(saved) as Partial<Workspace>) } : emptyWorkspace; } catch { return emptyWorkspace; } };

export type Saved = "browser" | "account" | "waiting";
let tell: (where: Saved) => void = () => {};
export const onSaved = (f: typeof tell) => { tell = f; };

async function readAccount(db: SupabaseClient) {
  const ideas: Record<string, Idea> = {};
  for (let from = 0; ; from += 100) {
    const { data, error } = await db.from("ideas").select("id,data").order("id").range(from, from + 99);
    if (error) throw error;
    for (const row of data as { id: string; data: Idea }[]) ideas[row.id] = row.data;
    if (data.length < 100) return ideas;
  }
}

let timer: ReturnType<typeof setTimeout> | undefined, sending: Promise<boolean> | null = null;
// Sends what is waiting. True when the account has everything.
function send(): Promise<boolean> {
  clearTimeout(timer);
  return (sending ??= (async () => {
    try {
      while (online && sync.waiting.length) {
        const ids = sync.waiting.slice(0, 40), sent = last;
        const rows = ids.filter(id => sent[id]).map(id => ({ user_id: online!.user, id, data: sent[id] })), gone = ids.filter(id => !sent[id]);
        const at = new Date().toISOString();
        if (rows.length) { const { error } = await online.db.from("ideas").upsert(rows.map(r => ({ ...r, updated_at: at }))); if (error) throw error; }
        if (gone.length) { const { error } = await online.db.from("ideas").delete().eq("user_id", online.user).in("id", gone); if (error) throw error; }
        keepSync({ waiting: sync.waiting.filter(id => !ids.includes(id) || last[id] !== sent[id]) }); // changed again meanwhile: stays
      }
      if (online) tell("account");
      return true;
    } catch { tell("waiting"); timer = setTimeout(send, 30_000); return false; }
  })().finally(() => { sending = null; })); // not inside: with nothing to send it would run too early and block every later send
}

export const repo = {
  async load(): Promise<Workspace> {
    const seen = viewing();
    if (seen) { // an admin looking at someone's account: this browser's own work isn't touched
      const res = await fetch(`/api/admin/account?id=${encodeURIComponent(seen.id)}`);
      if (!res.ok) throw new Error("This account couldn't be opened.");
      tell("account");
      return { ...emptyWorkspace, ideas: (await res.json() as { ideas: Record<string, Idea> }).ideas };
    }
    const local = readLocal();
    sync = readSync(); last = local.ideas;
    if (!accountsOn || !loggedIn()) return local;
    const db = await supabase(), user = (await db.auth.getSession()).data.session?.user.id;
    if (!user) return local;
    let account: Record<string, Idea>;
    try { account = await readAccount(db); } catch (error) {
      if ((error as { code?: string }).code === "PGRST205") return local; // the table isn't there yet: keep working in the browser
      if (sync.owner && sync.owner !== user) { // never show or change someone else's ideas
        keepSync({ owner: user, waiting: [] }); keepLocal(emptyWorkspace);
        throw error;
      }
      if (sync.owner) { online = { db, user }; timer = setTimeout(send, 30_000); }
      tell("waiting");
      return local;
    }
    const ideas = { ...account };
    let waiting: string[] = [];
    if (sync.owner === user) { // the account is right, except for changes it hasn't got yet
      waiting = sync.waiting;
      for (const id of waiting) if (local.ideas[id]) ideas[id] = local.ideas[id]; else delete ideas[id];
    } else if (!sync.owner) for (const idea of Object.values(local.ideas)) { // made before logging in: they move into the account
      const old = account[idea.id];
      if (!old || (idea.check?.at ?? "") > (old.check?.at ?? "")) { ideas[idea.id] = old ? { ...old, check: idea.check, evidence: idea.evidence, history: idea.history } : idea; waiting.push(idea.id); }
    }
    const mine = sync.owner && sync.owner !== user ? { ...emptyWorkspace, ideas } : { ...local, ideas };
    keepSync({ owner: user, waiting });
    keepLocal(mine);
    online = { db, user };
    void send();
    if (!listening) { listening = true; addEventListener("online", () => void send()); }
    // Logged out in another tab: this one must not save that person's ideas here again.
    db.auth.onAuthStateChange(event => { if (event === "SIGNED_OUT" && online && !localStorage.getItem(SYNC)) { online = null; location.assign("/login"); } });
    return mine;
  },
  async save(workspace: Workspace) {
    if (viewing()) return;
    const before = last, now = workspace.ideas;
    const changed = sync.owner ? [...new Set([...Object.keys(before), ...Object.keys(now)])].filter(id => before[id] !== now[id]) : [];
    if (changed.length) keepSync({ waiting: [...new Set([...sync.waiting, ...changed])] });
    keepLocal(workspace);
    if (changed.length && online) { clearTimeout(timer); timer = setTimeout(send, 800); }
  },
  // Before logging out: sends the last changes, then takes this person's ideas off this browser. False when they couldn't be sent.
  async leave(evenIfNotSent = false) {
    if (!sync.owner) sync = readSync();
    if (!sync.owner) return true;
    if (!evenIfNotSent && !(online && (await send()) && (await send()))) return false;
    online = null; clearTimeout(timer);
    localStorage.removeItem(KEY); localStorage.removeItem(SYNC);
    return true;
  },
};
