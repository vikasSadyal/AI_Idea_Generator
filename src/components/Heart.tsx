"use client";

import type { Idea } from "@/lib/engine";
import { changeIdea } from "@/lib/store";
import { Icon } from "./Icon";

// The heart on an idea. It keeps the idea on the Favorites page, and is saved with the idea.
export const Heart = ({ idea, className = "" }: { idea: Idea; className?: string }) => (
  <button type="button" aria-pressed={Boolean(idea.fav)} aria-label={`Favorite: ${idea.title || "Untitled idea"}`} title={idea.fav ? "Take out of favorites" : "Add to favorites"} onClick={() => changeIdea(idea.id, { fav: !idea.fav })} className={`grid size-10 shrink-0 place-items-center rounded-full hover:bg-tint ${idea.fav ? "text-[#d6336c] [&_svg]:fill-current" : ""} ${className}`}>
    <Icon name="heart" className="size-5" />
  </button>
);
