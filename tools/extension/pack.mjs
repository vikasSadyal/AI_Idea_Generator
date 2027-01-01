// Puts the extension folder into public/ai-idea-generator-extension.zip, which customers download.
// "npm run pack" after you change the extension. "npm run build" does it by itself, with the live address first.
// "npm run pack:store" makes extension/release/ai-idea-generator-<version>.zip for the Chrome Web Store: manifest.json at the top,
// only the live addresses, and no "key", which the store refuses.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { crc32, deflateRawSync } from "node:zlib";

const root = new URL("../../", import.meta.url), from = new URL("extension/", root), store = process.argv.includes("--store"), live = store || process.argv.includes("--live");
const LOCAL = '"http://localhost:3000", "https://aiideagenerator.in"', LIVE = '"https://aiideagenerator.in", "http://localhost:3000"';
const files = readdirSync(from, { recursive: true, withFileTypes: true }).filter(f => f.isFile())
  .map(f => `${f.parentPath}/${f.name}`.replace(/[\\/]+/g, "/")).filter(f => !f.includes("/extension/release/")).sort(); // release/ holds the store files, not the extension
const base = files.find(f => f.endsWith("/manifest.json")).slice(0, -"manifest.json".length);

// What people see in the Chrome Web Store. Name: up to 75 letters. Description: up to 132.
const STORE = { name: "AI Idea Generator: Business Idea Validator", short_name: "Idea Generator", description: "Check a business idea with real Facebook ads, Google Search, Google Trends and competitors' prices, in one scan you start." };
if (STORE.name.length > 75 || STORE.description.length > 132) throw new Error("The store name or description is too long.");

const parts = [], list = []; let at = 0, version = "";
for (const file of files) {
  let data = readFileSync(file);
  if (live && file === `${base}share.js`) {
    const text = data.toString("utf8");
    if (!text.includes(LOCAL) && !text.includes(LIVE)) throw new Error("extension/share.js: the list of addresses has changed. Update tools/extension/pack.mjs too.");
    data = Buffer.from(store ? text.replace(/const SITES = \[.*?\];/, 'const SITES = ["https://www.aiideagenerator.in", "https://aiideagenerator.in"];') : text.replace(LOCAL, LIVE));
  }
  if (store && file === `${base}manifest.json`) {
    const manifest = JSON.parse(data.toString("utf8"));
    delete manifest.key;
    for (const script of manifest.content_scripts) script.matches = script.matches.filter(m => !m.includes("localhost"));
    Object.assign(manifest, STORE);
    version = manifest.version;
    data = Buffer.from(JSON.stringify(manifest, null, 2));
  }
  if (store && data.includes("localhost")) throw new Error(`${file} still has a localhost address.`);
  const name = Buffer.from(`${store ? "" : "ai-idea-generator-extension/"}${file.slice(base.length)}`), packed = deflateRawSync(data), head = Buffer.alloc(26);
  head.writeUInt16LE(20, 0); head.writeUInt16LE(0x800, 2); head.writeUInt16LE(8, 4); head.writeUInt16LE(0x21, 8); // names in UTF-8, deflate, a fixed date
  head.writeUInt32LE(crc32(data), 10); head.writeUInt32LE(packed.length, 14); head.writeUInt32LE(data.length, 18); head.writeUInt16LE(name.length, 22);
  const place = Buffer.alloc(14); place.writeUInt32LE(at, 10);
  parts.push(Buffer.from("PK\x03\x04", "latin1"), head, name, packed);
  list.push(Buffer.from("PK\x01\x02\x14\x00", "latin1"), head, place, name);
  at += 30 + name.length + packed.length;
}
const index = Buffer.concat(list), end = Buffer.alloc(22);
end.write("PK\x05\x06", 0, "latin1"); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(index.length, 12); end.writeUInt32LE(at, 16);
if (store) mkdirSync(new URL("release/", from), { recursive: true });
const out = store ? `extension/release/ai-idea-generator-${version}.zip` : "public/ai-idea-generator-extension.zip";
writeFileSync(new URL(out, root), Buffer.concat([...parts, index, end]));
console.log(`${files.length} files packed${live ? ", live address first" : ""}: ${out}`);
