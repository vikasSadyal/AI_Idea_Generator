import type { Metadata } from "next";
import { MyProjects } from "@/components/MyProjects";

export const metadata: Metadata = { title: "My projects" };
export default function Projects() { return <MyProjects />; }
