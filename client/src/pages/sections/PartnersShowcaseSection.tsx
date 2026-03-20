export const PartnersShowcaseSection = (): JSX.Element => {
  return (
    <section className="flex flex-wrap items-center justify-between gap-0 px-[60px] py-16 self-stretch w-full bg-[#080808]">
      {/* Left: Event photo */}
      <img
        className="flex-1 min-w-[300px] max-w-[480px] grow h-auto object-cover bg-blend-luminosity"
        alt="Black Innovation Zone event"
        src="/figmaAssets/image.png"
      />

      {/* Right: Text content */}
      <div className="flex flex-col flex-1 min-w-[300px] items-start justify-between pl-[60px] pr-0 py-[30px] gap-6">
        {/* Heading */}
        <h2 className="self-stretch [font-family:'Poppins',Helvetica] font-bold text-[#f9f9f9] text-[32px] md:text-[45px] tracking-[0] leading-[1.12]">
          What is the <br />
          Black Innovation Zone?
        </h2>

        {/* Description */}
        <p className="self-stretch [font-family:'Poppins',Helvetica] font-normal text-white text-base md:text-xl tracking-[0] leading-normal">
          The Black Innovation Zone is an exciting collaborative initiative
          spearheaded by the Federation of Black Canadians (FBC) in partnership
          with key allies like Nobellum, the Black Founders Network, and the
          Black Entrepreneur Alliance. Our goal is to forge pathways that
          empower Black entrepreneurs and innovators, fostering growth within
          Canada&apos;s vibrant tech and business ecosystems.
        </p>

        {/* Partnership row */}
        <div className="flex flex-wrap items-center gap-4 self-stretch w-full">
          <span className="[font-family:'Poppins',Helvetica] font-bold text-white text-base tracking-[0] leading-normal whitespace-nowrap">
            In Partnership with
          </span>
          <div
            className="flex-1 min-w-[200px] h-[106px] bg-[url(/figmaAssets/biz-main-logos-png.png)] bg-contain bg-no-repeat bg-left-center"
            style={{ backgroundPosition: "0% 50%" }}
          />
        </div>
      </div>
    </section>
  );
};
