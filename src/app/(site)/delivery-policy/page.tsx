import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { DELIVERY } from "@/lib/legal";

export const metadata: Metadata = { title: DELIVERY.title, description: DELIVERY.intro };
export default function Page() { return <DocPage doc={DELIVERY} />; }
