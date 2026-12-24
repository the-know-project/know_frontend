"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Camera, Tag, X } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";
import { useCreateCollection } from "../hooks/use-create-collection";
import { useTokenStore } from "@/src/features/auth/state/store";
import { selectUser } from "@/src/features/auth/state/selectors/token.selectors";

type FiatCurrency = "USD" | "NGN" | "EUR";

export default function CreateCollectionForm() {
  const router = useRouter();
  const user = useTokenStore(selectUser);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [price, setPrice] = useState("0");
  const [currency, setCurrency] = useState<FiatCurrency>(
    user?.defaultCurrency ?? "NGN",
  );
  const [bannerPositionX, setBannerPositionX] = useState(50);
  const [bannerPositionY, setBannerPositionY] = useState(50);
  const [bannerImage, setBannerImage] = useState<File | null>(null);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const bannerInput = useRef<HTMLInputElement>(null);
  const profileInput = useRef<HTMLInputElement>(null);
  const createCollection = useCreateCollection();

  useEffect(() => {
    if (user?.defaultCurrency) setCurrency(user.defaultCurrency);
  }, [user?.defaultCurrency]);

  useEffect(() => {
    if (!bannerImage) {
      setBannerPreview(null);
      return;
    }
    const previewUrl = URL.createObjectURL(bannerImage);
    setBannerPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [bannerImage]);

  useEffect(() => {
    if (!profileImage) {
      setProfilePreview(null);
      return;
    }
    const previewUrl = URL.createObjectURL(profileImage);
    setProfilePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [profileImage]);

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;
    const toastId = toast.loading(`Creating collection: ${title.trim()}`, {
      style: {
        backgroundColor: "var(--status-success-surface)",
        fontSize: "var(--font-size-toast-compact)",
        fontFamily: "var(--font-family-body)",
        color: "var(--status-foreground)",
        fontWeight: "var(--weight-ui)",
      },
    });

    try {
      const result = await createCollection.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        tags,
        price: price || "0",
        currency,
        bannerImage,
        profileImage,
        bannerPositionX,
        bannerPositionY,
      });

      toast.success("Collection created", {
        id: toastId,
        icon: <ToastIcon />,
        description: (
          <ToastDescription description="Your collection is ready." />
        ),
        style: {
          backdropFilter: "-moz-initial",
          opacity: "-moz-initial",
          backgroundColor: "var(--status-success-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-display)",
        },
      });
      if (result.data?.id) router.replace(`/collections/${result.data.id}`);
    } catch (error) {
      toast("Could not create collection", {
        id: toastId,
        icon: <ToastIcon />,
        description: (
          <ToastDescription
            description={
              error instanceof Error ? error.message : "Please try again."
            }
          />
        ),
        style: {
          backdropFilter: "-moz-initial",
          opacity: "-moz-initial",
          backgroundColor: "var(--status-danger-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-display)",
        },
      });
    }
  };

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag)) setTags((current) => [...current, tag]);
    setTagInput("");
  };

  return (
    <main className="min-h-screen bg-surface-subtle px-page-gutter py-section-compact">
      <form
        onSubmit={create}
        className="mx-auto max-w-3xl overflow-hidden rounded-panel border border-border-subtle bg-surface-raised shadow-card"
      >
        <div className="relative h-44 bg-border-subtle sm:h-56">
          <input
            ref={bannerInput}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) =>
              setBannerImage(event.target.files?.[0] ?? null)
            }
          />
          {bannerPreview && (
            <Image
              src={bannerPreview}
              alt="Banner preview"
              fill
              unoptimized
              style={{
                objectPosition: `${bannerPositionX}% ${bannerPositionY}%`,
              }}
              className="object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black/5" />
          <button
            type="button"
            onClick={() => bannerInput.current?.click()}
            aria-label="Choose collection banner image"
            className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-black/15 text-white opacity-100 transition hover:bg-black/30 focus-visible:bg-black/30 focus-visible:outline-none sm:bg-black/0 sm:opacity-0 sm:hover:opacity-100 sm:focus-visible:opacity-100"
          >
            <span className="font-bebas flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-sm tracking-wider">
              <Camera className="h-4 w-4" />
              {bannerPreview ? "Change banner" : "Add banner"}
            </span>
          </button>
          <div className="absolute -bottom-12 left-5 z-20 flex h-24 w-24 items-center justify-center overflow-hidden rounded-card border-4 border-white bg-border-strong shadow-sm sm:left-8">
            {profilePreview ? (
              <Image
                src={profilePreview}
                alt="Profile image preview"
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <span className="text-caption text-text-muted">Profile</span>
            )}
            <input
              ref={profileInput}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) =>
                setProfileImage(event.target.files?.[0] ?? null)
              }
            />
            <button
              type="button"
              onClick={() => profileInput.current?.click()}
              aria-label="Choose collection profile image"
              className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-black/35 text-white opacity-100 transition hover:bg-black/50 focus-visible:bg-black/50 focus-visible:outline-none sm:bg-black/0 sm:opacity-0 sm:hover:bg-black/50 sm:hover:opacity-100 sm:focus-visible:bg-black/50 sm:focus-visible:opacity-100"
            >
              <Camera className="h-5 w-5" />
            </button>
          </div>
          {bannerPreview && (
            <div className="absolute right-3 bottom-3 left-34 z-20 grid grid-cols-2 gap-3 rounded-control bg-surface-raised/90 p-3 shadow-card backdrop-blur-sm">
              <label className="font-body text-caption text-nowrap text-text-secondary uppercase">
                Horizontal: {bannerPositionX}%
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={bannerPositionX}
                  onChange={(event) =>
                    setBannerPositionX(Number(event.target.value))
                  }
                  style={{
                    background: `linear-gradient(to right, var(--action-surface) ${bannerPositionX}%, var(--border-strong) ${bannerPositionX}%)`,
                  }}
                  className="ios-range-slider mt-2 block w-full"
                />
              </label>
              <label className="font-body text-caption text-text-secondary uppercase">
                Vertical: {bannerPositionY}%
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={bannerPositionY}
                  onChange={(event) =>
                    setBannerPositionY(Number(event.target.value))
                  }
                  style={{
                    background: `linear-gradient(to right, var(--action-surface) ${bannerPositionY}%, var(--border-strong) ${bannerPositionY}%)`,
                  }}
                  className="ios-range-slider mt-2 block w-full"
                />
              </label>
            </div>
          )}
        </div>
        <div className="p-5 pt-16 sm:p-8 sm:pt-20">
          <p className="font-body text-body-sm font-light text-text-muted">
            New collection
          </p>
          <h1 className="font-heading text-heading-3 mt-1 text-text-primary">
            Create your collection
          </h1>
          <p className="body-copy-muted mt-2">
            Add a title and details. You can add artworks after creating it.
          </p>
          <div className="mt-6 space-y-4">
            <label className="font-body block text-body-sm font-medium tracking-wide text-text-secondary capitalize">
              Collection name
              <input
                required
                maxLength={255}
                autoFocus
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Untitled collection"
                className="app-form-control mt-1 capitalize"
              />
            </label>
            <label className="font-body block text-body-sm font-medium text-text-secondary">
              Description
              <textarea
                maxLength={1500}
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What brings these artworks together?"
                className="app-form-control app-form-control-compact mt-1 min-h-28 resize-y font-light"
              />
            </label>
            <section aria-label="Collection tags" className="space-y-3">
              <div className="flex gap-2">
                <input
                  aria-label="Add a tag"
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="Add a tag"
                  className="app-form-control min-w-0 flex-1 font-light"
                />
                <button
                  type="button"
                  onClick={addTag}
                  disabled={!tagInput.trim()}
                  className="app-button-action py-2 disabled:opacity-50"
                >
                  Add
                </button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag, index) => (
                    <motion.span
                      key={tag}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{
                        duration: 0.35,
                        delay: Math.min(index, 8) * 0.12,
                        ease: "easeOut",
                      }}
                      className="font-display inline-flex min-h-9 items-center gap-2 rounded-pill border border-border-subtle bg-surface-subtle px-3 py-1 text-body-sm tracking-wider text-text-secondary capitalize"
                    >
                      <Tag
                        className="h-4 w-4 text-text-muted"
                        aria-hidden="true"
                      />
                      {tag}
                      <button
                        type="button"
                        aria-label={`Remove ${tag} tag`}
                        onClick={() =>
                          setTags((current) =>
                            current.filter((item) => item !== tag),
                          )
                        }
                        className="font-display rounded-full p-1 tracking-wider text-text-secondary hover:bg-border-subtle"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </motion.span>
                  ))}
                </div>
              )}
            </section>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="font-body block text-body-sm font-medium text-text-secondary capitalize">
                Collection price
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  className="app-form-control mt-1 font-light"
                />
              </label>
              <label className="font-body block text-body-sm font-medium text-text-secondary capitalize">
                Currency
                <select
                  value={currency}
                  onChange={(event) =>
                    setCurrency(event.target.value as FiatCurrency)
                  }
                  className="app-form-control mt-1 font-light"
                >
                  <option value="NGN">NGN</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </label>
            </div>
          </div>
          {createCollection.isError && (
            <p role="alert" className="font-body mt-4 text-body-sm text-status-danger">
              Could not create the collection. Please try again.
            </p>
          )}
          {!createCollection.isError &&
            createCollection.isSuccess &&
            !createCollection.data.data?.id && (
              <p role="alert" className="font-body mt-4 text-body-sm text-status-danger">
                Collection created, but the collection page could not be opened.
              </p>
            )}
          <div className="mt-8 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="font-display rounded-control border border-border-subtle px-5 py-2.5 text-body-sm tracking-wider text-text-secondary hover:bg-surface-subtle"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createCollection.isPending || !title.trim()}
              className="app-button-action py-2.5 disabled:opacity-60"
            >
              {createCollection.isPending ? "Creating…" : "Create collection"}
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}
