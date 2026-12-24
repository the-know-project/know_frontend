"use client";

import { useForm } from "react-hook-form";
import { SizePickerSchema } from "../schema/upload.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/src/shared/ui/form";
import { Input } from "@/src/shared/ui/input";
import { useState, useEffect, useRef } from "react";
import { ISizePickerForm } from "../types/upload.types";
import { useUploadContext } from "../context/upload-context";
import { ChevronDown, X } from "lucide-react";

interface SizePickerFormProps {
  onSaveDraft?: (data: ISizePickerForm) => void;
}

const DIMENSIONS = [
  { key: "width", label: "Width" },
  { key: "height", label: "Height" },
  { key: "depth", label: "Depth" },
  { key: "length", label: "Length" },
  { key: "weight", label: "Weight" },
  { key: "diameter", label: "Diameter" },
];

const UNITS = {
  dimension: ["cm", "in", "mm", "ft", "m"],
  weight: ["kg", "lb", "g", "oz"],
};

const SizePickerForm: React.FC<SizePickerFormProps> = ({ onSaveDraft }) => {
  const { uploadData, updateSizeInfo } = useUploadContext();
  const [savedDimensions, setSavedDimensions] = useState<{
    [key: string]: { value: string; unit: string };
  }>(() => {
    const initial: { [key: string]: { value: string; unit: string } } = {};
    DIMENSIONS.forEach((dim) => {
      const value = uploadData.size?.[dim.key as keyof typeof uploadData.size];
      if (value !== undefined && value !== null) {
        initial[dim.key] = {
          value: String(value),
          unit:
            dim.key === "weight"
              ? uploadData.size.weightUnit || "kg"
              : uploadData.size.dimensionUnit || "cm",
        };
      }
    });
    return initial;
  });
  const [openDropdowns, setOpenDropdowns] = useState<{
    [key: string]: boolean;
  }>({});
  const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  const form = useForm({
    resolver: zodResolver(SizePickerSchema),
    defaultValues: uploadData.size,
  });

  const handleInputChange = (dimensionKey: string, value: string) => {
    if (
      value !== "" &&
      (!Number.isFinite(Number(value)) || Number(value) < 0)
    ) {
      if (Number(value) < 0) value = "0";
      else return;
    }

    if (value === "-") {
      return;
    }

    const numValue = value === "" ? 0 : Number(value);
    const currentUnit =
      savedDimensions[dimensionKey]?.unit ||
      (dimensionKey === "weight" ? "kg" : "cm");

    const newSavedDimensions = {
      ...savedDimensions,
      [dimensionKey]: { value, unit: currentUnit },
    };
    setSavedDimensions(newSavedDimensions);

    // Update form and context
    const updateData: any = { [dimensionKey]: numValue };
    if (dimensionKey === "weight") {
      updateData.weightUnit = currentUnit;
    } else {
      updateData.dimensionUnit = currentUnit;
    }

    form.setValue(dimensionKey as any, numValue);
    if (dimensionKey === "weight") {
      form.setValue("weightUnit", currentUnit);
    } else {
      form.setValue("dimensionUnit", currentUnit);
    }

    updateSizeInfo(updateData);

    if (onSaveDraft) {
      const allData = { ...uploadData.size, ...updateData };
      onSaveDraft(allData);
    }
  };

  const handleUnitChange = (dimensionKey: string, unit: string) => {
    if (savedDimensions[dimensionKey]) {
      const newSavedDimensions = {
        ...savedDimensions,
        [dimensionKey]: { ...savedDimensions[dimensionKey], unit },
      };
      setSavedDimensions(newSavedDimensions);

      // Update form and context
      const updateData: any = {};
      if (dimensionKey === "weight") {
        updateData.weightUnit = unit;
        form.setValue("weightUnit", unit);
      } else {
        updateData.dimensionUnit = unit;
        form.setValue("dimensionUnit", unit);
      }

      updateSizeInfo(updateData);

      if (onSaveDraft) {
        const allData = { ...uploadData.size, ...updateData };
        onSaveDraft(allData);
      }
    }
  };

  const handleRemoveDimension = (dimensionKey: string) => {
    const newSavedDimensions = { ...savedDimensions };
    delete newSavedDimensions[dimensionKey];
    setSavedDimensions(newSavedDimensions);

    // Update form and context
    const updateData: any = { [dimensionKey]: undefined };
    form.setValue(dimensionKey as any, undefined);
    updateSizeInfo(updateData);

    if (onSaveDraft) {
      const allData = { ...uploadData.size, ...updateData };
      onSaveDraft(allData);
    }
  };

  const toggleDropdown = (dimensionKey: string) => {
    setOpenDropdowns((prev) => ({
      ...prev,
      [dimensionKey]: !prev[dimensionKey],
    }));
  };

  const getUnitOptions = (dimensionKey: string) => {
    return dimensionKey === "weight" ? UNITS.weight : UNITS.dimension;
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      Object.keys(dropdownRefs.current).forEach((key) => {
        if (
          dropdownRefs.current[key] &&
          !dropdownRefs.current[key]!.contains(event.target as Node)
        ) {
          setOpenDropdowns((prev) => ({ ...prev, [key]: false }));
        }
      });
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <section className="editor_container">
      <Form {...form}>
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-4 lg:grid-cols-3">
          {DIMENSIONS.map((dimension) => {
            const isActive = savedDimensions[dimension.key];
            const currentValue = isActive
              ? savedDimensions[dimension.key].value
              : "";
            const currentUnit = isActive
              ? savedDimensions[dimension.key].unit
              : dimension.key === "weight"
                ? "kg"
                : "cm";

            return (
              <div key={dimension.key} className="space-y-2">
                <label className="font-display text-body-sm font-light tracking-wide text-text-muted">
                  {dimension.label}
                </label>

                <div className="flex items-center gap-2">
                  {/* Input with integrated unit dropdown */}
                  <div className="relative flex-1 rounded-control border border-border-subtle bg-surface-raised">
                    <Input
                      type="number"
                      min={0}
                      placeholder="0"
                      className="font-body [appearance:textfield] border-0 bg-transparent pr-16 text-body-sm font-normal text-text-primary focus:ring-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      value={currentValue}
                      onChange={(e) =>
                        handleInputChange(dimension.key, e.target.value)
                      }
                      onBlur={() => {
                        if (savedDimensions[dimension.key]?.value === "") {
                          handleInputChange(dimension.key, "0");
                        }
                      }}
                    />

                    {/* Unit Dropdown inside input */}
                    <div
                      ref={(el) => {
                        dropdownRefs.current[dimension.key] = el;
                      }}
                      className="absolute top-0 right-0 h-full rounded-tr-control rounded-br-control bg-action-surface"
                    >
                      <button
                        type="button"
                        className="font-display flex h-full w-fit items-center gap-1 px-3 text-body-sm text-white"
                        onClick={() => toggleDropdown(dimension.key)}
                      >
                        {currentUnit}
                        <ChevronDown
                          size={16}
                          className={`transition-transform duration-200 ${
                            openDropdowns[dimension.key] ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {openDropdowns[dimension.key] && (
                        <div className="motion-preset-expand motion-duration-150 absolute top-full right-0 z-10 mt-1 w-20 overflow-hidden rounded-control border border-border-subtle bg-surface-raised shadow-floating">
                          {getUnitOptions(dimension.key).map((unit) => (
                            <button
                              key={unit}
                              type="button"
                              className="font-display w-full px-3 py-2 text-left text-body-sm text-text-primary uppercase hover:bg-surface-subtle focus:bg-surface-subtle focus:outline-none"
                              onClick={() => {
                                handleUnitChange(dimension.key, unit);
                                setOpenDropdowns((prev) => ({
                                  ...prev,
                                  [dimension.key]: false,
                                }));
                              }}
                            >
                              {unit}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Remove Button */}
                  {/* {isActive && (
                    <button
                      type="button"
                      onClick={() => handleRemoveDimension(dimension.key)}
                      className="p-2 text-text-muted transition-colors hover:text-status-danger"
                    >
                      <X size={16} />
                    </button>
                  )} */}
                </div>
              </div>
            );
          })}
        </div>
      </Form>
    </section>
  );
};

export default SizePickerForm;
