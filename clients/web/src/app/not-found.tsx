import Link from "next/link";
import Image from "next/image";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[calc(100vh-5rem)] items-center justify-center overflow-hidden bg-[#111520] px-6 py-16">
      {/* Background decoration */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-105 w-105 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/[0.07] blur-[120px]"/>

      <section className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center gap-10 text-center md:flex-row md:gap-16 md:text-left">
        {/* Mascot */}
        <div className="relative w-full max-w-[320px] shrink-0 sm:max-w-95">
          <div className="absolute inset-8 rounded-full bg-violet-500/10 blur-3xl"/>

          <Image
            src="/mascot/not-found.png"
            alt="Live Bid mascot looking for a missing page"
            width={1300}
            height={1300}
            priority
            className="relative z-10 h-auto w-full object-contain drop-shadow-[0_20px_50px_rgba(124,58,237,0.12)]"
          />
        </div>

        {/* Content */}
        <div className="flex max-w-xl flex-col items-center md:items-start">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/15 bg-indigo-400/[0.07] px-4 py-2 text-xs font-semibold tracking-wider text-indigo-300">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400"/>
            PAGE NOT FOUND
          </span>

          <h1 className="text-7xl font-extrabold tracking-tight text-white sm:text-8xl">
            404
          </h1>

          <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Looks like you&apos;re lost.
          </h2>

          <p className="mt-4 max-w-md text-sm leading-7 text-[#a1a7b8] sm:text-base">
            The page you&apos;re looking for doesn&apos;t exist or may have
            been moved. Our little buddy couldn&apos;t find it either.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-violet-600 px-7 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500 hover:shadow-violet-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111520]"
            >
              Back to Home
              <span className="ml-2" aria-hidden="true">→</span>
            </Link>

            <Link
              href="/blog"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/8 bg-white/3 px-7 text-sm font-medium text-[#c3c8d4] transition hover:border-white/15 hover:bg-white/[0.07] hover:text-white"
            >
              Explore the Blog
            </Link>
          </div>

          <p className="mt-10 text-xs text-[#626b7e]">
            <span className="font-semibold text-[#929bad]">LIVE BID</span>
            {" "}· Find your next opportunity.
          </p>
        </div>
      </section>
    </main>
  );
}
