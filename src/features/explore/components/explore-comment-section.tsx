"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle, Send, Trash2 } from "lucide-react";
import { Textarea } from "@/src/shared/ui/textarea";
import { usePostComments } from "../hooks/use-post-comments";
import { Comment } from "../state/interface/explore-comment.interface";
import { BlankProfilePicture } from "@/src/constants/constants";

interface ExploreCommentSectionProps {
  fileId: string;
}

const MAX_COMMENT_LENGTH = 500;

const ExploreCommentSection = ({ fileId }: ExploreCommentSectionProps) => {
  const {
    comments,
    currentUser,
    canComment,
    sentinelRef,
    isLoadingInitial,
    isLoadingMore,
    isAdding,
    isDeleting,
    addComment,
    deleteComment,
  } = usePostComments({ fileId });

  const shouldReduceMotion = useReducedMotion();
  const [commentText, setCommentText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const comment = commentText.trim();
    if (!comment || !canComment) return;

    setError(null);
    try {
      await addComment(comment);
      setCommentText("");
    } catch {
      setError("Your comment could not be posted. Please try again.");
    }
  };

  const handleDelete = async (commentId: string) => {
    setError(null);
    try {
      await deleteComment(commentId);
    } catch {
      setError("This comment could not be deleted. Please try again.");
    }
  };

  const formatTimeAgo = (timestamp: number) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
      return "recently";
    }
  };

  const formatDateTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
  };

  return (
    <section
      aria-label="Artwork comments"
      className="app-card w-full"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-control bg-action-soft text-action-soft-foreground">
            <MessageCircle className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-heading text-body-lg font-bold text-text-primary">
              Comments
            </h2>
            <p className="font-body text-caption text-text-muted">
              Join the conversation about this artwork.
            </p>
          </div>
        </div>
        <span className="font-body shrink-0 rounded-pill bg-surface-subtle px-2.5 py-1 text-caption font-semibold text-text-secondary tabular-nums">
          {comments.length}
        </span>
      </div>

      {canComment ? (
        <form onSubmit={onSubmit} className="mb-6">
          <div className="flex items-start gap-3">
            <img
              src={currentUser?.imageUrl || BlankProfilePicture}
              alt="Your avatar"
              className="h-10 w-10 shrink-0 rounded-full border border-border-subtle bg-surface-subtle object-cover"
            />
            <div className="min-w-0 flex-1">
              <Textarea
                aria-label="Write a comment"
                placeholder="Share a thoughtful comment…"
                maxLength={MAX_COMMENT_LENGTH}
                className="font-body min-h-24 resize-y rounded-control border-border-subtle bg-surface-subtle text-body-sm leading-6 text-text-primary placeholder:text-text-muted focus-visible:border-action focus-visible:ring-action/20"
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                disabled={isAdding}
              />
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="font-body text-caption text-text-muted tabular-nums">
                  {commentText.length}/{MAX_COMMENT_LENGTH}
                </span>
                <button
                  type="submit"
                  disabled={isAdding || !commentText.trim()}
                  className="app-button-action min-h-10 focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  {isAdding ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {isAdding ? "Posting" : "Post comment"}
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-card border border-border-subtle bg-surface-subtle p-3 sm:p-4">
          <p className="font-body text-body-sm text-text-secondary">
            Sign in to join the conversation.
          </p>
          <Link
            href="/login"
            className="font-body inline-flex min-h-10 shrink-0 items-center rounded-control bg-primary px-4 text-body-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Sign in
          </Link>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="font-body mb-4 rounded-control bg-status-danger/10 px-3 py-2 text-caption text-status-danger"
        >
          {error}
        </p>
      )}

      {isLoadingInitial ? (
        <div
          className="space-y-5 py-2"
          aria-label="Loading comments"
          aria-busy="true"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex animate-pulse items-start gap-3">
              <div className="h-10 w-10 shrink-0 rounded-full bg-border-subtle" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-3 w-32 rounded-control bg-border-subtle" />
                <div className="h-3 w-full rounded-control bg-surface-subtle" />
                <div className="h-3 w-2/3 rounded-control bg-surface-subtle" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="flex flex-col items-center rounded-card bg-surface-subtle px-4 py-8 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-raised text-text-muted shadow-sm ring-1 ring-border-subtle">
            <MessageCircle className="h-5 w-5" />
          </span>
          <p className="font-body mt-3 text-body-sm font-semibold text-text-primary">
            Start the conversation
          </p>
          <p className="font-body mt-1 max-w-xs text-caption leading-5 text-text-muted">
            Be the first to share what you think about this piece.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border-subtle">
          <AnimatePresence initial={false}>
            {comments.map((comment: Comment, index) => (
              <motion.article
                key={comment.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.2,
                  delay: shouldReduceMotion ? 0 : Math.min(index, 6) * 0.025,
                }}
                className="flex items-start gap-3 overflow-hidden py-4 first:pt-1 last:pb-1"
              >
                <img
                  src={comment.profilePicture || BlankProfilePicture}
                  alt={`${comment.firstName}'s avatar`}
                  className="h-10 w-10 shrink-0 rounded-full border border-border-subtle bg-surface-subtle object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-heading text-body-sm text-text-primary capitalize">
                      {comment.firstName} {comment.lastName}
                    </span>
                    <time
                      dateTime={formatDateTime(comment.createdAt)}
                      className="font-body text-caption text-text-muted"
                    >
                      {formatTimeAgo(comment.createdAt)}
                    </time>
                    {comment.isOptimistic && (
                      <span className="font-body text-caption text-text-muted">
                        Sending…
                      </span>
                    )}
                    {currentUser?.id === comment.userId &&
                      !comment.isOptimistic && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(comment.id)}
                          disabled={isDeleting}
                          aria-label={`Delete your comment by ${comment.firstName}`}
                          className="font-body ml-auto inline-flex min-h-8 items-center gap-1 rounded-control px-2 text-caption font-medium text-text-muted transition-colors hover:bg-status-danger/10 hover:text-status-danger focus-visible:ring-2 focus-visible:ring-status-danger focus-visible:outline-none disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                  </div>
                  <p className="font-body mt-1 text-body-sm leading-6 break-words whitespace-pre-wrap text-text-secondary">
                    {comment.comment}
                  </p>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}

      {isLoadingMore && (
        <div
          className="font-body flex items-center justify-center gap-2 py-4 text-caption text-text-muted"
          role="status"
        >
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-action/30 border-t-action" />
          Loading more comments…
        </div>
      )}
      <div ref={sentinelRef} aria-hidden="true" className="h-2 w-full" />
    </section>
  );
};

export default ExploreCommentSection;
