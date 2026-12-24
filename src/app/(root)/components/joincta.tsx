import { TitleText } from "@/src/shared/layout/header";
import Image from "next/image";
import JoinCtaForm from "./joincta.form";

export default function JoinCTA() {
  return (
    <section
      id="community"
      className="relative overflow-hidden bg-gradient-to-br from-[#0a0f3c] to-[#08104d] px-page-gutter py-20 text-white"
    >
      <div className="pointer-events-none absolute top-0 right-0 bottom-0 flex w-full max-w-[500px] justify-end pr-10">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="ml-3">
            <Image
              src="/Vector 1.png"
              alt="Vector"
              width={100}
              height={400}
              className="h-full object-contain"
            />
          </div>
        ))}
      </div>

      <TitleText textStyles={`flex flex-col w-full items-start`}>
        <div className="relative z-10 max-w-3xl gap-5">
          <p className="font-bebas mb-2 text-lg text-neutral-300 uppercase">
            Stay updated
          </p>
          <h2 className="font-heading text-heading-2 mb-6 max-w-prose font-bold tracking-wide capitalize">
            Be the first to know about our latest releases, exclusive offers,
            and exciting events.
          </h2>
          <JoinCtaForm />
        </div>
      </TitleText>
    </section>
  );
}
