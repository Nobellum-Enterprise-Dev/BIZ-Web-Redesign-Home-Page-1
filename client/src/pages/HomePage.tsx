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
  { src: "..//figmaAssets/google.png", alt: "Partner 1" },
  { src: "..//figmaAssets/google-1.png", alt: "Partner 2" },
  { src: "..//figmaAssets/google-2.png", alt: "Partner 3" },
  { src: "..//figmaAssets/google-3.png", alt: "Partner 4" },
  { src: "..//figmaAssets/google-4.png", alt: "Partner 5" },
  { src: "..//figmaAssets/google-5.png", alt: "Partner 6" },
  { src: "..//figmaAssets/google-6.png", alt: "Partner 7" },
  { src: "..//figmaAssets/google-7.png", alt: "Partner 8" },
  { src: "..//figmaAssets/google-8.png", alt: "Partner 9" },
];

export const HomePage = (): JSX.Element => {
  return (
    <div className="flex flex-col items-center justify-center relative bg-black border-2 border-solid border-[#ced4da] w-full">
      <div className="flex flex-col items-center justify-center relative w-full">
        {/* Hero Section */}
        <HeroSection />

        {/* Introduction Section */}
        <IntroductionSection />

        {/* Meet Our Partners Banner */}
        <section className="flex flex-col items-center gap-8 px-0 py-24 relative w-full bg-black">
          <h2 className="w-full [font-family:'Poppins',Helvetica] font-bold text-[#f9f9f9] text-5xl text-center tracking-[0] leading-[normal]">
            Meet our partners
          </h2>

          {/* Partner logos row — horizontally scrollable */}
          <div className="w-full overflow-x-auto">
            <div className="flex flex-row gap-4 px-4 min-w-max">
              {partnerLogos.map((logo, index) => (
                <div
                  key={`partner-logo-${index}`}
                  className="w-[180px] h-[131px] rounded-[20px] border border-solid border-[#f9f9f9] flex-shrink-0"
                  style={{
                    background: `url(${logo.src}) 50% 50% / cover`,
                  }}
                  role="img"
                  aria-label={logo.alt}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Partners Showcase Section */}
        <PartnersShowcaseSection />

        {/* Services Overview Section */}
        <ServicesOverviewSection />

        {/* Call To Action Section */}
        <CallToActionSection />

        {/* Partnership Call Section */}
        <PartnershipCallSection />

        {/* Web Summit Event Section */}
        <WebSummitEventSection />

        {/* Newsletter Subscription Section */}
        <NewsletterSubscriptionSection />
      </div>
    </div>
  );
};
