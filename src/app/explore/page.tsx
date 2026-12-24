import { PageGuard } from "@/src/features/auth/guards/OptimizedAuthGuard";
import ExploreContainer from "@/src/features/explore/components/explore-container";

const Page = () => {
  return (
    <PageGuard>
      <section className="page-container flex w-full flex-col">
        <div className="mt-5 flex w-full flex-col gap-section-compact">
          <ExploreContainer enableServerSync={true} />
        </div>
      </section>
    </PageGuard>
  );
};

export default Page;
