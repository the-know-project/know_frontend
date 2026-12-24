import { Button } from "@/src/shared/ui/button";
import { ShoppingCart } from "lucide-react";

interface ExploreCheckoutButtonProps {
  artworkId: string;
}

const ExploreCheckoutButton = ({ artworkId }: ExploreCheckoutButtonProps) => {
  const handleCheckout = () => {
    // TODO: Add logic to handle checkout/add to cart
  };

  return (
    <Button
      onClick={handleCheckout}
      className="w-full cursor-pointer border border-border-subtle bg-transparent p-6 font-bold text-action-surface hover:bg-transparent"
    >
      <ShoppingCart /> Checkout
    </Button>
  );
};

export default ExploreCheckoutButton;
