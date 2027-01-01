import type { CSSProperties } from "react";
import { toast } from "sonner";
import ToastDescription from "@/src/shared/components/toast-description";
import ToastIcon from "@/src/shared/components/toast-icon";

type CollectionToastStatus = "success" | "error";

function getToastStyle(
  status: "loading" | CollectionToastStatus,
): CSSProperties {
  const isLoading = status === "loading";
  const isError = status === "error";

  return {
    ...(!isLoading && {
      backdropFilter: "-moz-initial",
      opacity: "-moz-initial",
    }),
    backgroundColor: isError
      ? "var(--status-danger-surface)"
      : "var(--status-success-surface)",
    fontSize: isLoading
      ? "var(--font-size-toast-compact)"
      : "var(--font-size-toast)",
    fontFamily: "var(--font-family-body)",
    color: "var(--status-foreground)",
    fontWeight: isLoading ? "var(--weight-ui)" : "var(--weight-display)",
  };
}

export function showCollectionMutationLoading(title: string) {
  return toast.loading(title, { style: getToastStyle("loading") });
}

export function showCollectionMutationResult(
  id: string | number,
  status: CollectionToastStatus,
  title: string,
  description: string,
) {
  const options = {
    id,
    icon: <ToastIcon />,
    description: <ToastDescription description={description} />,
    style: getToastStyle(status),
  };

  if (status === "success") {
    toast.success(title, options);
  } else {
    toast.error(title, options);
  }
}

export function getCollectionMutationErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Please try again.";
}
