import React from "react";
import { useQuery } from "@tanstack/react-query";

const DEFAULT = {
  heading: "What is the Black Innovation Zone?",
  description:
    "The Black Innovation Zone is an exciting collaborative initiative spearheaded by the Federation of Black Canadians (FBC) in partnership with key allies like Nobellum, the Black Founders Network, and the Black Entrepreneur Alliance. Our goal is to forge pathways that empower Black entrepreneurs and innovators, fostering growth within Canada's vibrant tech and business ecosystems.",
  partnershipLabel: "In Partnership with",
};

export const PartnersShowcaseSection = (): React.ReactElement => {
  const { data } = useQuery<typeof DEFAULT>({
    queryKey: ["/api/content/partnersShowcase"],
    staleTime: 30000,
  });

  const content = data ?? DEFAULT;

  return (
    <section
      data-section="partnersShowcase"
      className="flex flex-wrap items-center justify-between gap-0 px-[60px] py-16 self-stretch w-full bg-[#080808]"
    >
      <img
        className="flex-1 min-w-[300px] max-w-[480px] grow h-auto object-cover bg-blend-luminosity"
        alt="Black Innovation Zone event"
        src="/figmaAssets/image.png"
        width={480}
        height={360}
      />

      <div className="flex flex-col flex-1 min-w-[300px] items-start justify-between pl-[60px] pr-0 py-[30px] gap-6">
        <h2
          data-editable="text"
          data-field="heading"
          className="self-stretch font-bold text-[#f9f9f9] text-[32px] md:text-[45px] tracking-[0] leading-[1.12]"
        >
          {content.heading}
        </h2>

        <p
          data-editable="text"
          data-field="description"
          className="self-stretch font-normal text-white text-base md:text-xl tracking-[0] leading-normal"
        >
          {content.description}
        </p>

        <div className="flex flex-wrap items-center gap-4 self-stretch w-full">
          <span
            data-editable="text"
            data-field="partnershipLabel"
            className="font-bold text-white text-base tracking-[0] leading-normal whitespace-nowrap"
          >
            {content.partnershipLabel}
          </span>
          <img
            src="/figmaAssets/biz-main-logos-png.png"
            alt="Black Innovation Zone partners"
            width={400}
            height={106}
            className="flex-1 min-w-[200px] h-[106px] object-contain"
          />
        </div>
      </div>
    </section>
  );
};
