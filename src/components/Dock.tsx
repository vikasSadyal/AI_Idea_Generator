"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

const PLACES = [["/app", "Dashboard", "home"], ["/app/history", "History", "history"], ["/app/favorites", "Favorites", "heart"], ["/app/projects", "Projects", "folder"], ["/app/trending", "Trending ideas", "trend"], ["/app/research", "Idea generator", "spark"]];

// The see-through bar that floats at the bottom of every dashboard page. The name shows above an icon you point at.
export function Dock() {
  const path = usePathname();
  return (
    <nav aria-label="Shortcuts" className="mg-dock no-print fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 gap-1 rounded-full p-1.5 md:left-[calc(50%+116px*var(--size))] md:gap-2">
      {PLACES.map(([href, name, icon]) => (
        <Link key={href} href={href} aria-label={name} aria-current={path === href ? "page" : undefined} className="group relative grid size-11 place-items-center rounded-full text-ink hover:bg-black/8 aria-[current]:bg-black/10">
          <Icon name={icon} className="size-5.5" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-full mb-3 whitespace-nowrap rounded-lg bg-black px-3 pb-1 pt-2 leading-tight text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">{name}</span>
        </Link>
      ))}
    </nav>
  );
}
