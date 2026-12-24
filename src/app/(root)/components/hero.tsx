import { IconArrowRight } from "@tabler/icons-react";
import Link from "next/link";
import HeroCarousel from "./hero-carousel";
import GradientText from "@/src/shared/components/gradient-text";
import { NavbarButton } from "@/src/shared/ui/resizable-navbar";
import GlowWave from "@/src/shared/components/glow-wave";

export default function Hero() {
  return (
    <section className="flex min-h-screen w-full flex-col overflow-x-hidden bg-black">
      <div className="relative flex w-full flex-col items-center justify-center lg:flex-row lg:justify-between">
        <div className="absolute z-20 flex w-full flex-col gap-10 pl-4 lg:relative lg:w-2/4 lg:gap-8 lg:pl-0">
          {/* Hero Text Wrapper */}
          <div className="flex w-full flex-col items-start px-page-gutter">
            <GradientText className="flex w-full p-0 lg:max-w-prose">
              <h1 className="font-display text-display font-black">
                {`Discover, Showcase & Own Art`}
              </h1>
            </GradientText>
            <div className="flex w-full flex-col gap-[80px] lg:gap-[50px]">
              <GlowWave
                text="Bridging Artists & Buyers Like Never before"
                className="font-body text-body-sm font-medium text-white sm:text-body-lg md:text-heading-3 lg:text-heading-4"
                as="p"
              />
              <NavbarButton
                colors={["#FF5733", "#33FF57", "#3357FF", "#F1C40F"]}
                className="w-fit"
              >
                <Link
                  href={`/role`}
                  className="app-button-dark text-body-lg"
                >
                  Join The Movement
                  <IconArrowRight
                    width={20}
                    height={20}
                    className="button_icon"
                  />
                </Link>
              </NavbarButton>
            </div>
          </div>
        </div>

        <div className="flex w-full items-end justify-end self-end lg:w-fit">
          <HeroCarousel />
        </div>
      </div>
    </section>
  );
}
