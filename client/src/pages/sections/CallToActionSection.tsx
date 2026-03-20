import { Button } from "@/components/ui/button";

export const CallToActionSection = (): JSX.Element => {
  return (
    <section className="w-full bg-black py-16">
      <div className="max-w-[1190px] mx-auto flex flex-col md:flex-row items-center gap-[100px] px-4">
        {/* Poster Image */}
        <div
          className="flex-shrink-0 w-[482px] h-[550px] rounded-[18px] bg-[url(/figmaAssets/main-poster-png.png)] bg-cover bg-center"
          role="img"
          aria-label="Black Innovation Zone Web Summit Vancouver poster"
        />

        {/* Text Content */}
        <div className="flex flex-col gap-0 w-full max-w-[608px]">
          {/* Upcoming Event Badge */}
          <div className="inline-flex items-center justify-center bg-[#292929] rounded px-2.5 py-1 w-fit mb-[31px]">
            <span className="[font-family:'Inter',Helvetica] font-medium text-[#f1f1f1] text-sm tracking-[0] leading-[normal] whitespace-nowrap">
              UPCOMING EVENT
            </span>
          </div>

          {/* Heading */}
          <h2 className="[font-family:'Inter',Helvetica] font-bold text-white text-5xl tracking-[-1.70px] leading-[48px] mb-[89px]">
            Web Summit Vancouver 2025
          </h2>

          {/* Description */}
          <p className="[font-family:'Inter',Helvetica] font-normal text-gray-300 text-lg tracking-[0] leading-[25px] mb-[37px]">
            Join us this May as we bring Black Innovation to Web Summit
            Vancouver! Experience groundbreaking presentations, networking
            opportunities, and innovative showcases.
          </p>

          {/* Buttons */}
          <div className="flex items-center gap-6">
            <Button className="h-[54px] px-6 rounded-lg bg-[#292929] hover:bg-[#3a3a3a] border-0 [font-family:'Inter',Helvetica] font-medium text-white text-base tracking-[0] leading-[normal] whitespace-nowrap">
              VOLUNTEER NOW
            </Button>

            <Button
              variant="outline"
              className="h-[54px] px-6 rounded-lg bg-transparent border border-solid border-white hover:bg-white/10 [font-family:'Inter',Helvetica] font-medium text-white text-base tracking-[0] leading-[normal] whitespace-nowrap"
            >
              VIEW SCHEDULE
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
