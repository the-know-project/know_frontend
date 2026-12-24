import ReactDOM from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { IListAssetFormValues, ListAssetForm } from "./list-asset-form";
import { toast } from "sonner";
import { useListAsset } from "../artist/hooks/use-list-asset";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";
import { useTokenStore } from "@/src/features/auth/state/store";
import { selectUser } from "@/src/features/auth/state/selectors/token.selectors";

export interface IListAssetModalProps {
  fileId: string;
  image: string;
  isOpen: boolean;
  defaultCurrency?: "USD" | "NGN" | "EUR" | "XLM" | null;
  onClose: () => void;
}

const ListAssetModal: React.FC<IListAssetModalProps> = ({
  fileId,
  image,
  isOpen,
  defaultCurrency,
  onClose,
}) => {
  const { mutateAsync: listAsset } = useListAsset();
  const user = useTokenStore(selectUser);

  if (!isOpen) return null;

  const handleListAsset = async (values: IListAssetFormValues) => {
    const listingToastId = toast.loading("Listing Asset", {
      style: {
        backgroundColor: "var(--status-success-surface)",
        fontSize: "var(--font-size-toast-compact)",
        fontFamily: "var(--font-family-body)",
        color: "var(--status-foreground)",
        fontWeight: "var(--weight-ui)",
      },
    });

    const data = await listAsset({
      fileId,
      currency: values.currency,
      price: values.price,
      quantity: values.quantity,
    });

    if (data.status === 200) {
      toast.success("Asset listed for sale successfully", {
        id: listingToastId,
        icon: <ToastIcon />,
        description: (
          <ToastDescription description="Your asset has been listed successfully." />
        ),
        style: {
          backgroundColor: "var(--status-success-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-ui)",
        },
      });
    } else {
      toast.error("Failed to list asset", {
        id: listingToastId,
        icon: <ToastIcon />,
        description: (
          <ToastDescription description="There was an error listing your asset. Please try again." />
        ),
        style: {
          backgroundColor: "var(--status-danger-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-ui)",
        },
      });
    }
  };

  const handleClose = () => {
    onClose();
  };

  return ReactDOM.createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              delay: 0.05,
              ease: "easeInOut",
              duration: 0.09,
            }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-sm rounded-panel border border-border-subtle bg-surface-raised p-card shadow-floating sm:max-w-md"
          >
            <h2 className="font-heading text-heading-4 mb-4 font-semibold tracking-wider text-text-primary">
              List Asset
            </h2>
            <div className="mb-4 flex flex-col gap-4">
              <div className="flex justify-center">
                <Image
                  src={image}
                  alt="user_asset"
                  quality={100}
                  width={400}
                  height={300}
                  className="max-h-48 rounded-card object-contain transition-all duration-300 select-none"
                />
              </div>

              <ListAssetForm
                defaultCurrency={defaultCurrency ?? user?.defaultCurrency}
                onSubmit={(values) => {
                  handleListAsset(values);
                  handleClose();
                }}
              />

              <button
                onClick={handleClose}
                className="font-display w-full py-2 text-center text-caption font-semibold tracking-wider text-text-muted uppercase transition-colors hover:text-text-primary"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,

    document.body,
  );
};

export default ListAssetModal;
