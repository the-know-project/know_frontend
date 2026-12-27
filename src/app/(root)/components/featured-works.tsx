import FeaturedWorksCarousel from "./featured-works-carousel";

const FeaturedWorks = () => {
  return (
    <section className="w-full overflow-hidden bg-black text-white">
      <div className="page-container section-spacing-compact flex w-full flex-col">
        <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-body mb-3 text-xs font-semibold tracking-[0.2em] text-white/55 uppercase">
              The Know collection
            </p>
            <h2 className="font-heading text-4xl font-semibold tracking-[-0.05em] text-white sm:text-6xl">
              Featured works<span className="text-white/40">.</span>
            </h2>
          </div>
          <p className="font-body max-w-md text-sm leading-6 font-light text-white/65 sm:text-base sm:leading-7">
            A closer look at distinctive pieces by the artists shaping what
            comes next.
          </p>
        </div>

        <div className="flex w-full items-center justify-center">
          <FeaturedWorksCarousel />
        </div>
      </div>
    </section>
  );
};

export default FeaturedWorks;
