import React from 'react';
import { 
  Clock, 
  ShieldCheck, 
  Heart, 
  Users, 
  MapPin, 
  Dna, 
  Microscope
} from 'lucide-react';

export const HeroSection: React.FC = () => {
  return (
    <section 
      id="hero" 
      className="relative overflow-hidden bg-neutral-950/80 backdrop-blur-md text-white pt-8 pb-14 sm:pt-12 sm:pb-20 border-b border-neutral-900"
    >
      {/* Ambient background soft medical glow */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-rose-600/10 blur-[140px]" />
        <div className="absolute top-1/2 -right-32 h-[600px] w-[600px] rounded-full bg-red-600/10 blur-[150px]" />
        <div className="absolute bottom-0 left-1/4 h-[350px] w-[500px] rounded-full bg-rose-950/30 blur-[120px]" />
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* TOP SECTION: Massive Headline & Top 2 Clinical Parameters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Display Headline (Inspired by Template in Image 1) */}
          <div className="lg:col-span-5 flex flex-col items-start text-left">
            <span className="text-xl sm:text-2xl font-medium text-neutral-300 tracking-tight">
              When Seconds Decide Lives,
            </span>

            <div className="mt-1 flex flex-col">
              <span className="font-editorial text-5xl sm:text-7xl xl:text-8xl font-black tracking-tight text-white leading-[0.95]">
                BLOOD
              </span>
              
              <div className="relative inline-flex items-baseline">
                {/* Word with Red Ribbon integrated at letter 'A' */}
                <span className="font-editorial text-5xl sm:text-7xl xl:text-8xl font-black tracking-tight text-white leading-[0.95]">
                  DISP
                </span>

                {/* The Red Medical Ribbon Icon integrated as the 'A' */}
                <div className="relative inline-flex items-center justify-center -mx-1 sm:-mx-2 translate-y-1">
                  {/* Stylized Red Awareness Ribbon */}
                  <svg 
                    className="w-12 h-14 sm:w-16 sm:h-20 drop-shadow-[0_8px_16px_rgba(225,29,72,0.4)]" 
                    viewBox="0 0 100 130" 
                    fill="none"
                  >
                    <defs>
                      <linearGradient id="ribbonGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ff4d6d" />
                        <stop offset="50%" stopColor="#e11d48" />
                        <stop offset="100%" stopColor="#881337" />
                      </linearGradient>
                      <linearGradient id="ribbonGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#fb7185" />
                        <stop offset="50%" stopColor="#f43f5e" />
                        <stop offset="100%" stopColor="#4c0519" />
                      </linearGradient>
                      <filter id="ribbonShadow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#1a0006" floodOpacity="0.7"/>
                      </filter>
                    </defs>
                    {/* Ribbon Left Loop */}
                    <path
                      d="M 50 15 C 32 15, 20 30, 20 50 C 20 72, 35 90, 68 122 L 78 110 C 50 82, 38 68, 38 50 C 38 38, 44 28, 50 28 Z"
                      fill="url(#ribbonGrad1)"
                    />
                    {/* Ribbon Right Loop (Overlaps left loop) */}
                    <path
                      d="M 50 15 C 68 15, 80 30, 80 50 C 80 72, 65 90, 32 122 L 22 110 C 50 82, 62 68, 62 50 C 62 38, 56 28, 50 28 Z"
                      fill="url(#ribbonGrad2)"
                      filter="url(#ribbonShadow)"
                    />
                    {/* Center crossover knot fold accent */}
                    <path 
                      d="M 44 65 L 56 65 L 50 78 Z" 
                      fill="#4c0519" 
                      opacity="0.8"
                    />
                  </svg>
                </div>

                <span className="font-editorial text-5xl sm:text-7xl xl:text-8xl font-black tracking-tight text-white leading-[0.95]">
                  TCH
                </span>
              </div>
            </div>

            <p className="mt-3 text-xs sm:text-sm font-semibold tracking-wider text-rose-400 uppercase">
              Emergency Trauma & Resuscitation Network
            </p>
          </div>

          {/* Top 2 Clinical Parameters (Structured like Image 1 Top Row) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4 lg:pt-6">
            
            {/* Parameter 1: 14.2 min Response */}
            <div className="flex flex-col">
              <div className="flex items-center gap-2 text-rose-400">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-950/80 border border-rose-800/40 text-rose-400 shadow-sm">
                  <Clock className="h-5 w-5" />
                </div>
                <Dna className="h-4 w-4 opacity-40 text-rose-300" />
              </div>

              <h3 className="mt-3 text-lg font-bold text-white tracking-tight">
                14.2 min Response
              </h3>

              {/* Red Divider Line with Node Dot (from Image 1 Template) */}
              <div className="flex items-center my-2.5">
                <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
                <span className="h-[1.5px] w-full max-w-[220px] bg-gradient-to-r from-rose-500/70 to-rose-500/10" />
              </div>

              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                Average clinical dispatch time from Code Red activation to surgical bay bedside transfusion.
              </p>
            </div>

            {/* Parameter 2: 100% Clinical Compliance */}
            <div className="flex flex-col">
              <div className="flex items-center gap-2 text-rose-400">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-950/80 border border-rose-800/40 text-rose-400 shadow-sm">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <Microscope className="h-4 w-4 opacity-40 text-rose-300" />
              </div>

              <h3 className="mt-3 text-lg font-bold text-white tracking-tight">
                100% Certified
              </h3>

              {/* Red Divider Line with Node Dot (from Image 1 Template) */}
              <div className="flex items-center my-2.5">
                <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
                <span className="h-[1.5px] w-full max-w-[220px] bg-gradient-to-r from-rose-500/70 to-rose-500/10" />
              </div>

              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                Strict AABB and FDA transfusion protocol compliance with pre-screened pathogen verification.
              </p>
            </div>

          </div>

        </div>

        {/* Subtle Divider Line with Node Accent */}
        <div className="my-10 sm:my-14 border-t border-neutral-800/80 relative">
          <div className="absolute left-1/2 -translate-x-1/2 -top-2.5 flex items-center gap-2 px-4 bg-neutral-950/90 border border-neutral-800/60 rounded-full text-xs py-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.8)]" />
            <span className="font-mono text-[10px] tracking-wider uppercase text-neutral-400">Emergency Triage & Biological Matching Matrix</span>
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.8)]" />
          </div>
        </div>

        {/* BOTTOM SECTION: 3 Clinical Parameter Columns (Structured like Image 1 Bottom Row) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
          
          {/* Column 1: Immediate Antigen Compatibility */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-rose-400">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-950/80 border border-rose-800/40 text-rose-400 shadow-sm">
                <Heart className="h-5 w-5 fill-rose-500/20" />
              </div>
            </div>

            <h3 className="mt-3 text-lg font-bold text-white tracking-tight">
              Instant Compatibility
            </h3>

            {/* Red Divider Line with Node Dot */}
            <div className="flex items-center my-2.5">
              <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
              <span className="h-[1.5px] w-full max-w-[200px] bg-gradient-to-r from-rose-500/70 to-rose-500/10" />
            </div>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Sub-45 second automated cross-matching pairing O-negative, O-positive, and rare Rh phenotypes directly with trauma suites.
            </p>
          </div>

          {/* Column 2: 18,500+ Active Lifesavers */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-rose-400">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-950/80 border border-rose-800/40 text-rose-400 shadow-sm">
                <Users className="h-5 w-5" />
              </div>
            </div>

            <h3 className="mt-3 text-lg font-bold text-white tracking-tight">
              18,500+ Active Donors
            </h3>

            {/* Red Divider Line with Node Dot */}
            <div className="flex items-center my-2.5">
              <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
              <span className="h-[1.5px] w-full max-w-[200px] bg-gradient-to-r from-rose-500/70 to-rose-500/10" />
            </div>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Pre-cleared on-call voluntary lifesavers ready for immediate whole blood, packed red cell, and platelet apheresis.
            </p>
          </div>

          {/* Column 3: Sector 4 Trauma Grid */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-rose-400">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-950/80 border border-rose-800/40 text-rose-400 shadow-sm">
                <MapPin className="h-5 w-5" />
              </div>
            </div>

            <h3 className="mt-3 text-lg font-bold text-white tracking-tight">
              12 Metro Hubs Active
            </h3>

            {/* Red Divider Line with Node Dot */}
            <div className="flex items-center my-2.5">
              <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0 shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
              <span className="h-[1.5px] w-full max-w-[200px] bg-gradient-to-r from-rose-500/70 to-rose-500/10" />
            </div>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              142 verified emergency lifesavers on active standby across Sector 4 trauma centers and intensive care surgical wings.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
};
