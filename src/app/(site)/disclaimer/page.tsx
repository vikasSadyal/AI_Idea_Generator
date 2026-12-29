import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { DISCLAIMER } from "@/lib/legal";

export const metadata: Metadata = { title: DISCLAIMER.title, description: DISCLAIMER.intro };
export default function Page() { return <DocPage doc={DISCLAIMER} />; }
