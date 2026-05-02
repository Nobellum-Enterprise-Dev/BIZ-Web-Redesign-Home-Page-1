import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { HeroSection } from "./sections/HeroSection";
import { NewsletterSubscriptionSection } from "./sections/NewsletterSubscriptionSection";

const stats = [
  { value: "500+", label: "Entrepreneurs Supported" },
  { value: "50+", label: "Global Partners" },
  { value: "20+", label: "Tech Events" },
  { value: "$2M+", label: "In Funding Secured" },
];

const teamOrgs = [
  {
    name: "Nobellum",
    image: "/figmaAssets/about-team-nobellum.png",
    logo: "/figmaAssets/about-logo-nobellum.png",
    linkedin: "#",
  },
  {
    name: "BEA — Black Entrepreneurship Alliance",
    image: "/figmaAssets/about-team-bea.png",
    logo: "/figmaAssets/about-logo-bea.png",
    linkedin: "#",
  },
  {
    name: "FBC — Federation of Black Canadians",
    image: "/figmaAssets/about-team-fbc.png",
    logo: "/figmaAssets/about-logo-fbc.png",
    linkedin: "#",
  },
  {
    name: "BFN — Black Founders Network",
    image: "/figmaAssets/about-team-bfn.png",
    logo: "/figmaAssets/about-logo-fbc.png",
    linkedin: "#",
  },
];

const partnerLogos = [
  { src: "/figmaAssets/google.png", alt: "Google logo" },
  { src: "/figmaAssets/google-1.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-2.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-3.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-4.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-5.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-6.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-7.png", alt: "Google partner logo" },
  { src: "/figmaAssets/google-8.png", alt: "Google partner logo" },
];

export const AboutPage = (): React.ReactElement => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  return (
    <div className="flex flex-col w-full bg-black min-h-screen">
      {/* Nav */}
      <HeroSection />

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative w-full h-[585px] flex items-center justify-center overflow-hidden">
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage: "url(/figmaAssets/hero-bg.png)",
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
          animate={prefersReducedMotion ? {} : { scale: [1, 1.05, 1], y: [0, -10, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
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
        <div className="relative z-10 flex flex-col items-center text-center px-6 gap-8 max-w-3xl mx-auto">
          <div className="inline-flex items-center bg-zinc-800 rounded px-3 py-1">
            <span className="font-semibold text-zinc-200 text-xs tracking-widest uppercase">
              Our Story
            </span>
          </div>
          <h1 className="font-extrabold text-white text-6xl md:text-[60px] tracking-[-2px] leading-[1.1]">
            Empowering Black Innovation
          </h1>
          <p className="font-light text-zinc-300 text-xl leading-[1.6] max-w-2xl">
            A coalition of Black-led organizations working together to foster access and
            opportunities for Black entrepreneurs, investors, and professionals throughout Canada.
          </p>
        </div>
      </section>

      {/* ── Impact Stats ─────────────────────────────────────────── */}
      <section className="w-full bg-[#0a0a0c] py-20 px-8">
        <div className="max-w-[1280px] mx-auto flex flex-col items-center gap-12">
          <h2 className="font-bold text-white text-4xl tracking-tight">Our Impact</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center justify-center gap-3 rounded-lg border border-white/10 bg-transparent py-10 text-center"
              >
                <span className="font-bold text-white text-5xl tracking-tight">{stat.value}</span>
                <span className="text-zinc-400 text-base">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Our Mission ──────────────────────────────────────────── */}
      <section className="w-full bg-[#0d0d0d] px-16 py-10">
        <div className="max-w-[1280px] mx-auto flex flex-wrap gap-6 items-stretch">
          <div className="flex-1 min-w-[340px] bg-[#171717] rounded-[40px] p-12 flex flex-col gap-8 justify-center">
            <h2 className="font-semibold text-[#e5e5e5] text-6xl leading-none">Our Mission</h2>
            <p className="text-white/50 text-xl leading-relaxed">
              To empower Black founders, investors, and professionals by breaking barriers and
              opening doors to spaces where Black representation is lacking.
            </p>
          </div>
          <div className="flex-1 min-w-[340px] min-h-[340px] rounded-[40px] overflow-hidden">
            <img
              src="/figmaAssets/about-section-mission.png"
              alt="Our Mission — Black Innovation Zone event"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* ── Our Vision ───────────────────────────────────────────── */}
      <section className="w-full bg-[#0d0d0d] px-16 py-10 border-t border-white/5">
        <div className="max-w-[1280px] mx-auto flex flex-wrap gap-6 items-stretch">
          <div className="flex-1 min-w-[340px] min-h-[340px] rounded-[40px] overflow-hidden">
            <img
              src="/figmaAssets/about-section-vision.png"
              alt="Our Vision — Black innovators leading"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-[340px] bg-[#171717] rounded-[40px] p-12 flex flex-col gap-8 justify-center">
            <h2 className="font-semibold text-[#e5e5e5] text-6xl leading-none">Our Vision</h2>
            <p className="text-white/50 text-xl leading-relaxed">
              To see Black innovators leading in spaces where they have historically been excluded,
              driving change, and contributing to globally recognized solutions.
            </p>
          </div>
        </div>
      </section>

      {/* ── Our Values ───────────────────────────────────────────── */}
      <section className="w-full bg-[#0d0d0d] px-16 py-10 border-t border-white/5">
        <div className="max-w-[1280px] mx-auto flex flex-wrap gap-6 items-stretch">
          <div className="flex-1 min-w-[260px] min-h-[340px] rounded-[20px] overflow-hidden">
            <img
              src="/figmaAssets/about-section-values-left.png"
              alt="Black Innovation Zone community"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-[320px] bg-[#171717] rounded-[20px] p-12 flex flex-col gap-8 items-center justify-center text-center">
            <h2 className="font-semibold text-[#e5e5e5] text-6xl leading-none">Our Values</h2>
            <p className="text-[rgba(229,231,235,0.5)] text-xl leading-relaxed">
              We advocate for inclusivity, empowerment, collaboration, and excellence. Our community
              uplifts Black innovators by providing resources, networks, and opportunities for growth.
            </p>
          </div>
          <div className="flex-1 min-w-[260px] min-h-[340px] rounded-[20px] overflow-hidden">
            <img
              src="/figmaAssets/about-section-values-right.png"
              alt="Black Innovation Zone innovation"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* ── BIZ Team ─────────────────────────────────────────────── */}
      <section className="w-full bg-black px-4 sm:px-8 lg:px-20 py-14">
        <div className="max-w-[1280px] mx-auto flex flex-col gap-8 items-center">
          <h2 className="font-bold text-white text-4xl tracking-tight text-center">BIZ Team</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
            {teamOrgs.map((org) => (
              <div
                key={org.name}
                className="flex flex-col rounded-[18px] border border-white/10 p-4 bg-transparent hover:border-white/25 transition-colors"
              >
                <div className="w-full aspect-square rounded-xl overflow-hidden mb-4">
                  <img
                    src={org.image}
                    alt={org.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="font-bold text-white text-sm leading-snug mb-4 flex-1">{org.name}</p>
                <div className="flex items-center justify-between mt-auto">
                  {/* LinkedIn icon — fixed size */}
                  <a
                    href={org.linkedin}
                    aria-label={`${org.name} LinkedIn`}
                    className="w-6 h-6 flex-shrink-0 rounded-full bg-[#1275b1] flex items-center justify-center hover:opacity-80 transition-opacity"
                  >
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-white">
                      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
                    </svg>
                  </a>
                  {/* Org logo — fixed height container so all logos align */}
                  <div className="h-8 w-[110px] flex items-center justify-end">
                    <img
                      src={org.logo}
                      alt={`${org.name} logo`}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Partners Marquee ─────────────────────────────────────── */}
      <section className="flex flex-col items-center gap-8 px-0 py-24 w-full bg-black border-t border-white/5">
        <h2 className="w-full font-bold text-[#f9f9f9] text-5xl text-center">Meet our partners</h2>
        <div className="w-full overflow-hidden relative">
          <div className="absolute left-0 top-0 h-full w-24 bg-gradient-to-r from-black to-transparent pointer-events-none z-10" />
          <div className="absolute right-0 top-0 h-full w-24 bg-gradient-to-l from-black to-transparent pointer-events-none z-10" />
          <div
            className="flex gap-4 animate-marquee-seamless"
            style={{ "--duration": "30s" } as React.CSSProperties}
          >
            {[...partnerLogos, ...partnerLogos].map((logo, index) => (
              <img
                key={`partner-logo-${index}`}
                src={logo.src}
                alt={logo.alt}
                width={180}
                height={131}
                className="rounded-2xl border border-solid border-white/20 flex-shrink-0 object-cover"
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <NewsletterSubscriptionSection />
    </div>
  );
};
