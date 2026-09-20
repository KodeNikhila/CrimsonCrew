import React from 'react';
import { ShieldCheck, Zap, Users, HeartPulse } from 'lucide-react';

export const StatsBanner: React.FC = () => {
  return (
    <section className="relative py-12 sm:py-16 border-y border-neutral-900 bg-neutral-950/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section title styled with editorial typography */}
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-500">
            Clinical Reliability
          </p>
          <h2 className="font-editorial mt-2 text-3xl sm:text-4xl font-semibold text-white tracking-tight">
            Trusted. Rapid. Hospital-Grade.
          </h2>
          <p className="mt-3 text-sm text-neutral-400">
            Engineered to eliminate dangerous latency in acute clinical and surgical blood management.
          </p>
        </div>

        {/* 4 Key Stat Cards inspired by Reference Image */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Stat 1 */}
          <div className="relative rounded-2xl border border-neutral-800/80 bg-neutral-900/60 p-6 backdrop-blur-sm transition hover:border-rose-900/50 hover:bg-neutral-900/80">
            <div className="flex items-center justify-between">
              <span className="font-editorial text-4xl sm:text-5xl font-bold text-white tracking-tight">
                82<span className="text-rose-500">%</span>
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-950/80 border border-rose-800/40 text-rose-400">
                <Zap className="h-5 w-5" />
              </div>
            </div>
            <h3 className="mt-4 text-base font-semibold text-neutral-100">Faster Procurement</h3>
            <p className="mt-1.5 text-xs text-neutral-400 leading-relaxed">
              Hospital ERs report an 82% reduction in time spent coordinating urgent replacement units during acute trauma cases.
            </p>
          </div>

          {/* Stat 2 */}
          <div className="relative rounded-2xl border border-neutral-800/80 bg-neutral-900/60 p-6 backdrop-blur-sm transition hover:border-rose-900/50 hover:bg-neutral-900/80">
            <div className="flex items-center justify-between">
              <span className="font-editorial text-4xl sm:text-5xl font-bold text-white tracking-tight">
                14<span className="text-rose-500 text-2xl font-sans font-normal ml-1">min</span>
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-950/80 border border-rose-800/40 text-rose-400">
                <HeartPulse className="h-5 w-5" />
              </div>
            </div>
            <h3 className="mt-4 text-base font-semibold text-neutral-100">Average Emergency ETA</h3>
            <p className="mt-1.5 text-xs text-neutral-400 leading-relaxed">
              Proximity-optimized dispatch ensures the nearest available verified donor is alerted and en route in minutes.
            </p>
          </div>

          {/* Stat 3 */}
          <div className="relative rounded-2xl border border-neutral-800/80 bg-neutral-900/60 p-6 backdrop-blur-sm transition hover:border-rose-900/50 hover:bg-neutral-900/80">
            <div className="flex items-center justify-between">
              <span className="font-editorial text-4xl sm:text-5xl font-bold text-white tracking-tight">
                99.8<span className="text-rose-500">%</span>
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-950/80 border border-rose-800/40 text-rose-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </div>
            <h3 className="mt-4 text-base font-semibold text-neutral-100">Compatibility Precision</h3>
            <p className="mt-1.5 text-xs text-neutral-400 leading-relaxed">
              Dual-layer algorithm accounts for ABO, Rh factor, and cross-match safety rules prior to any donor alert.
            </p>
          </div>

          {/* Stat 4 */}
          <div className="relative rounded-2xl border border-neutral-800/80 bg-neutral-900/60 p-6 backdrop-blur-sm transition hover:border-rose-900/50 hover:bg-neutral-900/80">
            <div className="flex items-center justify-between">
              <span className="font-editorial text-4xl sm:text-5xl font-bold text-white tracking-tight">
                18.5<span className="text-rose-500 text-2xl font-sans font-normal">k</span>
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-950/80 border border-rose-800/40 text-rose-400">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <h3 className="mt-4 text-base font-semibold text-neutral-100">Verified Lifesavers</h3>
            <p className="mt-1.5 text-xs text-neutral-400 leading-relaxed">
              Pre-screened, medical history cleared, and active volunteer donors ready to step forward when emergencies strike.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
