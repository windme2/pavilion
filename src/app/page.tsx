import { Cta } from "@/components/cta";
import { Features } from "@/components/features";
import { Hero } from "@/components/hero";
import { PropertiesSection } from "@/components/properties-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Stats } from "@/components/stats";
import { Testimonials } from "@/components/testimonials";

export default function Home() {
  return (
    <div id="top" className="bg-white">
      <SiteHeader active="home" />
      <main>
        <Hero />
        <Stats />
        <Features />
        <PropertiesSection />
        <Testimonials />
        <Cta />
      </main>
      <SiteFooter />
    </div>
  );
}
