import { Button } from "@/components/ui/button";

export const CallToActionSection = (): JSX.Element => {
  return (
    <section className="w-full bg-black py-20">
      <div className="max-w-[1190px] mx-auto flex flex-col md:flex-row items-center gap-16 px-8">
        {/* Poster Image */}
        <div
          className="flex-shrink-0 w-[460px] h-[520px] rounded-2xl bg-[url(/figmaAssets/main-poster-png.png)] bg-cover bg-center border border-white/10"
          role="img"
          aria-label="Black Innovation Zone Web Summit Vancouver poster"
        />

        {/* Text Content */}
        <div className="flex flex-col gap-0 w-full max-w-[580px]">
          {/* Upcoming Event Badge */}
          <div className="inline-flex items-center bg-zinc-900 border border-white/10 rounded-full px-4 py-1.5 w-fit mb-8">
            <span className="font-semibold text-zinc-300 text-xs tracking-widest uppercase">
              Upcoming Event
            </span>
          </div>

          {/* Heading */}
          <h2 className="font-bold text-white text-5xl tracking-tight leading-[1.1] mb-6">
            Web Summit Vancouver 2025
          </h2>

          {/* Description */}
          <p className="font-normal text-zinc-400 text-lg leading-relaxed mb-10">
            Join us this May as we bring Black Innovation to Web Summit
            Vancouver. Experience groundbreaking presentations, networking
            opportunities, and innovative showcases.
          </p>

          {/* Buttons */}
          <div className="flex items-center gap-4">
            <Button className="h-[52px] px-8 rounded-full bg-white hover:bg-zinc-200 border-0 font-semibold text-black text-sm tracking-wide uppercase whitespace-nowrap transition-all duration-200">
              Volunteer Now
            </Button>

            <button
              className="h-[52px] px-8 rounded-full bg-transparent border border-white/30 hover:bg-white/10 font-semibold text-white text-sm tracking-wide uppercase whitespace-nowrap transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-white/50 cursor-pointer"
            >
              View Schedule
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
