import { cn } from "@/lib/utils";
import React from "react";

interface IGridBackground {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "dark" | "light";
}

const GridBackground: React.FC<IGridBackground> = ({
  children,
  className,
  variant = "default",
}) => {
  const getGridStyles = () => {
    switch (variant) {
      case "dark":
        return "grid-background-lines-dark";
      case "light":
        return "grid-background-lines-light";
      default:
        return "";
    }
  };

  return (
    <div
      className={`relative flex h-fit w-full flex-col ${variant === "default" ? "bg-white dark:bg-black" : ""} ${className}`}
    >
      {/* Grid pattern background */}
      <div
        className={cn(
          "absolute inset-0 z-0",
          "[background-size:20px_20px]",
          "grid-background-lines",
          getGridStyles(),
        )}
      />

      {/* Content container */}
      <div className="relative z-20">{children}</div>
    </div>
  );
};

export default GridBackground;
