import GridBackground from "@/src/shared/components/grid-background";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/src/shared/ui/accordion";
import { Plus } from "lucide-react";

const questions = [
  {
    id: "getting-started",
    question: "What is Know?",
    answer:
      "Know is an e-commerce platform that empowers African artists by connecting them to a global marketplace. It simplifies showcasing, selling, and shipping artwork internationally while ensuring secure, low-cost transactions through blockchain and logistics integration.",
  },
  {
    id: "artist-payment",
    question: "How do artists get paid?",
    answer:
      "Artists receive payments in USDC (a stablecoin) on Stellar and can easily convert their earnings to local fiat currencies via an Anchor. Withdrawals can be made directly to bank accounts or mobile money wallets, with low fees and real-time transaction updates.",
  },
  {
    id: "buyer-payment",
    question: "Do buyers need to use cryptocurrency?",
    answer:
      "No. Buyers deposit fiat currency (e.g., USD, NGN) through Know’s Anchor integration. This fiat is converted into USDC in the background, enabling a seamless purchase experience without requiring crypto knowledge.",
  },
  {
    id: "safety",
    question: "Is it safe to buy art on Know?",
    answer:
      "Yes. Transactions are secure and transparent, thanks to blockchain integration with Stellar. Additionally, artists are verified, and shipments are tracked in real-time, ensuring a trustworthy experience for buyers.",
  },
  {
    id: "supported-currency",
    question: "What currencies are supported?",
    answer:
      "Fiat deposits in local currencies (such as NGN, USD, EUR) are supported via Link Anchor. These are automatically converted to USDC on the Stellar blockchain for smooth global transactions.",
  },
  {
    id: "delivery-time",
    question: "How long does delivery take?",
    answer:
      "Delivery times depend on the destination and shipping tier selected. However, Know uses FedEx’s international network for reliable and timely delivery, and all shipments include real-time tracking.",
  },
  {
    id: "track-order",
    question: "Can I track my order?",
    answer:
      "Yes. Both artists and buyers receive real-time notifications on shipment status, including tracking links.",
  },
  {
    id: "wallet",
    question: "Do I need a crypto wallet to use Know?",
    answer:
      "No. Know automatically creates a Stellar muxed account for every user. This allows you to send, receive, and track payments securely without needing to manage a traditional crypto wallet.",
  },
];

const Faq = () => {
  return (
    <section
      id="faq"
      className="text-text-primary w-full scroll-mt-16 bg-transparent"
    >
      <GridBackground>
        <div className="page-container section-spacing-compact grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
          <div className="max-w-lg lg:pt-3">
            <p className="font-body text-text-muted mb-5 flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] uppercase sm:text-xs">
              <span className="bg-action-surface h-px w-8" />
              Frequently asked questions
            </p>
            <h2 className="font-heading text-text-primary text-5xl leading-[0.98] font-semibold tracking-[-0.06em] sm:text-6xl lg:text-7xl">
              A little more
              <br />
              <span className="text-text-muted">clarity.</span>
            </h2>
            <p className="font-body text-text-secondary mt-6 max-w-sm text-sm leading-6 sm:text-base sm:leading-7">
              The details that help you feel at home on Know.
            </p>
          </div>

          <Accordion
            className="border-border-subtle w-full border-y"
            transition={{ type: "spring", stiffness: 180, damping: 28 }}
            variants={{
              expanded: { opacity: 1, scale: 1 },
              collapsed: { opacity: 0, scale: 1 },
            }}
          >
            {questions.map((item, index) => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="border-border-subtle border-b py-1 last:border-b-0"
              >
                <AccordionTrigger className="group flex min-h-16 w-full items-center justify-between gap-5 py-4 text-left focus-visible:outline-none">
                  <span className="flex items-start gap-4 sm:items-center sm:gap-5">
                    <span className="font-body text-text-muted mt-1 text-[10px] tracking-[0.12em] tabular-nums sm:mt-0 sm:text-xs">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-heading text-text-primary text-base font-medium tracking-tight sm:text-lg">
                      {item.question}
                    </span>
                  </span>
                  <Plus
                    aria-hidden="true"
                    className="text-text-muted h-5 w-5 shrink-0 transition-transform duration-300 group-data-expanded:rotate-45"
                  />
                </AccordionTrigger>
                <AccordionContent className="origin-top">
                  <p className="font-body text-text-secondary max-w-2xl pb-5 pl-9 text-sm leading-6 sm:pl-11 sm:text-base sm:leading-7">
                    {item.answer}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </GridBackground>
    </section>
  );
};

export default Faq;
