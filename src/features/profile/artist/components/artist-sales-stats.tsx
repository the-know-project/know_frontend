"use client";
import { ArrowDown, Coins } from "lucide-react";
import ArtistChart from "./artist-chart";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/shared/ui/popover";
import { FaCaretDown } from "react-icons/fa6";
import { useState } from "react";

const ArtistSalesStats = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<string>("Monthly");
  const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(false);
  return (
    <section className="flex w-full flex-col overflow-x-hidden py-14">
      <div className="mb-6 flex items-center gap-8">
        <div className="rounded-pill bg-brand-soft p-2">
          <Coins className="h-5 w-5 text-brand" />
        </div>
        <div className="flex w-full flex-row items-center justify-between">
          <h2 className="font-heading text-heading-4 text-text-primary capitalize">
            Earnings
          </h2>
        </div>
        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
          <PopoverTrigger>
            <div className="font-body flex items-center gap-1 rounded-control border border-border-subtle bg-surface-raised px-4 py-1 text-body-sm font-light text-text-secondary capitalize sm:text-body">
              <p
                key={selectedPeriod}
                className="motion-preset-expand motion-duration-300"
              >
                {selectedPeriod}
              </p>

              <FaCaretDown
                className={`ml-2 h-4 w-4 text-text-secondary transition-transform duration-200 ${isPopoverOpen ? "rotate-180" : ""}`}
              />
            </div>
          </PopoverTrigger>
          <PopoverContent className="flex w-fit flex-col items-center gap-2 px-4 py-2">
            <p
              className="font-body text-body-sm font-light text-text-secondary capitalize transition-all duration-200 hover:scale-105 active:scale-95"
              onClick={() => {
                setSelectedPeriod("Monthly");
                setIsPopoverOpen(false);
              }}
            >
              Monthly
            </p>
            <p
              className="font-body text-body-sm font-light text-text-secondary capitalize transition-all duration-200 hover:scale-105 active:scale-95"
              onClick={() => {
                setSelectedPeriod("Yearly");
                setIsPopoverOpen(false);
              }}
            >
              Yearly
            </p>
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex w-full flex-col">
        <ArtistChart />
      </div>
    </section>
  );
};

export default ArtistSalesStats;
