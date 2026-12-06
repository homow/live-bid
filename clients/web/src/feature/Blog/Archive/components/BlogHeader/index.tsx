import {ArrowDownLeft, BookOpen} from "lucide-react";
import Link from "next/link";

export function BlogHeader() {
  return (
    <header className="relative mb-12 overflow-hidden rounded-3xl border border-white/6 bg-[#1b202c] px-6 py-10 sm:px-10 sm:py-14">
      <div className="pointer-events-none absolute -left-20 -top-28 size-80 rounded-full bg-indigo-600/15 blur-[90px]"/>
      <div className="pointer-events-none absolute -bottom-32 right-1/3 size-64 rounded-full bg-violet-600/10 blur-[90px]"/>

      <div className="relative z-10 max-w-3xl space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300">
          <BookOpen size={14}/>
          <span>Live Bid Blog</span>
        </div>

        <h1 className="text-4xl font-black leading-normal tracking-tight text-white sm:text-4xl lg:text-5xl">
          A place to learn,
          <span className="block text-indigo-400">discover, and find fresh ideas</span>
        </h1>

        <p className="max-w-xl text-sm leading-8 text-[#a1a7b8] sm:text-base">
          Follow the latest articles, tutorials, and insights on auctions
          and technology — all in one place.
        </p>

        <Link
          href={'#articles'}
          className="inline-flex items-center gap-2 pt-2 text-sm font-semibold text-white transition-colors hover:text-indigo-300"
        >
          <span>Browse articles</span>
          <ArrowDownLeft size={17}/>
        </Link>
      </div>
    </header>
  );
}
