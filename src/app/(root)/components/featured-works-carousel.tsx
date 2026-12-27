"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Maximize2,
  Palette,
  ShoppingBag,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/src/shared/ui/carousel";
import { featuredSectionsItems } from "@/src/constants/constants";

const SLIDE_DURATION = 7;

const FeaturedWorksCarousel = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [activeIndex, setActiveIndex] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(SLIDE_DURATION);

  const handleApi = useCallback((carouselApi: CarouselApi) => {
    setApi(carouselApi);
  }, []);

  useEffect(() => {
    if (!api) return;

    const updateIndex = () => setActiveIndex(api.selectedScrollSnap());
    updateIndex();
    api.on("select", updateIndex);
    return () => {
      api.off("select", updateIndex);
    };
  }, [api]);

  useEffect(() => {
    setSecondsRemaining(SLIDE_DURATION);
    const nextSlide = window.setTimeout(
      () => api?.scrollNext(),
      SLIDE_DURATION * 1000,
    );
    const countdown = window.setInterval(() => {
      setSecondsRemaining((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => {
      window.clearTimeout(nextSlide);
      window.clearInterval(countdown);
    };
  }, [activeIndex, api]);

  return (
    <Carousel
      setApi={handleApi}
      opts={{ loop: true, align: "center" }}
      className="w-full"
      aria-label="Featured artworks"
    >
      <CarouselContent className="-ml-0">
        {featuredSectionsItems.map((item, index) => (
          <CarouselItem key={item.id} className="basis-full pl-0">
            <article className="grid items-center gap-8 rounded-[2rem] border border-white/10 bg-white/[0.035] p-5 sm:p-8 lg:grid-cols-[minmax(280px,0.85fr)_1fr] lg:gap-14 lg:p-12">
              <div className="mx-auto w-full max-w-[390px]">
                <div className="artwork-oak-frame w-full shadow-2xl shadow-black/50">
                  <div className="artwork-oak-mat relative aspect-[3/4] w-full overflow-hidden">
                    <Image
                      src={item.image}
                      alt={`${item.title}, artwork by ${item.artist}`}
                      fill
                      priority={index === 0}
                      sizes="(max-width: 768px) 90vw, 390px"
                      className="object-contain"
                    />
                  </div>
                </div>

                <div
                  className="mt-5"
                  aria-label="Carousel position and time to next artwork"
                >
                  <div className="flex gap-2">
                    {featuredSectionsItems.map((slide, slideIndex) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => api?.scrollTo(slideIndex)}
                        aria-label={`Show ${slide.title}`}
                        aria-current={
                          activeIndex === slideIndex ? "true" : undefined
                        }
                        className="group relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/20 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                      >
                        {activeIndex === slideIndex && (
                          <motion.span
                            key={activeIndex}
                            aria-hidden="true"
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{
                              duration: SLIDE_DURATION,
                              ease: "linear",
                            }}
                            className="absolute inset-y-0 left-0 rounded-full bg-white"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="font-body mt-2 flex items-center justify-between text-[11px] tracking-[0.12em] text-white/55 uppercase">
                    <span>
                      {String(activeIndex + 1).padStart(2, "0")} of{" "}
                      {String(featuredSectionsItems.length).padStart(2, "0")}
                    </span>
                    <span>Next artwork in {secondsRemaining}s</span>
                  </div>
                </div>
              </div>

              <div className="flex min-h-64 flex-col justify-center py-2 lg:py-8">
                <p className="font-body text-xs font-semibold tracking-[0.2em] text-white/45 uppercase">
                  Featured work
                </p>
                <h3 className="font-heading mt-4 text-5xl font-semibold tracking-[-0.06em] text-white sm:text-7xl">
                  {item.title}
                </h3>
                <p className="font-body mt-3 text-lg text-white/70 sm:text-xl">
                  by {item.artist}
                </p>

                <div className="mt-8 grid gap-5 border-t border-white/10 pt-6 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Palette
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-white/50"
                    />
                    <div>
                      <p className="font-body text-[10px] tracking-[0.16em] text-white/40 uppercase">
                        Medium
                      </p>
                      <p className="font-body mt-1 text-sm leading-6 text-white/75">
                        {item.medium}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Maximize2
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-white/50"
                    />
                    <div>
                      <p className="font-body text-[10px] tracking-[0.16em] text-white/40 uppercase">
                        Dimensions
                      </p>
                      <p className="font-body mt-1 text-sm text-white/75">
                        {item.size}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-5">
                  <p className="font-heading text-3xl font-medium tracking-tight text-white">
                    {item.price}
                  </p>
                  <Link
                    href="/login"
                    aria-label={`Sign in to shop ${item.title}`}
                    className="font-display inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-neutral-950 transition hover:bg-white/85 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none"
                  >
                    <ShoppingBag aria-hidden="true" className="h-4 w-4" />
                    Shop artwork
                  </Link>
                </div>
              </div>
            </article>
          </CarouselItem>
        ))}
      </CarouselContent>

      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => api?.scrollPrev()}
          aria-label="Previous featured artwork"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-white/50 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => api?.scrollNext()}
          aria-label="Next featured artwork"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-white/50 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        >
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </Carousel>
  );
};

export default FeaturedWorksCarousel;
