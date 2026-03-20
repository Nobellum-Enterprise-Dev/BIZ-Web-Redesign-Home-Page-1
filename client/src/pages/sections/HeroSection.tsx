import { Menu } from "lucide-react";
import { useState } from "react";

const navLinks = [
  { label: "About" },
  { label: "Speakers" },
  { label: "Schedule" },
  { label: "Sponsors" },
];

export const HeroSection = (): JSX.Element => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="w-full bg-transparent py-4 relative z-20">
      <div className="flex items-center justify-between px-6 md:px-12 max-w-7xl mx-auto">
        {/* Logo */}
        <div className="flex items-center flex-shrink-0">
          <img
            src="/figmaAssets/back-innovation-zone-logo-png.png"
            alt="Black Innovation Zone logo"
            width={64}
            height={40}
            className="object-contain"
          />
        </div>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={`#${link.label.toLowerCase()}`}
              data-testid={`nav-link-${link.label.toLowerCase()}`}
              className="font-light text-zinc-400 text-sm tracking-wide whitespace-nowrap hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent outline-none rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden text-zinc-400 hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-white outline-none rounded"
          aria-label="Open menu"
          data-testid="button-mobile-menu"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden flex flex-col gap-4 px-6 pt-4 pb-6">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={`#${link.label.toLowerCase()}`}
              className="text-zinc-400 hover:text-white transition-colors text-sm"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
};
