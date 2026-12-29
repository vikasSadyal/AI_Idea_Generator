import type { Metadata } from "next";
import { IdeasHome } from "@/components/IdeasHome";

export const metadata: Metadata = { title: "Check an idea" };
export default function Ideas() {
  return <IdeasHome />;
}
