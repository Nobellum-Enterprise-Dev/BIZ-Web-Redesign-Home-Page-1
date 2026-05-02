import React from "react";
import { ArrowRight, BadgeCheck, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AccessibilityFirst() {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-[#080808] text-white font-sans selection:bg-[#FACC15] selection:text-black flex flex-col relative overflow-hidden">
      {/* Background Image with heavy dark overlay for extreme contrast */}
      <div 
        className="absolute inset-0 z-0 opacity-40"
        aria-hidden="true"
      >
        <img 
          src="/__mockup/images/hero-bg.png" 
          alt="" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#080808]/90 via-[#080808]/80 to-[#080808]" />
      </div>

      {/* 1. Skip Link - essential for keyboard accessibility */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-4 focus:left-4 focus:px-6 focus:py-4 focus:bg-[#FACC15] focus:text-[#080808] focus:font-bold focus:rounded-md focus:outline-none focus:ring-4 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#080808] transition-all"
      >
        Skip to main content
      </a>

      {/* 2. Semantic Navigation */}
      <header className="relative z-10 w-full border-b border-white/20 bg-[#080808]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-24 flex items-center justify-between">
          
          <a 
            href="/" 
            className="flex items-center gap-4 group rounded-md outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080808]"
            aria-label="Black Innovation Zone Home"
          >
            <img 
              src="/__mockup/images/biz-logo.png" 
              alt="Black Innovation Zone Logo" 
              className="h-12 w-auto"
            />
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-8">
            <ul className="flex items-center gap-8 m-0 p-0 list-none">
              <li>
                <a 
                  href="/about" 
                  className="text-[18px] font-medium text-white hover:text-[#FACC15] hover:underline underline-offset-8 decoration-2 rounded-md outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080808] transition-all py-2 px-1"
                >
                  About Us
                </a>
              </li>
              <li>
                <a 
                  href="/events" 
                  className="text-[18px] font-medium text-[#FACC15] underline underline-offset-8 decoration-2 rounded-md outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080808] transition-all py-2 px-1"
                  aria-current="page"
                >
                  Events
                </a>
              </li>
              <li>
                <a 
                  href="/partners" 
                  className="text-[18px] font-medium text-white hover:text-[#FACC15] hover:underline underline-offset-8 decoration-2 rounded-md outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080808] transition-all py-2 px-1"
                >
                  Partners
                </a>
              </li>
            </ul>
            <Button 
              className="bg-white text-[#080808] hover:bg-gray-200 text-[18px] font-bold h-14 px-8 rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080808] border-2 border-transparent"
            >
              Get Involved
            </Button>
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="lg:hidden p-3 rounded-md border-2 border-white text-white hover:bg-white hover:text-[#080808] outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080808] transition-colors"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={28} aria-hidden="true" /> : <Menu size={28} aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile Navigation Panel */}
        {isMenuOpen && (
          <nav 
            id="mobile-menu" 
            aria-label="Mobile Navigation"
            className="lg:hidden absolute top-full left-0 w-full bg-[#080808] border-b border-white/20 p-6"
          >
            <ul className="flex flex-col gap-6 m-0 p-0 list-none">
              <li>
                <a 
                  href="/about" 
                  className="block text-[20px] font-medium text-white hover:text-[#FACC15] rounded-md outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] p-2"
                >
                  About Us
                </a>
              </li>
              <li>
                <a 
                  href="/events" 
                  className="block text-[20px] font-medium text-[#FACC15] underline underline-offset-8 decoration-2 rounded-md outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] p-2"
                  aria-current="page"
                >
                  Events
                </a>
              </li>
              <li>
                <a 
                  href="/partners" 
                  className="block text-[20px] font-medium text-white hover:text-[#FACC15] rounded-md outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] p-2"
                >
                  Partners
                </a>
              </li>
              <li className="pt-4 border-t border-white/20">
                <Button 
                  className="w-full bg-white text-[#080808] hover:bg-gray-200 text-[20px] font-bold h-14 rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080808]"
                >
                  Get Involved
                </Button>
              </li>
            </ul>
          </nav>
        )}
      </header>

      {/* 3. Main Landmark */}
      <main id="main-content" className="relative z-10 flex-1 flex flex-col justify-center max-w-7xl mx-auto w-full px-6 lg:px-8 py-20 lg:py-32">
        <div className="max-w-4xl flex flex-col items-start gap-8">
          
          {/* Accessibility Indicator */}
          <div 
            className="flex items-center gap-3 bg-[#080808] border-2 border-white px-5 py-3 rounded-full shadow-[4px_4px_0px_0px_#FFFFFF]"
            role="status"
            aria-label="Design Mode"
          >
            <BadgeCheck className="text-[#FACC15] w-6 h-6" aria-hidden="true" />
            <span className="text-[18px] font-bold tracking-wide text-white uppercase">
              Accessibility First Design
            </span>
          </div>

          <div className="flex flex-col gap-6">
            <h1 className="text-[64px] leading-[1.1] md:text-[80px] lg:text-[96px] font-extrabold tracking-tight text-white drop-shadow-md">
              Empowering Black <br className="hidden md:block"/>
              Innovation
            </h1>
            
            <p className="text-[22px] md:text-[24px] lg:text-[28px] leading-[1.7] text-[#E5E7EB] max-w-3xl drop-shadow-sm font-medium">
              Join the premier hub for Black entrepreneurs, investors, and technologists at Web Summit 2025. 
              Connect, build, and scale your vision in a space designed for extreme clarity and inclusion.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-6 mt-6 w-full sm:w-auto">
            <Button 
              className="bg-[#FACC15] text-[#080808] hover:bg-[#EAB308] text-[22px] font-bold h-16 px-10 rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#080808] transition-all flex items-center justify-center gap-3"
              aria-label="Register for Web Summit 2025"
            >
              Register Now
              <ArrowRight className="w-6 h-6" aria-hidden="true" />
            </Button>
            
            <Button 
              variant="outline"
              className="bg-transparent border-[3px] border-white text-white hover:bg-white hover:text-[#080808] text-[22px] font-bold h-16 px-10 rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080808] transition-all"
            >
              View Schedule
            </Button>
          </div>
          
          <div className="mt-12 flex items-center gap-4">
            <div className="flex -space-x-4" aria-hidden="true">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-14 h-14 rounded-full border-[3px] border-[#080808] bg-gray-300 overflow-hidden">
                  <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <p className="text-[20px] font-medium text-[#E5E7EB]">
              Join <strong className="text-white font-bold">500+</strong> innovators already registered
            </p>
          </div>

        </div>
      </main>

    </div>
  );
}
