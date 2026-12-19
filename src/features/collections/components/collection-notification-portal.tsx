"use client";

import { Bell, LoaderCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  useCollectionNotificationActions,
  useCollectionNotificationCount,
  useCollectionNotificationPreferences,
} from "../hooks/use-collection-notifications";
import type { CollectionNotificationTarget } from "../dto/collection.dto";

interface CollectionNotificationPortalProps {
  target: CollectionNotificationTarget;
  isAuthenticated: boolean;
  isOwner: boolean;
  viewerId?: string;
}

export default function CollectionNotificationPortal({
  target,
  isAuthenticated,
  isOwner,
  viewerId,
}: CollectionNotificationPortalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [notifyOnListing, setNotifyOnListing] = useState(false);
  const [notifyOnSale, setNotifyOnSale] = useState(false);
  const [interestSent, setInterestSent] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [panelPosition, setPanelPosition] = useState({ top: 0, left: 0 });
  const targetKey = target.collectionId ?? target.publicLinkToken ?? "";
  const preferencesQuery = useCollectionNotificationPreferences(
    target,
    isAuthenticated,
    viewerId,
  );
  const countQuery = useCollectionNotificationCount(
    target,
    isAuthenticated && (isOwner || Boolean(target.publicLinkToken)),
  );
  const canShowCount =
    isAuthenticated &&
    countQuery.isSuccess &&
    (isOwner || Boolean(target.publicLinkToken));
  const isCheckingSharedOwner =
    isAuthenticated && Boolean(target.publicLinkToken) && countQuery.isPending;
  const isEffectiveOwner = isOwner || canShowCount || isCheckingSharedOwner;
  const { savePreferences, deletePreferences, expressInterest } =
    useCollectionNotificationActions();
  const isPending =
    savePreferences.isPending ||
    deletePreferences.isPending ||
    expressInterest.isPending;

  const updatePanelPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const panelWidth = Math.min(352, window.innerWidth - 24);
    const left = Math.min(
      Math.max(12, rect.left + rect.width / 2 - panelWidth / 2),
      window.innerWidth - panelWidth - 12,
    );
    setPanelPosition({ top: rect.bottom + 8, left });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePanelPosition();
    window.addEventListener("resize", updatePanelPosition);
    window.addEventListener("scroll", updatePanelPosition, true);
    return () => {
      window.removeEventListener("resize", updatePanelPosition);
      window.removeEventListener("scroll", updatePanelPosition, true);
    };
  }, [isOpen, updatePanelPosition]);

  useEffect(() => {
    setNotifyOnListing(false);
    setNotifyOnSale(false);
    setInterestSent(false);
  }, [targetKey, viewerId]);

  useEffect(() => {
    if (!preferencesQuery.data?.data) return;
    setNotifyOnListing(preferencesQuery.data.data.notifyOnListing);
    setNotifyOnSale(preferencesQuery.data.data.notifyOnSale);
  }, [preferencesQuery.data]);

  const handleSavePreferences = async () => {
    const preferences = { notifyOnListing, notifyOnSale };
    try {
      if (notifyOnListing || notifyOnSale) {
        if (isAuthenticated) {
          await savePreferences.mutateAsync({
            target,
            isAuthenticated: true,
            preferences,
          });
        } else {
          if (!email.trim()) {
            toast.error("Enter an email address to receive collection alerts.");
            return;
          }
          await savePreferences.mutateAsync({
            target,
            isAuthenticated: false,
            email: email.trim().toLowerCase(),
            preferences,
          });
        }
        toast.success("Collection alerts saved.");
      } else {
        if (isAuthenticated) {
          await deletePreferences.mutateAsync({
            target,
            isAuthenticated: true,
          });
        } else {
          if (!email.trim()) {
            toast.error("Enter the email address used for collection alerts.");
            return;
          }
          await deletePreferences.mutateAsync({
            target,
            isAuthenticated: false,
            email: email.trim().toLowerCase(),
          });
        }
        toast.success("Collection alerts removed.");
      }
    } catch {
      toast.error("Could not update collection alerts. Please try again.");
    }
  };

  const handleInterest = async () => {
    try {
      if (isAuthenticated) {
        await expressInterest.mutateAsync({
          target,
          isAuthenticated: true,
        });
      } else {
        if (!email.trim()) {
          toast.error("Enter an email address so the owner can contact you.");
          return;
        }
        await expressInterest.mutateAsync({
          target,
          isAuthenticated: false,
          email: email.trim().toLowerCase(),
        });
      }
      setInterestSent(true);
      toast.success("Your interest was sent to the collection owner.");
    } catch {
      toast.error("Could not send your interest. Please try again.");
    }
  };

  if (isOwner) {
    return (
      <div className="relative inline-flex shrink-0">
        <button
          ref={triggerRef}
          type="button"
          aria-label="Collection alert subscribers"
          aria-expanded={isOpen}
          aria-controls={`collection-notification-portal-${targetKey}`}
          onClick={() => {
            updatePanelPosition();
            setIsOpen((open) => !open);
          }}
          className="relative inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:outline-none"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {canShowCount && (
            <span className="font-grotesk absolute -top-1 -right-1 min-w-5 rounded-full bg-[#1E3A8A] px-1 text-center text-[10px] leading-5 text-white">
              {countQuery.data?.data.count ?? 0}
            </span>
          )}
        </button>
        <AnimatePresence>
          {isOpen && (
          <motion.section
            id={`collection-notification-portal-${targetKey}`}
            role="status"
            aria-label="Collection alert subscribers"
            style={panelPosition}
            className="fixed z-50 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-neutral-200 bg-white p-4 text-left shadow-xl"
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <p
              className="font-grotesk text-sm whitespace-nowrap text-neutral-700"
              aria-live="polite"
            >
              {countQuery.isPending
                ? "Loading subscriber count…"
                : `${countQuery.data?.data.count ?? 0} collection alert subscribers`}
            </p>
          </motion.section>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="relative inline-flex shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Collection notifications"
        aria-expanded={isOpen}
        aria-controls={`collection-notification-portal-${targetKey}`}
        onClick={() => {
          updatePanelPosition();
          setIsOpen((open) => !open);
        }}
        className="relative inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:outline-none"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {canShowCount && (
          <span className="font-grotesk absolute -top-1 -right-1 min-w-5 rounded-full bg-[#1E3A8A] px-1 text-center text-[10px] leading-5 text-white">
            {countQuery.data?.data.count ?? 0}
          </span>
        )}
      </button>

      <AnimatePresence>
      {isOpen && (
        <motion.section
          id={`collection-notification-portal-${targetKey}`}
          role="dialog"
          aria-label="Collection notification preferences"
          style={panelPosition}
          className="fixed z-50 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-neutral-200 bg-white p-4 text-left shadow-xl"
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.98 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-bebas text-lg tracking-wider text-neutral-900">
                Collection updates
              </h2>
              <p className="font-grotesk mt-1 text-xs text-neutral-500">
                Choose alerts or let the owner know you are interested.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close collection notification preferences"
              onClick={() => setIsOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {!isAuthenticated && (
            <label className="font-grotesk mb-3 block text-xs text-neutral-700">
              Email address
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="mt-1 min-h-10 w-full rounded-lg border border-neutral-300 px-3 text-sm focus:border-blue-700 focus:outline-none"
              />
            </label>
          )}

          <fieldset className="space-y-3">
            <legend className="font-bebas mb-2 text-sm tracking-wider text-neutral-800">
              Alert preferences
            </legend>
            <label className="font-grotesk flex items-start gap-2 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={notifyOnListing}
                onChange={(event) => setNotifyOnListing(event.target.checked)}
                className="mt-0.5 accent-[#1E3A8A]"
              />
              <span>When the collection is first listed for sale</span>
            </label>
            <label className="font-grotesk flex items-start gap-2 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={notifyOnSale}
                onChange={(event) => setNotifyOnSale(event.target.checked)}
                className="mt-0.5 accent-[#1E3A8A]"
              />
              <span>When the collection is sold</span>
            </label>
          </fieldset>

          <button
            type="button"
            disabled={isPending}
            onClick={() => void handleSavePreferences()}
            className="font-bebas mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-3 text-sm tracking-wider text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending && <LoaderCircle className="h-4 w-4 animate-spin" />}
            Save alert preferences
          </button>

          {!isEffectiveOwner && (
            <button
              type="button"
              disabled={isPending || interestSent}
              onClick={() => void handleInterest()}
              className="font-bebas mt-2 inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-neutral-300 px-3 text-sm tracking-wider text-neutral-800 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {interestSent ? "Interest sent" : "I’m interested in buying"}
            </button>
          )}
        </motion.section>
      )}
      </AnimatePresence>
    </div>
  );
}
