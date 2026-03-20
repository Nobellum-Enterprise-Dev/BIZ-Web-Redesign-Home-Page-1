import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export const IntroductionSection = (): JSX.Element => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  return (
    <section 
      className="w-full h-[585px] flex items-center justify-center overflow-hidden relative"
    >
      {/* Animated background container */}
      <motion.div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(/figmaAssets/hero-bg.png)`,
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
        animate={prefersReducedMotion ? {} : {
          scale: [1, 1.05, 1],
          y: [0, -10, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Gradient overlays */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 100%),
            linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%),
            linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 35%, rgba(0,0,0,0.55) 65%, rgba(0,0,0,0) 100%)
          `,
        }}
      />

      {/* Content */}
      <div className="flex flex-col w-full max-w-[866px] items-center justify-center gap-[35px] px-4 relative z-10">
        {/* Main heading */}
        <h1 className="self-stretch [font-family:'Inter',Helvetica] font-normal text-white text-7xl text-center tracking-[-2.30px] leading-[72px] whitespace-nowrap">
          Black Innovation Zone
        </h1>

        {/* Description paragraph */}
        <p className="self-stretch [font-family:'Inter',Helvetica] font-light text-gray-300 text-xl text-center tracking-[0] leading-[25px]">
          A vibrant hub where Black entrepreneurs, innovators, and tech leaders
          unite to share ideas, collaborate, and forge impactful connections.
          Our participation in prominent conferences such as Elevate and
          Collision offers an unparalleled opportunity for networking, securing
          funding, and fostering growth.
        </p>

        {/* CTA Button */}
        <Button
          variant="outline"
          className="h-auto w-[232.64px] min-h-[52px] rounded-xl border border-solid border-white bg-transparent text-white [font-family:'Inter',Helvetica] font-medium text-base text-center tracking-[0] leading-normal whitespace-nowrap hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent outline-none px-6 py-[17px]"
        >
          JOIN WEB SUMMIT 2025
        </Button>
      </div>
    </section>
  );
};
