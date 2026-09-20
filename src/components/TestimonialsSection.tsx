import React from 'react';
import { Quote, Star, CheckCircle2, ShieldCheck } from 'lucide-react';
import { TESTIMONIALS } from '../data/mockData';

export const TestimonialsSection: React.FC = () => {
  return (
    <section id="testimonials" className="relative py-16 sm:py-24 border-b border-neutral-900 bg-neutral-950/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-block rounded-full bg-rose-950/70 border border-rose-800/40 px-3 py-1 text-xs font-semibold text-rose-300">
            Real Stories, Real Lifelines
          </span>
          <h2 className="font-editorial mt-3 text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight">
            Voices from the Frontlines & Living Proof
          </h2>
          <p className="mt-4 text-base text-neutral-300">
            Hear how instant donor matching bridges the gap between emergency surgery trauma bays, grateful recipients, and everyday heroes.
          </p>
        </div>

        {/* Testimonials Cards Grid */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.id}
              className="group relative flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6 sm:p-8 backdrop-blur-md transition-all duration-300 hover:border-rose-800/60 hover:bg-neutral-900/70 hover:-translate-y-1 shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-rose-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-rose-500" />
                    ))}
                  </div>
                  {item.metric && (
                    <span className="rounded-full bg-rose-950/70 border border-rose-800/40 px-3 py-1 text-[11px] font-semibold text-rose-300">
                      {item.metric}
                    </span>
                  )}
                </div>

                <Quote className="mt-6 h-8 w-8 text-rose-500/30 group-hover:text-rose-500/60 transition" />

                <p className="mt-3 text-sm sm:text-base text-neutral-200 leading-relaxed italic">
                  "{item.quote}"
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-neutral-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <img
                    src={item.avatar}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 rounded-xl object-cover border border-neutral-700"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-bold text-white">{item.name}</h3>
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    </div>
                    <p className="text-xs text-rose-400 font-medium">{item.role}</p>
                    <p className="text-[11px] text-neutral-400">{item.affiliation}</p>
                  </div>
                </div>

                {item.bloodGroupBadge && (
                  <div className="flex flex-col items-center">
                    <span className="text-[10px] text-neutral-500">Matched</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 font-black text-xs text-white">
                      {item.bloodGroupBadge}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
