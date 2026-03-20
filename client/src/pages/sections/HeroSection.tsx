import { useState } from "react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "HOME" },
  { label: "ABOUT" },
  { label: "WEB SUMMIT 2025" },
  { label: "PARTNER WITH US" },
  { label: "GET INVOLVED" },
];

export const HeroSection = (): JSX.Element => {
  const [activeNav, setActiveNav] = useState("HOME");

  return (
    <header className="w-full bg-transparent py-4">
      <div className="flex items-center justify-between px-8">
        {/* Logo */}
        <div className="flex items-center flex-shrink-0">
          <img 
            src="/figmaAssets/back-innovation-zone-logo-png.png" 
            alt="Black Innovation Zone logo"
            width={95}
            height={60}
            className="object-cover"
          />
        </div>

        {/* Navigation */}
        <nav className="flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => setActiveNav(link.label)}
              className={`[font-family:'Inter',Helvetica] font-medium text-white text-base tracking-[0] leading-[normal] whitespace-nowrap bg-transparent border-none cursor-pointer hover:opacity-80 transition-opacity focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent outline-none ${
                activeNav === link.label ? "opacity-100" : "opacity-90"
              }`}
            >
              {link.label}
            </button>
          ))}

          {/* Subscribe Button */}
          <Button
            variant="outline"
            className="h-auto bg-transparent border border-solid border-white text-white [font-family:'Inter',Helvetica] font-medium text-base tracking-[0] leading-[normal] whitespace-nowrap hover:bg-white hover:text-black transition-colors px-5 py-2 rounded-lg"
          >
            SUBSCRIBE
          </Button>
        </nav>
      </div>
    </header>
  );
};
