import React from "react";
import { useQuery } from "@tanstack/react-query";

const DEFAULT = {
  badge: "Upcoming Event",
  heading: "Web Summit Vancouver 2025",
  description:
    "Join us this May as we bring Black Innovation to Web Summit Vancouver. Experience groundbreaking presentations, networking opportunities, and innovative showcases.",
  primaryButtonLabel: "Volunteer Now",
  primaryButtonHref: "#",
  secondaryButtonLabel: "View Schedule",
  secondaryButtonHref: "#schedule",
};

export const CallToActionSection = (): React.ReactElement => {
  const { data } = useQuery<typeof DEFAULT>({
    queryKey: ["/api/content/callToAction"],
    staleTime: 30000,
  });

  const content = data ?? DEFAULT;

  return (
    <section data-section="callToAction" className="w-full bg-black py-20">
      <div className="max-w-[1190px] mx-auto flex flex-col md:flex-row items-center gap-16 px-8">
        <div
          className="flex-shrink-0 w-[460px] h-[520px] rounded-2xl bg-[url(/figmaAssets/main-poster-png.png)] bg-cover bg-center border border-white/10"
          role="img"
          aria-label="Black Innovation Zone Web Summit Vancouver poster"
        />

        <div className="flex flex-col gap-0 w-full max-w-[580px]">
          <div className="inline-flex items-center bg-zinc-900 border border-white/10 rounded-full px-4 py-1.5 w-fit mb-8">
            <span
              data-editable="text"
              data-field="badge"
              className="font-semibold text-zinc-300 text-xs tracking-widest uppercase"
            >
              {content.badge}
            </span>
          </div>

          <h2
            data-editable="text"
            data-field="heading"
            className="font-bold text-white text-5xl tracking-tight leading-[1.1] mb-6"
          >
            {content.heading}
          </h2>

          <p
            data-editable="text"
            data-field="description"
            className="font-normal text-zinc-400 text-lg leading-relaxed mb-10"
          >
            {content.description}
          </p>

          <div className="flex items-center gap-4">
            {content.primaryButtonHref ? (
              <a
                href={content.primaryButtonHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center h-[52px] px-8 rounded-full bg-white hover:bg-zinc-200 border-0 font-semibold text-black text-sm tracking-wide uppercase whitespace-nowrap transition-all duration-200"
              >
                {content.primaryButtonLabel}
              </a>
            ) : null}

            {content.secondaryButtonHref ? (
              <a
                href={content.secondaryButtonHref}
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center h-[52px] px-8 rounded-full bg-transparent border border-white/30 hover:bg-white/10 font-semibold text-white text-sm tracking-wide uppercase whitespace-nowrap transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-white/50 cursor-pointer"
              >
                {content.secondaryButtonLabel}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
};
