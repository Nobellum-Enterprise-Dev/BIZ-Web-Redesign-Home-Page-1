import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

export const WebSummitEventSection = (): JSX.Element => {
  const [email, setEmail] = useState("");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  return (
    <section className="flex flex-col items-center w-full px-[50px] py-[60px]">
      <div className="relative flex flex-col w-full items-center justify-center gap-2.5 px-8 py-16 rounded-[18px] border-2 border-solid border-gray-700 min-h-[486px] overflow-hidden">

        {/* BIZ motion background */}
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

        {/* Gradient overlay */}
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
        <div className="relative z-10 flex flex-col w-full max-w-[672px] items-center justify-center gap-7">
          {/* Heading */}
          <h2 className="self-stretch font-bold text-white text-4xl text-center tracking-[-1.40px] leading-9 whitespace-nowrap">
            Stay in The Zone
          </h2>

          {/* Subtitle */}
          <p className="self-stretch font-normal text-gray-300 text-lg text-center tracking-[0] leading-[1.5]">
            Get exclusive updates, success stories, and early access to our
            events right in your inbox.
          </p>

          {/* Email input + button row */}
          <div className="flex items-center justify-center gap-4 w-full">
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-[254px] h-[54px] bg-white rounded-lg border border-solid border-gray-200 font-normal text-[#adaebc] text-lg tracking-[0] leading-7 placeholder:text-[#adaebc] placeholder:text-lg"
            />

            <Button
              className="w-32 h-[54px] rounded-lg bg-[#6C63FF] hover:bg-[#5b54d6] border-0 font-medium text-white text-base text-center tracking-[0] leading-normal whitespace-nowrap"
              onClick={() => {}}
            >
              JOIN NOW
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
