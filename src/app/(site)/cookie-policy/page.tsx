import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { PrivacyButton } from "@/components/Privacy";
import { COOKIES } from "@/lib/legal";

export const metadata: Metadata = { title: COOKIES.title, description: COOKIES.intro };
export default function Page() { return <DocPage doc={COOKIES}><span className="inline-block font-semibold underline"><PrivacyButton /></span></DocPage>; }
