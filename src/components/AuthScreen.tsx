import { Duo } from "@/components/Duo";
import Link from "next/link";
import { DashboardSlides } from "./DashboardSlides";
import { Brand } from "./Logo";

// The frame around every login screen: pictures of the dashboard on the left, the form on the right.
export function AuthScreen({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <main className="slant compact deep-pale grid min-h-dvh max-lg:grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <section className="night flex flex-col px-5 py-5 lg:m-3 lg:rounded-[28px] lg:px-10 lg:py-5">
        <Link href="/" className="self-start"><Brand dark /></Link>
        <div className="m-auto w-[min(100%,48rem,calc((100dvh-15rem)*16/9))] py-3 max-lg:hidden">
          <h2 className="mb-4 text-3xl [@media(min-height:800px)]:text-5xl"><Duo>Check your idea before you spend on it</Duo></h2>
          <DashboardSlides />
        </div>
      </section>
      <section className="grid place-items-center px-4 py-8 max-lg:content-start lg:px-10 lg:py-4">
        <div className="sheet w-full max-w-md p-5 sm:px-8 sm:py-6">
          <h1 className="text-3xl">{title}</h1>
          {intro && <p className="mt-1 text-soft">{intro}</p>}
          {children}
        </div>
      </section>
    </main>
  );
}
