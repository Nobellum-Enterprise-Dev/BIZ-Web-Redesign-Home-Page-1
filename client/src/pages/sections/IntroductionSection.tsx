import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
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
    <section className="w-full flex items-center justify-center overflow-hidden relative min-h-[calc(100vh-72px)]">
      {/* Animated background */}
      <motion.div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(/figmaAssets/hero-bg.png)`,
          backgroundPosition: "center",
          backgroundSize: "cover",
          opacity: 0.3,
          mixBlendMode: "screen",
        }}
        animate={prefersReducedMotion ? {} : {
          scale: [1.05, 1.1, 1.05],
          x: [0, -8, 0],
          y: [0, -8, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Gradient overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            linear-gradient(180deg, rgba(10,10,10,0.8) 0%, rgba(10,10,10,0.9) 60%, #0a0a0a 100%),
            linear-gradient(180deg, #0a0a0a 0%, rgba(10,10,10,0) 20%)
          `,
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-5xl mx-auto">

        {/* Eyebrow label */}
        <div
          data-testid="text-eyebrow-label"
          className="mb-8 inline-flex items-center rounded-full border border-[#6C63FF]/30 bg-[#6C63FF]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#6C63FF] backdrop-blur-sm"
        >
          <span className="relative flex h-2 w-2 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6C63FF] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6C63FF]" />
          </span>
          Black Innovation Zone @ Web Summit 2025
        </div>

        {/* Headline */}
        <h1
          data-testid="text-hero-headline"
          className="mb-6 font-bold tracking-tight leading-[1.1] text-6xl md:text-8xl lg:text-[96px]"
          style={{
            background: "linear-gradient(180deg, #ffffff 0%, rgba(255,255,255,0.7) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Where Black<br className="hidden md:block" /> Innovation Thrives
        </h1>

        {/* Subheadline */}
        <p
          data-testid="text-hero-subheadline"
          className="mb-12 max-w-2xl text-xl font-light leading-relaxed text-zinc-400 md:text-[22px]"
        >
          The premier hub for Black entrepreneurs, investors, and technologists
          to connect, build, and scale at the world's biggest tech conference.
        </p>

        {/* CTA Button */}
        <Button
          data-testid="button-join-web-summit"
          className="group h-16 w-full max-w-[320px] rounded-full bg-[#6C63FF] px-8 text-lg font-medium text-white hover:bg-[#5b54d6] hover:scale-105 transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
          Join Web Summit 2025
          <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Button>
      </div>
    </section>
  );
};
