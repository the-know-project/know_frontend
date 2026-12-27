import JoinCtaForm from "./joincta.form";

export default function JoinCTA() {
  return (
    <section
      id="community"
      className="px-page-gutter w-full bg-black py-16 text-white sm:py-24"
    >
      <div className="max-w-content mx-auto">
        <div className="relative isolate overflow-hidden rounded-[2rem] border border-white/10 bg-[#111] px-6 py-10 sm:px-10 sm:py-14 lg:px-16 lg:py-16">
          <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute -top-48 right-[-8rem] h-[30rem] w-[30rem] rounded-full bg-[#b98b62]/10 blur-[110px]" />
            <div className="absolute -bottom-56 left-1/3 h-[24rem] w-[24rem] rounded-full bg-white/[0.035] blur-[100px]" />
          </div>

          <div className="relative grid items-end gap-10 lg:grid-cols-[1fr_0.8fr] lg:gap-16">
            <div className="max-w-2xl">
              <p className="font-body mb-5 flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-white/50 uppercase sm:text-xs">
                <span className="h-px w-8 bg-white/45" />A note from Know
              </p>
              <h2 className="font-heading text-4xl leading-[1.02] font-semibold tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl">
                Stay close to
                <br className="hidden sm:block" /> what’s next.
              </h2>
              <p className="font-body mt-5 max-w-xl text-sm leading-6 text-white/60 sm:text-base sm:leading-7">
                New work, artist stories, and thoughtful updates from a growing
                creative community. Delivered occasionally, with care.
              </p>
            </div>

            <div className="w-full max-w-xl lg:justify-self-end">
              <p className="font-body mb-4 text-xs font-medium tracking-[0.14em] text-white/45 uppercase">
                Join the Know community
              </p>
              <JoinCtaForm />
              <p className="font-body mt-3 text-xs text-white/35">
                By joining, you agree to receive occasional updates from Know.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
