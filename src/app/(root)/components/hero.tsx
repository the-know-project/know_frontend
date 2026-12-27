import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import HeroCarousel from "./hero-carousel";

export default function Hero() {
  return (
    <section className="relative isolate w-full overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-48 right-[-10rem] h-[38rem] w-[38rem] rounded-full bg-[#ad8057]/10 blur-[120px]" />
        <div className="bg-action-surface/10 absolute bottom-0 left-[-16rem] h-[30rem] w-[30rem] rounded-full blur-[120px]" />
      </div>

      <div className="page-container grid min-h-[calc(100svh_-_5rem)] items-center gap-10 py-12 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:py-20">
        <div className="relative z-10 max-w-2xl">
          <p className="font-body mb-6 flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-white/55 uppercase sm:text-xs">
            <span className="h-px w-8 bg-white/50" />A home for art and the
            people behind it
          </p>
          <h1 className="font-heading text-6xl leading-[0.92] font-semibold tracking-[-0.07em] text-white sm:text-7xl lg:text-[6.4rem]">
            Art finds
            <br />
            <span className="text-white/55">its people.</span>
          </h1>
          <p className="font-body mt-7 max-w-lg text-base leading-7 text-white/65 sm:text-lg sm:leading-8">
            Discover original work, share your creative practice, and connect
            with a global community of artists and collectors.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href="/role"
              className="font-display inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-neutral-950 transition hover:bg-white/85 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none"
            >
              Find your place
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <a
              href="#about"
              className="font-display inline-flex min-h-11 items-center gap-2 text-sm font-medium text-white/65 transition hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              Get to know Know
              <ArrowDown aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>

          <p className="font-body mt-12 text-[10px] font-medium tracking-[0.18em] text-white/35 uppercase">
            Create <span className="mx-2">·</span> Discover{" "}
            <span className="mx-2">·</span> Collect
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[600px] lg:mr-0">
          <HeroCarousel />
        </div>
      </div>
    </section>
  );
}
