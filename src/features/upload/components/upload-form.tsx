"use client";

import Spinner from "@/src/shared/components/spinner";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/shared/ui/form";
import { Input } from "@/src/shared/ui/input";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/src/shared/ui/carousel";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IconCheck,
  IconCloudDownload,
  IconFileUpload,
  IconX,
} from "@tabler/icons-react";
import React, { DragEvent, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { useUploadContext } from "../context/upload-context";
import {
  MAX_UPLOAD_FILE_SIZE_BYTES,
  UploadFormSchema,
} from "../schema/upload.schema";
import { IUploadFormState } from "../types/upload.types";
import { Settings2Icon } from "lucide-react";

interface UploadFormProps {
  onSaveDraft?: (data: IUploadFormState) => void;
  onContinue?: (data: IUploadFormState) => void;
  onCancel?: () => void;
  isPending?: boolean;
  existingMedia?: string[];
  allowMediaChanges?: boolean;
}

const UploadForm = ({
  onSaveDraft,
  onContinue,
  onCancel,
  isPending = false,
  existingMedia = [],
  allowMediaChanges = true,
}: UploadFormProps) => {
  const [dragging, setDragging] = useState(false);
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [activeSlide, setActiveSlide] = useState(0);
  const [previews, setPreviews] = useState<
    { url: string; name: string; type: string; size: number }[]
  >([]);
  const { uploadData, updateBasicInfo, setIsEditorOpen } = useUploadContext();
  const shouldReduceMotion = useReducedMotion();

  const form = useForm<IUploadFormState>({
    resolver: zodResolver(UploadFormSchema),
    defaultValues: {
      title: uploadData.title,
      files: uploadData.files || [],
    },
  });

  const watchedFiles = form.watch("files") || [];
  const oversizedFiles = watchedFiles.filter(
    (file) => file.size > MAX_UPLOAD_FILE_SIZE_BYTES,
  );
  const hasOversizedFiles = oversizedFiles.length > 0;
  const watchedTitle = form.watch("title");
  const mediaItems = [
    ...existingMedia.map((url, index) => ({
      url,
      name: `Existing media ${index + 1}`,
      type: url.toLowerCase().includes(".mp4") ? "video/mp4" : "image/jpeg",
      size: 0,
      existing: true,
    })),
    ...previews.map((preview) => ({ ...preview, existing: false })),
  ];

  // Sync previews with watchedFiles
  useEffect(() => {
    const urls = watchedFiles.map((file) => ({
      url: URL.createObjectURL(file),
      name: file.name,
      type: file.type,
      size: file.size,
    }));
    setPreviews(urls);

    return () => {
      urls.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [watchedFiles]);

  useEffect(() => {
    if (!carouselApi) return;

    const updateActiveSlide = () =>
      setActiveSlide(carouselApi.selectedScrollSnap());

    updateActiveSlide();
    carouselApi.on("select", updateActiveSlide);
    carouselApi.on("reInit", updateActiveSlide);

    return () => {
      carouselApi.off("select", updateActiveSlide);
      carouselApi.off("reInit", updateActiveSlide);
    };
  }, [carouselApi]);

  useEffect(() => {
    if (!carouselApi || watchedFiles.length === 0) return;

    carouselApi.scrollTo(mediaItems.length - 1);
  }, [carouselApi, watchedFiles.length, mediaItems.length]);

  const handleDragOver = (e: DragEvent<HTMLDivElement | HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const processFiles = (newFiles: FileList | File[]) => {
    const currentFiles = form.getValues("files") || [];
    const fileArray = Array.from(newFiles);

    // Add to current files, up to a maximum of 5 files
    const combined = [...currentFiles, ...fileArray].slice(0, 5);

    form.setValue("files", combined);
    form.trigger("files");
    updateBasicInfo({ files: combined });
  };

  const handleDrop = (e: DragEvent<HTMLDivElement | HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const handleRemoveFile = (index: number) => {
    const currentFiles = form.getValues("files") || [];
    const updated = currentFiles.filter((_, i) => i !== index);
    form.setValue("files", updated);
    form.trigger("files");
    updateBasicInfo({ files: updated });
  };

  const handleSaveDraft = () => {
    const formData = form.getValues();
    updateBasicInfo(formData);
    if (formData.files && formData.files.length > 0 && onSaveDraft) {
      onSaveDraft(formData);
    }
  };

  const onSubmit = (data: IUploadFormState) => {
    if (hasOversizedFiles) return;
    updateBasicInfo(data);
    if (onContinue) {
      onContinue(data);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-start px-page-gutter py-section-compact">
      {/* Top Action Buttons */}
      <div className="mb-6 flex w-full items-center justify-between">
        <button
          className="font-display relative inline-flex w-fit items-center gap-1 rounded-pill bg-status-danger p-2 text-body-sm font-medium text-white capitalize outline outline-white/10 transition-all duration-200 hover:scale-105 active:scale-95 sm:text-body"
          onClick={onCancel}
          type="button"
        >
          <IconX width={20} height={20} color="white" />
        </button>
        <div className="flex items-center gap-2 sm:gap-3">
          {isPending ? (
            <Spinner borderColor="border-blue" />
          ) : (
            <button
              className="font-display relative z-10 inline-flex min-h-11 items-center justify-center rounded-control bg-action-surface px-4 py-2 text-body-sm font-semibold tracking-wider text-white shadow-sm transition duration-200 hover:bg-action-surface-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-12 sm:px-5 sm:text-body"
              onClick={() => {
                if (
                  (watchedFiles.length > 0 || existingMedia.length > 0) &&
                  watchedTitle
                ) {
                  const data: IUploadFormState = {
                    files: watchedFiles,
                    title: watchedTitle,
                  };
                  onSubmit(data);
                }
              }}
              disabled={
                (watchedFiles.length === 0 && existingMedia.length === 0) ||
                !watchedTitle ||
                hasOversizedFiles
              }
            >
              <span>Continue</span>
            </button>
          )}

          <button
            onClick={() => setIsEditorOpen(true)}
            type="button"
            aria-label="Open upload editor"
            className="font-display relative z-10 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control border border-border-subtle bg-surface-raised px-3 text-body-sm font-semibold tracking-wider text-text-secondary shadow-sm transition-colors duration-200 hover:bg-surface-subtle active:scale-[0.98] sm:min-h-12 sm:px-4 sm:text-body"
          >
            <Settings2Icon className="h-5 w-5 text-action-surface" />
            <span>Details</span>
          </button>
        </div>
      </div>

      <Form {...form}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const hasMedia = allowMediaChanges
              ? watchedFiles.length > 0
              : existingMedia.length > 0;
            if (watchedTitle && hasMedia && !hasOversizedFiles) {
              onSubmit({ ...form.getValues(), files: watchedFiles });
            } else {
              void form.trigger("title");
            }
          }}
          className="w-full max-w-3xl space-y-6"
        >
          {/* Title Input Field */}
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="title_text">
                  Let the world see your magic!
                </FormLabel>
                <FormControl>
                  <Input
                    className="font-heading placeholder:font-body bg-transparent text-heading-4 text-text-primary placeholder:text-body-lg placeholder:text-text-secondary focus-visible:shadow-none focus-visible:ring-0"
                    placeholder="Title of your project"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      updateBasicInfo({ title: e.target.value });
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* File Upload Field */}
          <FormField
            control={form.control}
            name="files"
            render={() => (
              <FormItem>
                <FormControl>
                  <div
                    className="relative"
                    onDragOver={allowMediaChanges ? handleDragOver : undefined}
                    onDragLeave={
                      allowMediaChanges ? handleDragLeave : undefined
                    }
                    onDrop={allowMediaChanges ? handleDrop : undefined}
                  >
                    {mediaItems.length > 0 ? (
                      <div className="space-y-4">
                        <div className="flex w-full flex-col items-center gap-4">
                          <div className="w-full px-1 sm:px-10">
                            <Carousel
                              setApi={setCarouselApi}
                              opts={{
                                align: "start",
                                containScroll: "trimSnaps",
                              }}
                              aria-label="Selected media previews"
                            >
                              <CarouselContent className="-ml-3">
                                {mediaItems.map((item, index) => (
                                  <CarouselItem
                                    key={
                                      item.existing
                                        ? `existing-${index}-${item.url}`
                                        : `upload-${index}-${item.name}-${item.size}`
                                    }
                                    className="basis-[88%] pl-3 sm:basis-[78%] lg:basis-[58%]"
                                  >
                                    <motion.div
                                      initial={
                                        shouldReduceMotion
                                          ? false
                                          : { opacity: 0, y: 14, scale: 0.97 }
                                      }
                                      animate={{ opacity: 1, y: 0, scale: 1 }}
                                      transition={{
                                        duration: shouldReduceMotion ? 0 : 0.28,
                                        ease: "easeOut",
                                      }}
                                      className="group relative h-64 w-full overflow-hidden rounded-control border border-border-subtle bg-surface-inverse"
                                    >
                                      {item.type.startsWith("image/") ? (
                                        <img
                                          src={item.url}
                                          alt={item.name}
                                          className="h-full w-full object-cover"
                                        />
                                      ) : item.type.startsWith("video/") ? (
                                        <video
                                          src={item.url}
                                          className="h-full w-full object-cover"
                                          controls
                                        />
                                      ) : (
                                        <div className="flex h-full w-full items-center justify-center bg-surface-subtle">
                                          <p className="truncate px-2 text-body-sm font-medium text-text-muted">
                                            {item.name}
                                          </p>
                                        </div>
                                      )}

                                      {/* Number Badge (1-indexed order of files) */}
                                      <div className="font-display absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-full border border-border-inverse bg-surface-inverse/80 text-body-sm font-bold text-text-inverse backdrop-blur-sm">
                                        {index + 1}
                                      </div>

                                      {/* Remove Button */}
                                      {!item.existing && allowMediaChanges && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleRemoveFile(
                                              index - existingMedia.length,
                                            )
                                          }
                                          className="absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-status-danger/90 text-white shadow-md transition-transform hover:scale-110 active:scale-95"
                                          title="Remove file"
                                        >
                                          <IconX width={16} height={16} />
                                        </button>
                                      )}

                                      {/* Hover Overlay */}
                                      <div className="pointer-events-none absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/90 to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
                                        <p className="truncate text-xs font-semibold text-white">
                                          {item.name}
                                        </p>
                                        <p className="mt-0.5 text-caption text-text-inverse-muted">
                                          {(item.size / (1024 * 1024)).toFixed(
                                            2,
                                          )}{" "}
                                          MB
                                        </p>
                                      </div>
                                    </motion.div>
                                  </CarouselItem>
                                ))}
                              </CarouselContent>

                              {mediaItems.length > 1 && (
                                <>
                                  <button
                                    type="button"
                                    aria-label="Previous media"
                                    onClick={() => carouselApi?.scrollPrev()}
                                    disabled={!carouselApi?.canScrollPrev()}
                                    className="absolute top-1/2 left-2 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border-inverse bg-surface-inverse/80 text-text-inverse shadow-floating backdrop-blur transition hover:bg-surface-inverse disabled:opacity-40 sm:-left-10"
                                  >
                                    <ArrowLeft className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Next media"
                                    onClick={() => carouselApi?.scrollNext()}
                                    disabled={!carouselApi?.canScrollNext()}
                                    className="absolute top-1/2 right-2 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border-inverse bg-surface-inverse/80 text-text-inverse shadow-floating backdrop-blur transition hover:bg-surface-inverse disabled:opacity-40 sm:-right-10"
                                  >
                                    <ArrowRight className="h-4 w-4" />
                                  </button>
                                </>
                              )}
                            </Carousel>
                            {mediaItems.length > 1 && (
                              <div
                                className="font-body mt-3 flex items-center justify-center gap-3 text-caption text-text-muted"
                                aria-live="polite"
                              >
                                <span className="h-1 w-8 rounded-full bg-border-strong">
                                  <span
                                    className="block h-full rounded-full bg-action-surface transition-[width] duration-200"
                                    style={{
                                      width: `${((activeSlide + 1) / mediaItems.length) * 100}%`,
                                    }}
                                  />
                                </span>
                                <span>
                                  {Math.min(activeSlide + 1, mediaItems.length)}{" "}
                                  of {mediaItems.length}
                                </span>
                                <span className="hidden sm:inline">
                                  Swipe or use the arrows to browse
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Add More Slot if less than 5 */}
                          {allowMediaChanges &&
                            watchedFiles.length + existingMedia.length < 5 && (
                              <label
                                htmlFor="file-upload"
                                className={`flex h-64 w-full cursor-pointer flex-col items-center justify-center rounded-control border-2 border-dashed border-border-strong p-4 text-center transition-all hover:border-action hover:bg-action-soft ${
                                  dragging ? "border-action-surface bg-action-surface/10" : ""
                                }`}
                              >
                                <IconFileUpload className="mb-2 text-3xl text-text-muted" />
                                <p className="font-body text-body-sm font-medium text-text-secondary">
                                  Add file ({5 - watchedFiles.length} left)
                                </p>
                              </label>
                            )}
                        </div>
                      </div>
                    ) : allowMediaChanges ? (
                      /* Big Upload Box */
                      <label
                        htmlFor="file-upload"
                        className={`font-bricolage flex h-96 w-full cursor-pointer flex-col items-center justify-center rounded-control border-2 border-dashed text-center transition-colors ${
                          dragging
                            ? "border-action-surface bg-action-surface/10"
                            : "border-border-strong"
                        }`}
                      >
                        <IconFileUpload className="mb-2 text-4xl text-text-muted" />
                        <p className="font-body text-body font-medium text-text-secondary">
                          Drag and drop up to 5 images/videos, or{" "}
                          <span className="text-action-strong underline">
                            Browse
                          </span>
                        </p>
                        <p className="font-body mt-2 text-body-sm font-light text-text-muted">
                          Max 20 MB each
                        </p>
                        <div className="font-body mt-4 space-y-1 text-body-sm font-light text-text-muted">
                          <p>- Only upload media you own the rights to</p>
                          <p>- Video (mp4)</p>
                          <p>- Upload high resolution images (png, jpg)</p>
                        </div>
                      </label>
                    ) : null}

                    {allowMediaChanges && (
                      <input
                        type="file"
                        id="file-upload"
                        accept="image/png, image/jpeg, video/mp4"
                        onChange={handleFileChange}
                        className="hidden"
                        multiple
                      />
                    )}
                  </div>
                </FormControl>
                <FormMessage className="font-bebas self-center tracking-wider" />
                {hasOversizedFiles && (
                  <p
                    role="alert"
                    className="font-body mt-2 text-center text-body-sm font-medium text-status-danger"
                  >
                    Each file must be 20 MB or smaller. Remove or replace:{" "}
                    {oversizedFiles.map((file) => file.name).join(", ")}.
                  </p>
                )}
              </FormItem>
            )}
          />

          {/* Files Summary */}
          {watchedFiles.length > 0 && (
            <div className="font-grotesk mt-6 text-center text-sm font-normal">
              <p className="text-body-sm font-medium text-text-secondary">
                Selected files ({watchedFiles.length}):
              </p>
              <div className="mt-2 flex flex-col items-center gap-1">
                {watchedFiles.map((file, i) => (
                  <p key={i} className="text-caption text-text-muted">
                    {i + 1}.{" "}
                    <span className="font-medium text-text-secondary">
                      {file.name}
                    </span>{" "}
                    ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                  </p>
                ))}
              </div>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
};

export default UploadForm;
