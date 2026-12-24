"use client";

import { cn } from "@/lib/utils";
import { ExploreFilters } from "@/src/constants/constants";
import { IconFilter2Edit } from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, useCallback } from "react";
import ArtSelectionSkeleton from "../../personalize/components/art-selection-skeleton";
import { DummyArtPreferences } from "../../personalize/data/personalize.data";
import { useGetCategories } from "../../personalize/hooks";

interface ExploreCategoriesProps {
  debounceMs?: number;
  onPreferencesChange?: (preferences: string[]) => void;
  onFollowingChange?: (isFollowing: boolean) => void;
  onFiltersChange?: (filters: {
    priceMin?: number;
    priceMax?: number;
    sortBy?: "latest" | "oldest";
    available?: boolean;
  }) => void;
  selectedPreferences?: string[];
  selectedFilters?: {
    priceMin?: number;
    priceMax?: number;
    sortBy?: "latest" | "oldest";
    available?: boolean;
  };
}

const useDebounce = (value: string[], delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const useFilterDebounce = (value: string[], delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const ExploreCategories = ({
  debounceMs = 800,
  onPreferencesChange,
  onFollowingChange,
  onFiltersChange,
  selectedPreferences: propSelectedPreferences = [],
  selectedFilters: propSelectedFilters = {},
}: ExploreCategoriesProps = {}) => {
  const { data, isLoading } = useGetCategories();

  const [activeButton, setActiveButton] = useState<"for-you" | "following">(
    "for-you",
  );
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>(
    propSelectedPreferences,
  );
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFilterProcessing, setIsFilterProcessing] = useState(false);
  const [isFilterToggled, setIsFilterToggled] = useState(false);
  const debouncedPreferences = useDebounce(selectedPreferences, debounceMs);
  const debouncedFilters = useFilterDebounce(selectedFilters, debounceMs);

  const handlePreferencesChange = useCallback(
    (preferences: string[]) => {
      if (preferences.length > 0) {
        onPreferencesChange?.(preferences);
      } else {
        onPreferencesChange?.([]);
      }
      setIsProcessing(false);
    },
    [onPreferencesChange],
  );

  const handleFiltersChange = useCallback(
    (filters: string[]) => {
      const filterObject: {
        priceMin?: number;
        priceMax?: number;
        sortBy?: "latest" | "oldest";
        available?: boolean;
      } = {};

      if (filters.length > 0) {
        filters.forEach((filterName) => {
          if (filterName === "For Sale") {
            filterObject.available = true;
          } else if (filterName === "Not For Sale") {
            filterObject.available = false;
          } else if (filterName === "Latest") {
            filterObject.sortBy = "latest";
          } else if (filterName === "Oldest") {
            filterObject.sortBy = "oldest";
          } else if (filterName === "$50 - $500") {
            filterObject.priceMin = 50;
            filterObject.priceMax = 500;
          } else if (filterName === "$501 - $1500") {
            filterObject.priceMin = 501;
            filterObject.priceMax = 1500;
          } else if (filterName === "$1500 - above") {
            filterObject.priceMin = 1500;
          }
        });
      }

      onFiltersChange?.(filterObject);
      setIsFilterProcessing(false);
    },
    [onFiltersChange],
  );

  useEffect(() => {
    if (selectedPreferences.length > 0) {
      setIsProcessing(true);
    }
  }, [selectedPreferences]);

  useEffect(() => {
    if (selectedFilters.length > 0) {
      setIsFilterProcessing(true);
    }
  }, [selectedFilters]);

  useEffect(() => {
    if (debouncedPreferences.length > 0) {
      handlePreferencesChange(debouncedPreferences);
    } else if (debouncedPreferences.length === 0) {
      handlePreferencesChange([]);
      setIsProcessing(false);
    }
  }, [debouncedPreferences, handlePreferencesChange]);

  useEffect(() => {
    if (debouncedFilters.length > 0) {
      handleFiltersChange(debouncedFilters);
    } else if (debouncedFilters.length === 0) {
      handleFiltersChange([]);
    }
  }, [debouncedFilters, handleFiltersChange]);

  const handleSelection = (pref: string) => {
    setSelectedPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref],
    );
  };

  const handleFilterSelection = (filterId: string) => {
    setSelectedFilters((prev) =>
      prev.includes(filterId)
        ? prev.filter((f) => f !== filterId)
        : [...prev, filterId],
    );
  };

  const handleToggleFilter = () => {
    setIsFilterToggled((prev) => !prev);
  };

  const isItemSelected = (pref: string) => {
    return selectedPreferences.includes(pref);
  };

  const isFilterSelected = (filterId: string) => {
    return selectedFilters.includes(filterId);
  };

  const variants = {
    hidden: { opacity: 0, y: -20, height: 0 },
    visible: { opacity: 1, y: 0, height: "auto" },
  };

  if (isLoading) {
    return <ArtSelectionSkeleton />;
  }

  const artPreferences = data ? data.data : DummyArtPreferences;

  return (
    <section className="relative flex w-full flex-col gap-2 sm:px-6">
      {/* Catgeories */}
      <div className="scrollbar-hide mb-2 flex w-full overflow-x-auto md:hidden">
        <div className="flex min-w-fit items-center gap-2">
          {artPreferences?.map((pref, index) => (
            <button
              key={index}
              className={`motion-duration-500 motion-preset-expand font-display group rounded-control !border-border-strong text-body-sm text-text-secondary sm:text-body inline-flex w-fit flex-shrink-0 border px-2 py-1 font-normal tracking-wider text-nowrap capitalize transition-all duration-300 hover:scale-110 active:scale-95 ${isItemSelected(pref) && "bg-action-surface text-white transition-all duration-100"} `}
              style={{
                animationDelay: `${index * 100}ms`,
              }}
              onClick={() => handleSelection(pref)}
            >
              <p
                className={cn(
                  "transition-all duration-200 group-hover:scale-105 group-active:scale-95",
                )}
              >
                {pref}
              </p>
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between">
        {/* Following */}
        <div className="font-bebas motion-preset-expand motion-duration-700 motion-delay-700 relative flex items-center gap-2 tracking-wider">
          <div className="rounded-control bg-surface-subtle relative flex items-center p-1">
            {/* Sliding background */}
            <div
              className={`rounded-control bg-action-surface absolute top-1 bottom-1 px-2 transition-all duration-300 ease-in-out ${
                activeButton === "for-you"
                  ? "left-1 w-[calc(50%-6px)]"
                  : "right-1 w-[calc(50%-2px)]"
              }`}
            />

            {/* Buttons */}
            <button
              onClick={() => {
                setActiveButton("for-you");
                onFollowingChange?.(false);
              }}
              className={`rounded-control text-body-sm sm:text-body relative z-10 px-2 py-1 font-medium text-nowrap transition-colors duration-300 sm:px-4 sm:py-2 ${
                activeButton === "for-you"
                  ? "text-white"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              For you
            </button>

            <button
              onClick={() => {
                setActiveButton("following");
                onFollowingChange?.(true);
              }}
              className={`rounded-control text-body-sm sm:text-body relative z-10 px-2 py-1 font-medium text-nowrap transition-colors duration-300 sm:px-4 sm:py-2 ${
                activeButton === "following"
                  ? "text-white"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Following
            </button>
          </div>
        </div>

        {/* Catgeories */}
        <div className="scrollbar-hide hidden w-full overflow-x-auto sm:max-w-[400px] md:flex lg:max-w-[900px]">
          <div className="flex min-w-fit items-center gap-2 px-4">
            {artPreferences?.map((pref, index) => (
              <button
                key={index}
                className={`motion-duration-500 motion-preset-expand font-display group rounded-control !border-border-strong text-body-sm text-text-secondary sm:text-body inline-flex w-fit flex-shrink-0 border px-2 py-1 font-normal tracking-wider text-nowrap transition-all duration-300 hover:scale-110 active:scale-95 ${isItemSelected(pref) && "bg-action-surface text-white transition-all duration-100"}`}
                style={{
                  animationDelay: `${index * 100}ms`,
                }}
                onClick={() => handleSelection(pref)}
              >
                <p
                  className={cn(
                    "transition-all duration-200 group-hover:scale-105 group-active:scale-95",
                  )}
                >
                  {pref}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Filter */}
        <button
          onClick={handleToggleFilter}
          className={`motion-preset-expand motion-duration-700 motion-delay-700 rounded-control border-border-subtle flex w-fit gap-1 border px-2 py-1 transition-all hover:scale-105 active:scale-95 sm:px-4 sm:py-2 ${
            isFilterToggled
              ? "bg-action-surface text-white"
              : "bg-surface-subtle text-text-primary"
          }`}
        >
          <IconFilter2Edit
            width={20}
            height={20}
            className={isFilterToggled ? "text-white" : "text-text-secondary"}
          />
          <p
            className={`font-display text-body-sm sm:text-body font-medium tracking-wider ${
              isFilterToggled ? "text-white" : "text-text-secondary"
            }`}
          >
            Filter
          </p>
        </button>
      </div>

      {/* Filter Params */}
      <div className="overflow-hidden">
        <AnimatePresence>
          {isFilterToggled && (
            <motion.div
              variants={variants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              transition={{
                delay: 0.05,
                ease: "easeInOut",
                duration: 0.3,
              }}
              className="scrollbar-hide flex w-full flex-row items-start justify-between gap-6 overflow-x-auto"
            >
              {ExploreFilters.map((ctx) => (
                <div
                  key={ctx.id}
                  className="flex flex-shrink-0 flex-col items-start"
                >
                  <h3 className="font-display text-body-sm text-text-primary mb-2 font-semibold">
                    {ctx.name}
                  </h3>
                  <div className="flex items-center gap-[3px] sm:gap-2">
                    {ctx.filters.items.map((item, index) => (
                      <button
                        key={item.id}
                        onClick={() => handleFilterSelection(item.name)}
                        className={cn(
                          "font-bebas motion-preset-expand motion-duration-700 flex items-center gap-3 rounded-lg p-1 px-2.5 py-2 tracking-wider whitespace-nowrap transition-all duration-300",
                          isFilterSelected(item.name)
                            ? "bg-action-surface text-white transition-all duration-200"
                            : "bg-surface-subtle text-text-primary hover:bg-border-subtle transition-all duration-200",
                        )}
                        style={{
                          animationDelay: `${index * 100}ms`,
                        }}
                      >
                        <p className="hover-scale-105 text-caption sm:text-body-sm transition-all duration-200 active:scale-95">
                          {item.name}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default ExploreCategories;
