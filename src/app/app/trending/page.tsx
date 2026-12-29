import type { Metadata } from "next";
import { TrendingIdeas } from "@/components/TrendingIdeas";

export const metadata: Metadata = { title: "Trending ideas" };
export default function Trending() { return <TrendingIdeas />; }
