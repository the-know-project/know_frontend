import Nav from "@/src/shared/layout/navbar";
import About from "./components/about";
import Hero from "./components/hero";
import JoinCTA from "./components/joincta";
import FeaturedWorks from "./components/featured-works";
import Faq from "./components/faq";
import Footer from "@/src/shared/layout/footer";

export default function Home() {
  return (
    <>
      <div className="relative">
        <div className="w-full">
          <Nav />
        </div>
        <Hero />
      </div>
      <About />
      <FeaturedWorks />
      <JoinCTA />
      <Faq />
      <Footer />
    </>
  );
}
