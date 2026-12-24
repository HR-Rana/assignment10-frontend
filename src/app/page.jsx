import Hero from "@/components/home/Hero";
import PopularCategories from "@/components/home/PopularCategories";
import FeaturedListings from "@/components/home/FeaturedListings";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChoose from "@/components/home/WhyChoose";
import Testimonials from "@/components/home/Testimonials";
import CtaBanner from "@/components/home/CtaBanner";

export default function HomePage() {
  return (
    <>
      <Hero />
      <PopularCategories />
      <FeaturedListings />
      <HowItWorks />
      <WhyChoose />
      <Testimonials />
      <CtaBanner />
    </>
  );
}
