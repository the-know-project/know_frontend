"use client";

import { useState } from "react";
import { Check, Hash, Plus, Ruler, Shapes, Sparkles, Text } from "lucide-react";
import {
  useAddCategories,
  useGetCategories,
} from "@/src/features/personalize/hooks";
import { useUploadContext } from "../context/upload-context";
import CategoryPickerForm from "./category-picker.form";
import DescriptionForm from "./description.form";
import SizePickerForm from "./size-picker.form";
import TagPickerForm from "./tag-picker.form";

const UploadEditor = () => {
  const { uploadData, updateCategories, updatePrivacy } = useUploadContext();
  const categoriesQuery = useGetCategories();
  const addCategories = useAddCategories();
  const [newCategory, setNewCategory] = useState("");
  const [categoryFeedback, setCategoryFeedback] = useState("");
  const [categoryFeedbackIsError, setCategoryFeedbackIsError] = useState(false);

  const handleAddCategory = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const category = newCategory.trim().replace(/\s+/g, " ");
    if (!category) return;

    const existingCategory = categoriesQuery.data?.data.find(
      (item) => item.toLowerCase() === category.toLowerCase(),
    );
    if (existingCategory) {
      if (
        !uploadData.categories.some(
          (item) => item.toLowerCase() === existingCategory.toLowerCase(),
        )
      ) {
        updateCategories([...uploadData.categories, existingCategory]);
      }
      setNewCategory("");
      setCategoryFeedbackIsError(false);
      setCategoryFeedback(
        `“${existingCategory}” is already available and has been selected.`,
      );
      return;
    }

    setCategoryFeedback("");
    setCategoryFeedbackIsError(false);
    try {
      const response = await addCategories.mutateAsync([category]);
      const addedCategory = response.data[0] || category.toLowerCase();
      if (
        !uploadData.categories.some(
          (item) => item.toLowerCase() === addedCategory.toLowerCase(),
        )
      ) {
        updateCategories([...uploadData.categories, addedCategory]);
      }
      setNewCategory("");
      setCategoryFeedbackIsError(false);
      setCategoryFeedback(`“${addedCategory}” is ready and selected.`);
    } catch (error) {
      setCategoryFeedbackIsError(true);
      setCategoryFeedback(
        error instanceof Error
          ? error.message
          : "Could not add this category. Please try again.",
      );
    }
  };

  const sections = [
    {
      number: "01",
      title: "Description",
      detail: "Give your work a little context.",
      icon: Text,
      content: <DescriptionForm />,
    },
    {
      number: "02",
      title: "Tags",
      detail: "Add a few keywords people might search for.",
      icon: Hash,
      content: <TagPickerForm />,
    },
    {
      number: "03",
      title: "Dimensions",
      detail: "Help viewers understand its size.",
      icon: Ruler,
      content: <SizePickerForm />,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 pb-8 sm:space-y-6">
      <div className="rounded-panel bg-gradient-to-br from-neutral-900 via-neutral-800 to-indigo-950 p-5 text-white shadow-floating sm:p-6">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-control bg-white/10 text-status-warning">
          <Sparkles className="h-5 w-5" />
        </div>
        <p className="font-body text-caption font-semibold tracking-[0.18em] text-white/55 uppercase">
          Make it yours
        </p>
        <h2 className="font-heading text-heading-2 mt-1 font-bold">
          Add the finishing touches
        </h2>
        <p className="font-body mt-2 max-w-md text-body-sm leading-6 text-white/70">
          A little detail helps the right people find and appreciate your work.
        </p>
      </div>

      {sections.map(({ number, title, detail, icon: Icon, content }) => (
        <section
          key={number}
          className={`rounded-card border border-border-subtle bg-surface-raised shadow-card ${
            number === "03"
              ? "relative z-10 overflow-visible"
              : "overflow-hidden"
          }`}
        >
          <div className="flex items-start gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
            <span className="font-body mt-0.5 text-caption font-semibold tracking-widest text-text-muted">
              {number}
            </span>
            <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
              <div>
                <h3 className="font-heading text-body-lg font-bold text-text-primary">
                  {title}
                </h3>
                <p className="font-body mt-1 text-caption leading-5 text-text-muted sm:text-body-sm">
                  {detail}
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-surface-subtle text-text-secondary">
                <Icon className="h-4 w-4" />
              </span>
            </div>
          </div>
          <div className="px-2 pt-1 pb-3 sm:px-3">{content}</div>
        </section>
      ))}

      <section className="overflow-hidden rounded-card border border-action-soft-border bg-surface-raised shadow-card">
        <div className="flex items-start gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
          <span className="font-body mt-0.5 text-caption font-semibold tracking-widest text-action-strong">
            04
          </span>
          <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
            <div>
              <h3 className="font-heading text-body-lg font-bold text-text-primary">
                Category
              </h3>
              <p className="font-body mt-1 text-caption leading-5 text-text-muted sm:text-body-sm">
                Choose a category, or add one if it is missing.
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-action-soft text-action-soft-foreground">
              <Shapes className="h-4 w-4" />
            </span>
          </div>
        </div>

        <CategoryPickerForm />

        <form
          onSubmit={handleAddCategory}
          className="mx-4 mb-4 rounded-card border border-dashed border-action-soft-border bg-action-soft/60 p-3 sm:mx-5 sm:mb-5 sm:p-4"
        >
          <label
            htmlFor="new-upload-category"
            className="font-body mb-2 block text-caption font-semibold text-text-secondary"
          >
            Missing a category?
          </label>
          <div className="flex gap-2">
            <input
              id="new-upload-category"
              value={newCategory}
              onChange={(event) => setNewCategory(event.target.value)}
              placeholder="e.g. ceramic sculpture"
              maxLength={50}
              className="app-form-control app-form-control-compact min-w-0 flex-1"
            />
            <button
              type="submit"
              disabled={!newCategory.trim() || addCategories.isPending}
              className="app-button-action shrink-0 py-2 disabled:opacity-50"
            >
              {addCategories.isPending ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>{addCategories.isPending ? "Adding" : "Add"}</span>
            </button>
          </div>
          {categoryFeedback && (
            <p
              role={categoryFeedbackIsError ? "alert" : "status"}
              className={`font-body mt-2 flex items-start gap-1.5 text-caption ${
                categoryFeedbackIsError ? "text-status-danger" : "text-status-success"
              }`}
            >
              {!categoryFeedbackIsError && (
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              )}
              <span>{categoryFeedback}</span>
            </p>
          )}
        </form>
      </section>

      <section className="app-card">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-heading text-body-lg font-bold text-text-primary">
              Privacy
            </h3>
            <p className="font-body mt-1 text-body-sm leading-5 text-text-muted">
              Private artworks are hidden from public listings until you make
              them public again.
            </p>
          </div>
          <label className="font-body flex shrink-0 items-center gap-2 text-body-sm font-medium text-text-secondary">
            <input
              type="checkbox"
              checked={uploadData.isPrivacyToggled}
              onChange={(event) => updatePrivacy(event.target.checked)}
              className="h-5 w-5 accent-action-surface"
              aria-label="Keep this artwork private"
            />
            Private
          </label>
        </div>
      </section>
    </div>
  );
};

export default UploadEditor;
