"use client";

import UploadEditor from "./upload-editor";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useUploadContext } from "../context/upload-context";
import { ArrowLeft, Settings2Icon } from "lucide-react";

const UploadEditorCanvas = () => {
  const { isEditorOpen, setIsEditorOpen } = useUploadContext();
  const shouldReduceMotion = useReducedMotion();
  const variants = {
    hidden: shouldReduceMotion
      ? { opacity: 0 }
      : { opacity: 0, x: 28, scale: 0.99 },
    visible: shouldReduceMotion
      ? { opacity: 1 }
      : { opacity: 1, x: 0, scale: 1 },
  };
  const transition = shouldReduceMotion
    ? { duration: 0.12, ease: "easeOut" as const }
    : {
        type: "spring" as const,
        stiffness: 280,
        damping: 30,
        mass: 0.8,
      };

  return (
    <section className="relative flex w-full flex-col">
      <div className="flex flex-col">
        <AnimatePresence initial={false}>
          {isEditorOpen && (
            <motion.div
              variants={variants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              transition={transition}
              className="flex h-[100dvh] min-h-screen flex-col overflow-y-auto rounded-l-panel bg-surface-subtle px-page-gutter pb-4 md:min-h-0"
            >
              <header className="sticky top-0 z-40 -mx-page-gutter mb-5 flex items-center justify-between border-b border-border-subtle bg-surface-subtle/95 px-page-gutter py-3 backdrop-blur">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-action-surface px-2 py-1 text-white shadow-sm">
                    <Settings2Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h1 className="font-heading text-body-lg font-bold text-text-primary">
                      Upload editor
                    </h1>
                    <p className="font-body text-caption text-text-muted">
                      Details that help your work get discovered
                    </p>
                  </div>
                </div>
                <motion.button
                  className="font-display inline-flex min-h-10 items-center gap-2 rounded-control border border-border-subtle bg-surface-raised px-3 text-body-sm font-medium text-text-secondary shadow-sm transition-colors hover:bg-surface-subtle"
                  type="button"
                  aria-label="Close upload editor"
                  onClick={() => setIsEditorOpen(false)}
                >
                  <ArrowLeft className="h-4 w-4 md:hidden" />
                  <span className="hidden md:inline">Close</span>
                  <Settings2Icon className="hidden h-4 w-4 md:block" />
                </motion.button>
              </header>
              <div className="flex-1">
                <UploadEditor />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default UploadEditorCanvas;
