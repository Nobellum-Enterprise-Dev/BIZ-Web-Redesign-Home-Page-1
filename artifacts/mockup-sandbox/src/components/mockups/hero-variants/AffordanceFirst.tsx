import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AffordanceFirst() {
  const [activeLink, setActiveLink] = useState("Home");

  const navLinks = ["Home", "About", "Events", "Community"];

  return (
    <div className="relative min-h-screen w-full bg-slate-950 flex flex-col font-sans overflow-hidden">
      {/* Background with overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-40 mix-blend-luminosity"
        style={{ backgroundImage: 'url("/__mockup/images/hero-bg.png")' }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-slate-950" />

      {/* Navigation */}
      <nav className="relative z-10 w-full px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        {/* Logo */}
        <motion.div 
          className="flex items-center cursor-pointer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <img 
            src="/__mockup/images/biz-logo.png" 
            alt="Black Innovation Zone" 
            className="h-10 w-auto"
            onError={(e) => {
              // Fallback if copy failed
              (e.target as HTMLImageElement).src = "/figmaAssets/back-innovation-zone-logo-png.png";
            }}
          />
        </motion.div>

        {/* Center Links */}
        <div className="hidden md:flex items-center space-x-2 bg-slate-900/50 backdrop-blur-md px-4 py-2 rounded-full border border-slate-800">
          {navLinks.map((link) => (
            <motion.button
              key={link}
              onClick={() => setActiveLink(link)}
              className={`relative px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeLink === link ? "text-white" : "text-slate-300 hover:text-white"
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {activeLink === link && (
                <motion.div
                  layoutId="activeNavBackground"
                  className="absolute inset-0 bg-slate-800 rounded-full -z-10"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              {link}
              {/* Subtle hover underline for inactive links is handled by background, but adding a specific underline if requested */}
            </motion.button>
          ))}
        </div>

        {/* Right CTA */}
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button className="bg-[#10B981] hover:bg-[#059669] text-white font-semibold rounded-full px-6 py-5 shadow-lg shadow-[#10B981]/20 transition-all">
            Subscribe
          </Button>
        </motion.div>
      </nav>

      {/* Hero Content */}
      <main className="relative z-10 flex-grow flex flex-col items-center justify-center px-6 text-center max-w-5xl mx-auto mt-12 md:mt-0">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#F59E0B] font-medium text-sm mb-4 backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-[#F59E0B] mr-2 animate-pulse"></span>
            Web Summit 2025 Registration Open
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-tight">
            Empowering <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F59E0B] to-amber-300">Black Innovation</span><br className="hidden md:block" /> at Web Summit
          </h1>
          
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Join the ultimate hub for Black entrepreneurs, investors, and tech leaders. Connect, pitch, and scale your vision on the global stage.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button size="lg" className="bg-[#F59E0B] hover:bg-[#D97706] text-white h-16 px-10 rounded-full text-lg font-bold shadow-xl shadow-[#F59E0B]/30 transition-all border-2 border-transparent hover:border-amber-300 group">
                Join Web Summit 2025
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button size="lg" variant="outline" className="h-16 px-10 rounded-full text-lg font-semibold border-2 border-white text-white bg-transparent hover:bg-white/10 hover:text-white transition-all">
                Learn More
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </main>

      {/* Scroll Indicator */}
      <motion.div 
        className="relative z-10 pb-8 flex justify-center w-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="flex flex-col items-center text-slate-400 cursor-pointer hover:text-white transition-colors"
        >
          <span className="text-sm font-medium mb-2 uppercase tracking-widest">Scroll</span>
          <div className="p-3 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
            <ChevronDown className="w-5 h-5" />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
