// A big title in two colours: its last part is dark gold and thin, or yellow on a dark box (.duo in globals.css).
// After a comma that is everything behind it; otherwise it is the last two words, or three when the two start with a small word.
const SMALL = /^(or|and|in|the|a|an|to|of|it|on|for|by|be)$/i;
export function Duo({ children }: { children: string }) {
  const words = children.split(" "), comma = words.findLastIndex(w => w.endsWith(","));
  if (words.length < 2) return children;
  let from = comma >= 0 && comma < words.length - 1 ? comma + 1 : words.length - Math.min(2, words.length - 1);
  if (from > 1 && comma < 0 && SMALL.test(words[from])) from--;
  return <>{words.slice(0, from).join(" ")} <em className="duo">{words.slice(from).join(" ")}</em></>;
}
