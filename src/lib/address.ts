// Every idea has its own code in the dashboard's addresses.
// The code is worked out from the idea's id, so it is the same on every device. It starts with a digit, and no tab does that without a dash.
export function codeOf(id: string) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (const letter of id) { const n = letter.codePointAt(0)!; a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  const n = 4294967296 * (2097151 & b) + (a >>> 0);
  return `${n % 10}${Math.floor(n / 10).toString(36).padStart(7, "0").slice(-7)}`;
}
export const isCode = (word = "") => /^\d[0-9a-z]{7}$/.test(word);
// The idea's code and the tab in an address. Old addresses have no code.
export function inPath(path: string): { code: string; part?: string } {
  const [, , , one, two] = path.split("/");
  return isCode(one) ? { code: one, part: two } : { code: "", part: one };
}
export const withoutCode = (path: string) => path.split("/").filter(word => !isCode(word)).join("/");
