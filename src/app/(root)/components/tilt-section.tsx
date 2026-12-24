"use client";

import useIsVisible from "@/src/shared/hooks/use-is-visible";
import { TitleText } from "@/src/shared/layout/header";
import Image, { StaticImageData } from "next/image";

type TiltSectionProps = {
  role: string;
  title: string;
  subtitle: string;
  imgSrc: string | StaticImageData;
  glow_color: string;
  reverse?: boolean;
};

export default function TiltSection({
  role,
  title,
  subtitle,
  imgSrc,
  glow_color,
  reverse = false,
}: TiltSectionProps) {
  const { ref, isVisible } = useIsVisible();
  return (
    <section
      className={`page-container section-spacing-compact z-50 flex flex-col items-center justify-between gap-10 bg-transparent text-text-primary md:flex-row ${
        reverse ? "md:flex-row-reverse" : ""
      }`}
    >
      <div className="flex flex-col items-start">
        <TitleText textStyles={`w-full max-w-prose`}>
          <p className="font-display text-body-lg text-text-muted uppercase">
            {role}
          </p>
          <h2 className="font-heading text-heading-2 mb-4 font-medium capitalize text-text-primary">
            {title}
          </h2>
          <p className="about_content_text">{subtitle}</p>
        </TitleText>
      </div>

      <div className="flex w-full flex-1 justify-center">
        <div
          className={`${glow_color} relative rotate-[-6deg] transform-gpu rounded-xl ${isVisible ? "motion-preset-expand motion-duration-1000" : "opacity-0"}`}
          style={{
            padding: "20px", // Add padding to prevent clipping
            width: "400px",
          }}
        >
          <div className="overflow-hidden rounded-xl">
            <Image
              ref={ref}
              src={imgSrc}
              alt="Gallery Image"
              width={400}
              height={300}
              quality={100}
              priority={true}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
