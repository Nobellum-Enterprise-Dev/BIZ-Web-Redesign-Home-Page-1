import { CallToActionSection } from "./sections/CallToActionSection";
import { HeroSection } from "./sections/HeroSection";
import { IntroductionSection } from "./sections/IntroductionSection";
import { NewsletterSubscriptionSection } from "./sections/NewsletterSubscriptionSection";
import { PartnersShowcaseSection } from "./sections/PartnersShowcaseSection";
import { PartnershipCallSection } from "./sections/PartnershipCallSection";
import { ServicesOverviewSection } from "./sections/ServicesOverviewSection";
import { WebSummitEventSection } from "./sections/WebSummitEventSection";

// Partner logo data for the "Meet our partners" row
const partnerLogos = [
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

export const HomePage = (): JSX.Element => {
  return (
    <div className="flex flex-col items-center justify-center relative bg-black w-full">
      <div className="flex flex-col items-center justify-center relative w-full">
        {/* Hero Section */}
        <HeroSection />

        {/* Introduction Section */}
        <IntroductionSection />

        {/* Meet Our Partners Banner */}
        <section className="flex flex-col items-center gap-8 px-0 py-24 relative w-full bg-black">
          <h2 className="w-full font-bold text-[#f9f9f9] text-5xl text-center tracking-[0] leading-[normal]">
            Meet our partners
          </h2>

          {/* Partner logos row — auto-scrolling marquee */}
          <div className="w-full overflow-hidden relative">
            {/* Left fade */}
            <div className="absolute left-0 top-0 h-full w-24 bg-gradient-to-r from-black to-transparent pointer-events-none z-10" />
            {/* Right fade */}
            <div className="absolute right-0 top-0 h-full w-24 bg-gradient-to-l from-black to-transparent pointer-events-none z-10" />
            <div className="flex gap-4 animate-marquee-seamless" style={{ "--duration": "30s" } as React.CSSProperties}>
              {[...partnerLogos, ...partnerLogos].map((logo, index) => (
                <img
                  key={`partner-logo-${index}`}
                  src={logo.src}
                  alt={logo.alt}
                  width={180}
                  height={131}
                  className="rounded-[20px] border border-solid border-[#f9f9f9] flex-shrink-0 object-cover"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Partners Showcase Section — #about */}
        <div id="about" className="w-full"><PartnersShowcaseSection /></div>

        {/* Services Overview Section */}
        <ServicesOverviewSection />

        {/* Call To Action Section — #speakers */}
        <div id="speakers" className="w-full"><CallToActionSection /></div>

        {/* Partnership Call Section — #sponsors */}
        <div id="sponsors" className="w-full"><PartnershipCallSection /></div>

        {/* Web Summit Event Section — #schedule */}
        <div id="schedule" className="w-full"><WebSummitEventSection /></div>

        {/* Newsletter Subscription Section */}
        <NewsletterSubscriptionSection />
      </div>
    </div>
  );
};
