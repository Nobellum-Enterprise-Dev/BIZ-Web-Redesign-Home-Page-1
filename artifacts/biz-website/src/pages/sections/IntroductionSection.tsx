import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { JoinWebSummitButton } from "@/components/JoinWebSummitButton";

const DEFAULT = {
  heading: "Black Innovation Zone",
  description:
    "A vibrant hub where Black entrepreneurs, innovators, and tech leaders unite to share ideas, collaborate, and forge impactful connections. Our participation in prominent conferences such as Elevate and Collision offers an unparalleled opportunity for networking, securing funding, and fostering growth.",
};

export const IntroductionSection = (): React.ReactElement => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  const { data } = useQuery<typeof DEFAULT>({
    queryKey: ["/api/content/introduction"],
    staleTime: 30000,
  });

  const content = data ?? DEFAULT;

  return (
    <section
      data-section="introduction"
      className="w-full h-[585px] flex items-center justify-center overflow-hidden relative"
    >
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
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 100%),
            linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%),
            linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.2) 35%, rgba(0,0,0,0.2) 65%, rgba(0,0,0,0) 100%)
          `,
        }}
      />
      <div className="flex flex-col w-full max-w-[866px] items-center justify-center gap-[35px] px-4 relative z-10">
        <h1
          data-editable="text"
          data-field="heading"
          className="self-stretch text-white text-7xl tracking-[-2.30px] leading-[72px] whitespace-nowrap font-semibold text-center"
        >
          {content.heading}
        </h1>
        <p
          data-editable="text"
          data-field="description"
          className="self-stretch font-light text-gray-300 text-xl text-center tracking-[0] leading-[25px]"
        >
          {content.description}
        </p>
        <JoinWebSummitButton />
      </div>
    </section>
  );
};
