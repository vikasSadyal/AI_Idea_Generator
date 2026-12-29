import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { TERMS } from "@/lib/legal";

export const metadata: Metadata = { title: TERMS.title, description: TERMS.intro };
export default function Page() { return <DocPage doc={TERMS} />; }
