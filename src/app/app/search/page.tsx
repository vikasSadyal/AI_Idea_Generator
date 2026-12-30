"use client";

import { useRouter } from "next/navigation";
import { IdeaFeed } from "@/components/IdeaFeed";
import { closeCheck } from "@/lib/checks";
import { openIdea, sortIdeas, useStore } from "@/lib/store";
import { pathOf } from "@/lib/tools";

export default function Search() {
  const { ready, workspace } = useStore(), router = useRouter();
  if (!ready) return <p role="status" className="py-12 text-center text-lg text-soft">Loading your ideas…</p>;
  return <IdeaFeed big ideas={sortIdeas(workspace.ideas).filter(i => i.status !== "Dropped")} open={id => { closeCheck(); openIdea(id); router.push(pathOf("check", "", id)); }} />;
}
