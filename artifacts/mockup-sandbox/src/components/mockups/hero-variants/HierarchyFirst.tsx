import React from "react";
import { ArrowRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HierarchyFirst() {
  return (
    <div className="relative min-h-screen bg-[#0a0a0a] text-white overflow-hidden font-sans selection:bg-[#6C63FF] selection:text-white">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-screen animate-bg-pan"
          style={{ backgroundImage: 'url("/__mockup/images/hero-bg.png")' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/80 via-[#0a0a0a]/90 to-[#0a0a0a]" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 md:px-12 md:py-6 max-w-7xl mx-auto">
        <div className="flex items-center">
          <img 
            src="/__mockup/images/biz-logo.png" 
            alt="Black Innovation Zone Logo" 
            className="h-10 w-auto"
            onError={(e) => {
              // Fallback if image not copied
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling?.classList.remove('hidden');
            }}
          />
          <span className="hidden text-xl font-bold tracking-tight">BIZ</span>
        </div>
        
        <div className="hidden md:flex items-center space-x-8 text-sm font-light text-zinc-400">
          <a href="#" className="hover:text-white transition-colors">About</a>
          <a href="#" className="hover:text-white transition-colors">Speakers</a>
          <a href="#" className="hover:text-white transition-colors">Schedule</a>
          <a href="#" className="hover:text-white transition-colors">Sponsors</a>
        </div>

        <button className="md:hidden text-zinc-400 hover:text-white">
          <Menu className="w-6 h-6" />
        </button>
      </nav>

      {/* Hero Content */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-100px)] px-6 text-center max-w-5xl mx-auto">
        
        {/* Eyebrow Label */}
        <div className="mb-8 inline-flex items-center rounded-full border border-[#6C63FF]/30 bg-[#6C63FF]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#6C63FF] backdrop-blur-sm">
          <span className="relative flex h-2 w-2 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6C63FF] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6C63FF]"></span>
          </span>
          Black Innovation Zone @ Web Summit 2025
        </div>

        {/* Headline */}
        <h1 className="mb-6 text-6xl font-bold tracking-tight leading-[1.1] md:text-8xl lg:text-[96px] text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70">
          Where Black<br className="hidden md:block" /> Innovation Thrives
        </h1>

        {/* Subheadline */}
        <p className="mb-12 max-w-2xl text-xl font-light leading-relaxed text-zinc-400 md:text-[22px]">
          The premier hub for Black entrepreneurs, investors, and technologists 
          to connect, build, and scale at the world's biggest tech conference.
        </p>

        {/* CTA */}
        <Button 
          className="group h-16 w-full max-w-[320px] rounded-full bg-[#6C63FF] px-8 text-lg font-medium text-white hover:bg-[#5b54d6] hover:scale-105 transition-all duration-300"
        >
          Join Web Summit 2025
          <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Button>
      </main>

      {/* Internal Styles for Animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes bg-pan {
          0% { transform: scale(1.05) translate(0, 0); }
          50% { transform: scale(1.1) translate(-1%, -1%); }
          100% { transform: scale(1.05) translate(0, 0); }
        }
        .animate-bg-pan {
          animation: bg-pan 20s ease-in-out infinite;
        }
      `}} />
    </div>
  );
}
