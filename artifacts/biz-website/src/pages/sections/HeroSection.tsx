import { Menu } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { JoinWebSummitButton } from "@/components/JoinWebSummitButton";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Gallery", href: "/gallery" },
  { label: "Schedule", href: "/#schedule" },
];

export const HeroSection = (): React.ReactElement => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`w-full py-4 fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-zinc-950/90 backdrop-blur-md shadow-lg"
          : "bg-transparent"
      }`}
    >
      <div className="flex items-center px-6 md:px-12 max-w-7xl mx-auto relative">
        {/* Logo */}
        <Link href="/" className="flex items-center flex-shrink-0">
          <img
            src="/figmaAssets/back-innovation-zone-logo-png.png"
            alt="Black Innovation Zone logo"
            width={64}
            height={40}
            className="object-contain"
          />
        </Link>

        {/* Desktop Navigation — absolutely centered between logo and button */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-8 absolute left-1/2 -translate-x-1/2"
        >
          {navLinks.map((link) => {
            const isActive = location === link.href;
            return (
              <Link
                key={link.label}
                href={link.href}
                data-testid={`nav-link-${link.label.toLowerCase()}`}
                className={`font-light text-sm tracking-wide whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent outline-none rounded ${
                  isActive ? "text-white" : "text-zinc-400 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right side: CTA button (desktop) + mobile menu toggle */}
        <div className="ml-auto flex items-center gap-4">
          <div className="hidden md:block">
            <JoinWebSummitButton />
          </div>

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
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden flex flex-col gap-4 px-6 pt-4 pb-6 bg-zinc-950/95 backdrop-blur-md">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-zinc-400 hover:text-white transition-colors text-sm"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2">
            <JoinWebSummitButton />
          </div>
        </div>
      )}
    </header>
  );
};
