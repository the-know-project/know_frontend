import { TitleText } from "@/src/shared/layout/header";
import { FeaturedWorksCarousel } from "./featured-works-carousel";

const FeaturedWorks = () => {
  return (
    <section className="min-h-screen w-full bg-black">
      <div className="page-container section-spacing-compact flex w-full flex-col">
        <TitleText textStyles={`w-full max-w-prose`}>
          <h2 className="font-display text-glow text-heading-1 font-black tracking-wider text-neutral-50 capitalize">
            Featured Works
          </h2>
          <p className="about_content_text mt-4">
            Explore a curated selection of exceptional works from our talented
            creators.
          </p>
        </TitleText>

        <div className="mt-8 flex w-full items-center justify-center">
          <FeaturedWorksCarousel />
        </div>
      </div>
    </section>
  );
};

export default FeaturedWorks;
