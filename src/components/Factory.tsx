import Image from "next/image";
import back from "../../public/factory-back.webp";
import blueBack from "../../public/factory-back-blue.webp";
import front from "../../public/factory-front.webp";
import blueFront from "../../public/factory-front-blue.webp";
import { STRONG } from "@/lib/engine";

// Real results from the research file of 23 Dec 2026: keyword, score, sellers, sellers past 60 days.
// They reach the scanner from the last to the first. The trapdoor in globals.css (@keyframes trap)
// opens for places 2, 5 and 7, so keep the weak ones there.
const KEYWORDS = [["reels bundle", 75, 12, 8], ["resume template", 14, 6, 0], ["class 10 board exam", 83, 46, 10], ["wedding invitation video", 79, 15, 10], ["trading journal", 15, 6, 0], ["yoga course", 66, 15, 10], ["typing course", 21, 4, 2]] as const;

// Keywords ride a belt through a scanner. Strong ones go ahead and weak ones drop out. The machine is
// two pictures drawn ahead of time (tools/ledger/factory.js); only small layers move between them.
export function Factory() {
  // Only the drawing in the chosen colour is shown, and a hidden lazy picture is never downloaded.
  const picture = { alt: "", loading: "lazy", sizes: "(min-width: 1100px) 100vw, 1100px", } as const;
  return (
    <div role="img" aria-label="Keywords ride a conveyor belt into a scanner. Strong ones, such as wedding invitation video with a score of 79, go ahead. Weak ones, such as resume template with 14, drop into a bin." className="factory">
      <Image src={back} {...picture} alt="" className="pic-purple absolute inset-0 size-full" /><Image src={blueBack} {...picture} alt="" className="pic-blue absolute inset-0 size-full" />
      <div className="belt belt-in"><i /></div><div className="belt belt-out"><i /></div>
      <i className="trap trap-left" /><i className="trap trap-right" />
      {KEYWORDS.map(([word, score], n) => (
        <div key={word} className={`ride ${score < STRONG ? "ride-weak" : ""}`} style={{ "--n": n } as React.CSSProperties}>
          {word}<b className={score < STRONG ? "bg-line text-night" : "bg-accent text-night"}>{score}</b>
        </div>
      ))}
      <i className="beam" />
      <Image src={front} {...picture} alt="" className="pic-purple absolute inset-0 size-full" /><Image src={blueFront} {...picture} alt="" className="pic-blue absolute inset-0 size-full" />
      <div className="screen">
        {KEYWORDS.map(([word, score, sellers, lasting], n) => (
          <div key={word} style={{ "--n": n } as React.CSSProperties}>
            <strong>{word}</strong><em className={score < STRONG ? "text-line" : "text-accent"}>{score}</em>
            <span>{sellers} sellers, {lasting} past 60 days</span><span className="text-right">{score < STRONG ? "Weak" : "Strong"}</span>
            <u><i className={score < STRONG ? "bg-line" : "bg-accent"} style={{ width: `${score}%` }} /></u>
          </div>
        ))}
      </div>
    </div>
  );
}
