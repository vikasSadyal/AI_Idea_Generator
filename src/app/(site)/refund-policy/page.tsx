import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { REFUNDS } from "@/lib/legal";

export const metadata: Metadata = { title: REFUNDS.title, description: REFUNDS.intro };
export default function Page() { return <DocPage doc={REFUNDS} />; }
