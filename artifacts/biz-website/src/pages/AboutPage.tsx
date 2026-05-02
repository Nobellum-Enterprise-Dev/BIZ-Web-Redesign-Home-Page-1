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

export const AboutPage = (): JSX.Element => {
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
            Connecting Black entrepreneurs, innovators and tech leaders across Canada and beyond.
          </p>
        </div>
      </section>

      {/* ── Stats Row ────────────────────────────────────────────── */}
      <section className="w-full bg-zinc-950 border-y border-white/5">
        <div className="max-w-5xl mx-auto px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-2 text-center">
              <span className="font-extrabold text-white text-4xl tracking-tight">{stat.value}</span>
              <span className="font-light text-zinc-400 text-sm">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Mission / Vision / Values ────────────────────────────── */}
      <section className="w-full bg-black py-20 px-8">
        <div className="max-w-6xl mx-auto flex flex-col gap-24">

          {/* Mission */}
          <div className="flex flex-col md:flex-row items-center gap-12">
            <img
              src="/figmaAssets/about-section-mission.png"
              alt="Our Mission"
              className="w-full md:w-[480px] h-[320px] object-cover rounded-2xl flex-shrink-0"
            />
            <div className="flex flex-col gap-4">
              <div className="inline-flex items-center bg-zinc-800 rounded px-3 py-1 w-fit">
                <span className="font-semibold text-zinc-200 text-xs tracking-widest uppercase">Mission</span>
              </div>
              <h2 className="font-bold text-white text-4xl tracking-tight leading-tight">
                Forge Pathways for Black Excellence
              </h2>
              <p className="font-light text-zinc-300 text-lg leading-relaxed">
                We exist to create meaningful access, amplify Black voices in tech, and build bridges
                to capital, networks, and opportunity at the world's most influential innovation events.
              </p>
            </div>
          </div>

          {/* Vision */}
          <div className="flex flex-col md:flex-row-reverse items-center gap-12">
            <img
              src="/figmaAssets/about-section-vision.png"
              alt="Our Vision"
              className="w-full md:w-[480px] h-[320px] object-cover rounded-2xl flex-shrink-0"
            />
            <div className="flex flex-col gap-4">
              <div className="inline-flex items-center bg-zinc-800 rounded px-3 py-1 w-fit">
                <span className="font-semibold text-zinc-200 text-xs tracking-widest uppercase">Vision</span>
              </div>
              <h2 className="font-bold text-white text-4xl tracking-tight leading-tight">
                A Thriving Black Innovation Ecosystem
              </h2>
              <p className="font-light text-zinc-300 text-lg leading-relaxed">
                We envision a future where Black innovators are at the forefront of global technology,
                shaping the solutions that define the next decade of human progress.
              </p>
            </div>
          </div>

          {/* Values */}
          <div className="flex flex-col gap-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="inline-flex items-center bg-zinc-800 rounded px-3 py-1 w-fit">
                <span className="font-semibold text-zinc-200 text-xs tracking-widest uppercase">Values</span>
              </div>
              <h2 className="font-bold text-white text-4xl tracking-tight leading-tight">What Drives Us</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <img
                src="/figmaAssets/about-section-values-left.png"
                alt="BIZ community gathering"
                className="w-full h-[280px] object-cover rounded-2xl"
              />
              <img
                src="/figmaAssets/about-section-values-right.png"
                alt="BIZ innovation showcase"
                className="w-full h-[280px] object-cover rounded-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Team / Partner Orgs ──────────────────────────────────── */}
      <section className="w-full bg-zinc-950 py-20 px-8 border-t border-white/5">
        <div className="max-w-6xl mx-auto flex flex-col gap-12">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="inline-flex items-center bg-zinc-800 rounded px-3 py-1 w-fit">
              <span className="font-semibold text-zinc-200 text-xs tracking-widest uppercase">Our Partners</span>
            </div>
            <h2 className="font-bold text-white text-4xl tracking-tight">The Organizations Behind BIZ</h2>
            <p className="font-light text-zinc-400 text-lg max-w-2xl leading-relaxed">
              BIZ is a collaborative initiative brought to life by four leading Black-led organizations
              working together to change the face of tech in Canada.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {teamOrgs.map((org) => (
              <div
                key={org.name}
                className="group flex flex-col rounded-2xl border border-white/10 bg-zinc-900 overflow-hidden transition-all duration-300 hover:border-white/30 hover:bg-zinc-800"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={org.image}
                    alt={org.name}
                    className="w-full h-52 object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col gap-3 p-5">
                  <p className="font-semibold text-white text-sm leading-snug">{org.name}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <a
                      href={org.linkedin}
                      aria-label={`${org.name} LinkedIn`}
                      className="w-6 h-6 flex-shrink-0 rounded-full bg-[#1275b1] flex items-center justify-center hover:opacity-80 transition-opacity"
                    >
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-white">
                        <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
                      </svg>
                    </a>
                    <div className="h-8 w-[110px] flex items-center justify-end">
                      <img
                        src={org.logo}
                        alt={`${org.name} logo`}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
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
