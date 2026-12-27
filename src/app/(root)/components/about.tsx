"use client";

import { old_sage, security, smoke_rose } from "@/src/assets";
import GridBackground from "@/src/shared/components/grid-background";
import Intro from "./intro";
import Image, { type StaticImageData } from "next/image";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

const stories = [
  {
    role: "For artists",
    title: "Make room for your work to be seen.",
    subtitle:
      "Build a portfolio that feels like you, share your practice, and meet collectors who connect with what you create.",
    image: smoke_rose,
    alt: "Artwork representing the creative work of Know artists",
    accent: "#b29df8",
  },
  {
    role: "For buyers",
    title: "Find the piece that stays with you.",
    subtitle:
      "Explore original work from emerging and established artists, and discover the stories behind every piece.",
    image: old_sage,
    alt: "Artwork available to discover on Know",
    accent: "#edaa75",
  },
  {
    role: "Secure transactions",
    title: "Collect with confidence.",
    subtitle:
      "A considered checkout experience, flexible currency options, and thoughtful safeguards help every transaction feel clear and secure.",
    image: security,
    alt: "Illustration representing secure transactions on Know",
    accent: "#82baf4",
  },
] satisfies {
  role: string;
  title: string;
  subtitle: string;
  image: StaticImageData;
  alt: string;
  accent: string;
}[];

function StoryPanel({
  story,
  index,
  progress,
  isActive,
}: {
  story: (typeof stories)[number];
  index: number;
  progress: MotionValue<number>;
  isActive: boolean;
}) {
  const opacityRanges = [
    [0, 0.01, 0.27, 0.35],
    [0.3, 0.35, 0.6, 0.68],
    [0.63, 0.68, 0.96, 1],
  ];
  const range = opacityRanges[index];
  const opacity = useTransform(
    progress,
    range,
    index === 0
      ? [1, 1, 1, 0]
      : index === stories.length - 1
        ? [0, 1, 1, 1]
        : [0, 1, 1, 0],
  );
  const contentY = useTransform(progress, range, [20, 0, 0, -12]);
  const imageY = useTransform(progress, range, [16, 0, 0, -14]);
  const imageScale = useTransform(progress, range, [0.985, 1, 1, 1.01]);

  return (
    <motion.article
      aria-hidden={!isActive}
      className="px-page-gutter absolute inset-0 grid content-center items-center gap-5 py-16 sm:gap-12 sm:py-20 lg:grid-cols-2 lg:gap-20"
      style={{
        opacity,
        y: contentY,
        pointerEvents: isActive ? "auto" : "none",
      }}
    >
      <motion.div
        className={`border-border-subtle bg-surface-subtle relative mx-auto w-full max-w-[560px] overflow-hidden rounded-[1.75rem] border shadow-2xl ${index % 2 ? "lg:order-2" : ""}`}
        style={{ y: imageY, scale: imageScale }}
      >
        <div className="aspect-[16/10] w-full sm:aspect-[5/4]">
          <Image
            src={story.image}
            alt={story.alt}
            fill
            sizes="(max-width: 1024px) 90vw, 48vw"
            className="object-cover"
            priority={index === 0}
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 mix-blend-screen"
          style={{
            background: `radial-gradient(circle at 80% 15%, ${story.accent}35, transparent 48%)`,
          }}
        />
      </motion.div>

      <div className="mx-auto w-full max-w-xl">
        <p className="font-body text-text-muted flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase">
          <span className="bg-action-surface h-px w-8" />
          {story.role}
        </p>
        <h2 className="font-heading text-text-primary mt-3 text-3xl leading-[1.04] font-semibold tracking-[-0.055em] sm:mt-5 sm:text-6xl lg:text-7xl">
          {story.title}
        </h2>
        <p className="font-body text-text-secondary mt-4 max-w-lg text-sm leading-6 sm:mt-6 sm:text-lg sm:leading-8">
          {story.subtitle}
        </p>
      </div>
    </motion.article>
  );
}

const About = () => {
  const sequenceRef = useRef<HTMLDivElement>(null);
  const [activeStory, setActiveStory] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sequenceRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (shouldReduceMotion) return;
    setActiveStory(value < 0.34 ? 0 : value < 0.67 ? 1 : 2);
  });

  return (
    <section id="about" className="w-full scroll-mt-16">
      <GridBackground>
        <>
          <Intro />

          {shouldReduceMotion ? (
            <div className="page-container space-y-16 py-12">
              {stories.map((story, index) => (
                <article
                  key={story.role}
                  className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16"
                >
                  <div
                    className={`border-border-subtle bg-surface-subtle relative mx-auto aspect-[4/3] w-full max-w-[560px] overflow-hidden rounded-[1.75rem] border ${index % 2 ? "lg:order-2" : ""}`}
                  >
                    <Image
                      src={story.image}
                      alt={story.alt}
                      fill
                      sizes="(max-width: 1024px) 90vw, 48vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="mx-auto w-full max-w-xl">
                    <p className="font-body text-text-muted flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase">
                      <span className="bg-action-surface h-px w-8" />
                      {story.role}
                    </p>
                    <h2 className="font-heading text-text-primary mt-5 text-4xl leading-[1.05] font-semibold tracking-[-0.055em] sm:text-6xl">
                      {story.title}
                    </h2>
                    <p className="font-body text-text-secondary mt-6 max-w-lg text-base leading-7 sm:text-lg sm:leading-8">
                      {story.subtitle}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div ref={sequenceRef} className="relative h-[310vh]">
              <div className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden">
                <div className="page-container sm:px-page-gutter relative h-full px-5">
                  <div className="px-page-gutter absolute inset-x-0 top-6 z-10 flex items-center justify-between sm:top-8">
                    <p className="font-body text-text-muted text-[10px] font-semibold tracking-[0.2em] uppercase sm:text-xs">
                      A more human art world
                    </p>
                    <p className="font-body text-text-muted text-xs tracking-widest tabular-nums">
                      0{activeStory + 1}{" "}
                      <span className="mx-1 opacity-40">/</span> 03
                    </p>
                  </div>

                  {stories.map((story, index) => (
                    <StoryPanel
                      key={story.role}
                      story={story}
                      index={index}
                      progress={scrollYProgress}
                      isActive={activeStory === index}
                    />
                  ))}

                  <div
                    className="px-page-gutter absolute inset-x-0 bottom-6 z-10 flex gap-2 sm:bottom-8"
                    role="progressbar"
                    aria-label="About section story progress"
                    aria-valuemin={1}
                    aria-valuemax={3}
                    aria-valuenow={activeStory + 1}
                  >
                    {stories.map((story, index) => (
                      <span
                        key={story.role}
                        className={`h-0.5 flex-1 rounded-full transition-colors duration-500 ${index <= activeStory ? "bg-action-surface" : "bg-border-strong/50"}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      </GridBackground>
    </section>
  );
};

export default About;
