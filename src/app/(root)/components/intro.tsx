"use client";

import { about } from "@/src/assets";
import Image from "next/image";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";

const Intro = () => {
  const imageRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(imageRef, { once: true, amount: 0.2 });
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="page-container relative flex min-h-[min(88svh,900px)] w-full items-center py-20 sm:py-28">
      <div className="grid w-full items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          animate={isInView || shouldReduceMotion ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10"
        >
          <p className="font-body text-text-muted mb-5 flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase">
            <span className="bg-action-surface h-px w-8" />
            Meet Know
          </p>
          <h2 className="font-heading text-text-primary max-w-3xl text-5xl leading-[0.98] font-semibold tracking-[-0.065em] sm:text-7xl lg:text-[5.5rem]">
            Create, earn
            <br />
            <span className="text-text-muted">and grow.</span>
          </h2>
          <p className="font-body text-text-secondary mt-7 max-w-xl text-base leading-7 sm:text-lg sm:leading-8">
            Know is the all-in-one home for the creative journey. Build your
            portfolio, share your work, and connect with a global community of
            artists and collectors.
          </p>
        </motion.div>

        <motion.div
          ref={imageRef}
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
          animate={
            isInView || shouldReduceMotion ? { opacity: 1, scale: 1 } : {}
          }
          transition={{
            duration: 0.65,
            delay: shouldReduceMotion ? 0 : 0.08,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative w-full"
        >
          <div className="bg-action-surface/10 absolute -inset-5 rounded-[2.5rem] blur-3xl" />
          <div className="border-border-subtle bg-surface-subtle relative aspect-[5/4] overflow-hidden rounded-[2rem] border shadow-2xl sm:aspect-[6/5] lg:aspect-[5/4]">
            <Image
              src={about}
              alt="A colorful painting of sailboats on the sea"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
          </div>
          <p className="font-body text-text-muted mt-4 text-right text-[10px] font-medium tracking-[0.16em] uppercase">
            A world of art, in one place
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Intro;
