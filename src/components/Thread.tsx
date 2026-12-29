import type { Ticket } from "@/lib/desk";

const time = (at: string) => new Date(at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
export const StarRow = ({ stars }: { stars: number }) => <span role="img" aria-label={`${stars} of 5 stars`} className="whitespace-nowrap text-2xl leading-none text-[#ffc800] [-webkit-text-stroke:1px_#b98500]">{"★".repeat(stars)}<span className="text-transparent">{"★".repeat(5 - stars)}</span></span>;

// One conversation. "me" is the side that is reading it.
export function Thread({ ticket, me }: { ticket: Ticket; me: "user" | "admin" }) {
  return (
    <>
      {ticket.stars > 0 && <p className="mb-3"><StarRow stars={ticket.stars} /></p>}
      <ul className="grid gap-3">
        {ticket.notes.map((n, k) => (
          <li key={k} className={`max-w-[min(100%,60ch)] rounded-2xl px-4 pb-2 pt-3 ${n.from === me ? "ml-auto bg-cover text-white" : "mr-auto bg-tint"}`}>
            <span className="block text-base font-semibold">{n.from === me ? "You" : n.from === "admin" ? "AI Idea Generator" : "User"}, <time dateTime={n.at}>{time(n.at)}</time></span>
            <span className="block whitespace-pre-wrap [overflow-wrap:anywhere]">{n.text}</span>
          </li>
        ))}
        {!ticket.notes.length && <li className="text-soft">Stars only, no message.</li>}
      </ul>
    </>
  );
}
