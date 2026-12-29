import type { Metadata } from "next";
import { MyProjects } from "@/components/MyProjects";

export const metadata: Metadata = { title: "Favorites" };
export default function Favorites() { return <MyProjects favorites />; }
