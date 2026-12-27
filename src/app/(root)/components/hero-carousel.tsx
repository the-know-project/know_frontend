"use client";

import { HeroCarouselItems } from "@/src/constants/constants";
import { useSwipeable } from "react-swipeable";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const SLIDE_DURATION = 6500;

const HeroCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const handleNext = useCallback(() => {
    setCurrentIndex((index) => (index + 1) % HeroCarouselItems.length);
  }, []);

  const handlePrevious = useCallback(() => {
    setCurrentIndex(
      (index) =>
        (index - 1 + HeroCarouselItems.length) % HeroCarouselItems.length,
    );
  }, []);

  const carouselHandler = useSwipeable({
    onSwipedLeft: handleNext,
    onSwipedRight: handlePrevious,
    swipeDuration: 500,
    preventScrollOnSwipe: false,
    trackMouse: true,
  });

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = window.setTimeout(handleNext, SLIDE_DURATION);
    return () => window.clearTimeout(timer);
  }, [currentIndex, handleNext, shouldReduceMotion]);

  const activeItem = HeroCarouselItems[currentIndex];

  return (
    <div className="w-full" {...carouselHandler}>
      <div className="artwork-oak-frame relative mx-auto w-full max-w-[460px] shadow-2xl shadow-black/40">
        <div className="artwork-oak-mat relative aspect-[3/4] w-full overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeItem.name}
              initial={{ opacity: 0, scale: 1.025 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.55,
                ease: "easeOut",
              }}
              className="absolute inset-0"
            >
              <Image
                src={activeItem.image}
                alt={`Featured artwork ${currentIndex + 1}`}
                fill
                priority={currentIndex === 0}
                sizes="(max-width: 1024px) 88vw, 460px"
                className="object-contain"
              />
            </motion.div>
          </AnimatePresence>

          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4 sm:p-5">
            <span className="font-body rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-white/90 uppercase backdrop-blur-md">
              Know selection
            </span>
            <span className="font-body text-[10px] tracking-[0.15em] text-white/75 tabular-nums">
              {String(currentIndex + 1).padStart(2, "0")} /{" "}
              {String(HeroCarouselItems.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-5 flex w-full max-w-[460px] items-center gap-4">
        <div className="flex flex-1 gap-2" aria-label="Choose featured artwork">
          {HeroCarouselItems.map((item, index) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`Show featured artwork ${index + 1}`}
              aria-current={currentIndex === index ? "true" : undefined}
              className="group relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/20 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              {currentIndex === index && !shouldReduceMotion && (
                <motion.span
                  key={currentIndex}
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{
                    duration: SLIDE_DURATION / 1000,
                    ease: "linear",
                  }}
                  className="absolute inset-y-0 left-0 rounded-full bg-white"
                />
              )}
              {currentIndex === index && shouldReduceMotion && (
                <span className="absolute inset-0 rounded-full bg-white" />
              )}
            </button>
          ))}
        </div>
        <span className="font-body min-w-16 text-right text-[10px] tracking-[0.12em] text-white/45 uppercase">
          Original art
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        Showing featured artwork {currentIndex + 1} of{" "}
        {HeroCarouselItems.length}
      </p>
    </div>
  );
};

export default HeroCarousel;
