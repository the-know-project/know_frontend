"use client";

import { about } from "@/src/assets";
import useIsVisible from "@/src/shared/hooks/use-is-visible";
import { TitleText } from "@/src/shared/layout/header";
import { NavbarButton } from "@/src/shared/ui/resizable-navbar";
import Image from "next/image";

const Intro = () => {
  const { ref, isVisible } = useIsVisible();
  return (
    <div className="page-container section-spacing-compact z-50 flex w-full flex-col">
      <div className="flex w-full flex-col gap-5 lg:flex-row-reverse lg:items-center lg:justify-between">
        <TitleText textStyles={`w-full max-w-prose`}>
          <h2 className="font-heading text-heading-2 font-black text-text-secondary capitalize">
            the <span className="text-text-primary">all-in-one</span> platform to{" "}
            <span className="text-text-primary"> create, earn </span> and{" "}
            <span className="text-text-primary">grow</span>
          </h2>
          <p className="about_content_text mt-4">
            We are the ultimate partner app for creators worldwide. Our mission
            is to empower artists by giving them everything they need in one
            place; from making art to selling it- streamlining every step of the
            creative journey.
          </p>
        </TitleText>

        <div
          ref={ref}
          className={`${isVisible ? "motion-preset-expand motion-duration-1000" : "opacity-0"}`}
        >
          <NavbarButton
            colors={["#FF5733", "#33FF57", "#3357FF", "#F1C40F"]}
            className="relative z-10 flex"
          >
            <Image
              src={about}
              alt="about_image"
              width={500}
              height={500}
              quality={100}
              className="z-20 h-full w-full rounded-xl object-cover opacity-90 lg:w-[700px]"
            />
          </NavbarButton>
        </div>
      </div>
    </div>
  );
};

export default Intro;
