import React from "react";
import { useQuery } from "@tanstack/react-query";
import { CallToActionSection } from "./sections/CallToActionSection";
import { HeroSection } from "./sections/HeroSection";
import { IntroductionSection } from "./sections/IntroductionSection";
import { NewsletterSubscriptionSection } from "./sections/NewsletterSubscriptionSection";
import { PartnersShowcaseSection } from "./sections/PartnersShowcaseSection";
import { PartnershipCallSection } from "./sections/PartnershipCallSection";
import { ServicesOverviewSection } from "./sections/ServicesOverviewSection";
import { WebSummitEventSection } from "./sections/WebSummitEventSection";
import { CustomBlocksSection } from "./sections/CustomBlocksSection";

type PartnerLogo = { src: string; alt: string };
type PartnerLogosContent = { heading: string; logos: PartnerLogo[] };

const FALLBACK_LOGOS: PartnerLogo[] = [
  { src: "/figmaAssets/google.png", alt: "Google logo" },
  { src: "/figmaAssets/google-1.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-2.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-3.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-4.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-5.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-6.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-7.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-8.png", alt: "Google partner logo" },
];

function PartnerLogosBanner() {
  const { data } = useQuery<PartnerLogosContent>({
    queryKey: ["/api/content/partnerLogos"],
    staleTime: 30000,
  });

  const heading = data?.heading ?? "Meet our partners";
  const logos = data?.logos && data.logos.length > 0 ? data.logos : FALLBACK_LOGOS;

  return (
    <section data-section="partnerLogos" className="flex flex-col items-center gap-8 px-0 py-24 relative w-full bg-black">
      <h2 data-editable="text" data-field="heading" className="w-full font-bold text-[#f9f9f9] text-5xl text-center tracking-[0] leading-[normal]">
        {heading}
      </h2>
      <div className="w-full overflow-hidden relative">
        <div className="absolute left-0 top-0 h-full w-24 bg-gradient-to-r from-black to-transparent pointer-events-none z-10" />
        <div className="absolute right-0 top-0 h-full w-24 bg-gradient-to-l from-black to-transparent pointer-events-none z-10" />
        <div className="flex gap-4 animate-marquee-seamless" style={{ "--duration": "30s" } as React.CSSProperties}>
          {[...logos, ...logos].map((logo, index) => (
            <img
              key={`partner-logo-${index}`}
              src={logo.src}
              alt={logo.alt}
              width={180}
              height={131}
              className="rounded-2xl border border-solid border-white/20 flex-shrink-0 object-cover"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export const HomePage = (): React.ReactElement => {
  return (
    <div className="flex flex-col items-center justify-center relative bg-black w-full">
      <div className="flex flex-col items-center justify-center relative w-full">
        {/* Blocks inserted before all sections (afterSection=null) */}
        <CustomBlocksSection afterSection={null} />

        {/* Hero Section */}
        <div data-section="hero" className="w-full">
          <HeroSection />
        </div>
        <CustomBlocksSection afterSection="hero" />

        {/* Introduction Section */}
        <IntroductionSection />
        <CustomBlocksSection afterSection="introduction" />

        {/* Meet Our Partners Banner — DB-backed */}
        <PartnerLogosBanner />
        <CustomBlocksSection afterSection="partnerLogos" />

        {/* Partners Showcase Section — #about */}
        <div id="about" className="w-full"><PartnersShowcaseSection /></div>
        <CustomBlocksSection afterSection="partnersShowcase" />

        {/* Services Overview Section */}
        <ServicesOverviewSection />
        <CustomBlocksSection afterSection="servicesOverview" />

        {/* Call To Action Section — #speakers */}
        <div id="speakers" className="w-full"><CallToActionSection /></div>
        <CustomBlocksSection afterSection="callToAction" />

        {/* Partnership Call Section — #sponsors */}
        <div id="sponsors" className="w-full"><PartnershipCallSection /></div>
        <CustomBlocksSection afterSection="partnershipCall" />

        {/* Web Summit Event Section — #schedule */}
        <div id="schedule" className="w-full"><WebSummitEventSection /></div>
        <CustomBlocksSection afterSection="webSummitEvent" />

        {/* Newsletter Subscription Section */}
        <NewsletterSubscriptionSection />
      </div>
    </div>
  );
};
