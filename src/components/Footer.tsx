import React from 'react';
import { HeartHandshake, Phone, ShieldCheck, Heart, Mail, MapPin } from 'lucide-react';

interface FooterProps {
  onNavigate: (id: string) => void;
  onOpenEmergencyModal: () => void;
  onOpenRegisterModal: () => void;
  onOpenLogin?: () => void;
  onOpenCrew?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenEmergencyModal,
  onOpenRegisterModal,
  onOpenLogin,
  onOpenCrew,
}) => {
  return (
    <footer className="border-t border-neutral-900 bg-neutral-950 text-neutral-400 text-xs">
      {/* Emergency Hotline Strip */}
      <div className="border-b border-rose-950/40 bg-gradient-to-r from-neutral-950 via-rose-950/30 to-neutral-950 py-3.5 px-4">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-rose-300">
            <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-ping" />
            <span className="font-bold">24/7 Regional Emergency Blood Coordinator Dispatch:</span>
            <a href="tel:+15559114362" className="text-white hover:underline font-mono">
              +1 (555) 911-HEMA (4362)
            </a>
          </div>

          <div className="flex items-center gap-2 text-neutral-400">
            <span>Trauma Level 1 Ready</span>
            <span>•</span>
            <span className="text-emerald-400">Zero Downtime SLA</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Col 1 & 2: Brand */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 via-red-600 to-rose-900 text-white shadow-lg shadow-rose-900/40">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <span className="font-editorial text-xl font-bold tracking-tight text-white">Crimson Crew</span>
                <p className="text-[11px] text-rose-400">Hospital Blood Donor Network</p>
              </div>
            </div>

            <p className="text-xs text-neutral-400 max-w-sm leading-relaxed">
              Dedicated to closing the critical minutes between trauma hospital requisitions and verified nearby community blood donors. Built in collaboration with regional emergency trauma coordinators.
            </p>

            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={onOpenEmergencyModal}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 transition"
              >
                Emergency Requisition
              </button>
              <button
                onClick={onOpenRegisterModal}
                className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:text-white hover:bg-neutral-800 transition"
              >
                Join as Donor
              </button>
            </div>
          </div>

          {/* Col 3: Portal Navigation */}
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-[11px]">
              Platform Modules
            </h4>
            <ul className="mt-4 space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenCrew ? onOpenCrew() : onNavigate('hero'))}
                  className="hover:text-rose-300 transition cursor-pointer"
                >
                  Crew Directory (Restricted)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('donation-centers')}
                  className="hover:text-rose-300 transition"
                >
                  Nearby Donation Centers
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('how-it-works')}
                  className="hover:text-rose-300 transition"
                >
                  Rapid ER Dispatch Workflow
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('benefits')}
                  className="hover:text-rose-300 transition"
                >
                  Donor & Recipient Benefits
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('testimonials')}
                  className="hover:text-rose-300 transition"
                >
                  Stories & Testimonials
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('faq')}
                  className="hover:text-rose-300 transition"
                >
                  Frequently Asked Questions
                </button>
              </li>
              {onOpenLogin && (
                <li>
                  <button
                    onClick={onOpenLogin}
                    className="text-rose-400 hover:text-rose-300 font-semibold transition"
                  >
                    Staff & Donor Login →
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Col 4: Clinical Standards */}
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-[11px]">
              Clinical Safety
            </h4>
            <ul className="mt-4 space-y-2.5 text-neutral-400">
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-rose-500" />
                <span>AABB Verified Standards</span>
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-rose-500" />
                <span>WHO Blood Transfusion Safety</span>
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-rose-500" />
                <span>Mandatory 90-Day Cooldowns</span>
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-rose-500" />
                <span>HIPAA Encrypted Audit Trail</span>
              </li>
            </ul>
          </div>

          {/* Col 5: Support & Contact */}
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-[11px]">
              Direct Contacts
            </h4>
            <ul className="mt-4 space-y-2.5 text-neutral-400">
              <li className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0 mt-0.5" />
                <span>Medical District Central, 515 East 71st St</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                <span>+1 (555) 019-2831</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                <span>dispatch@crimsoncrew.health</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright & disclaimer */}
        <div className="mt-12 pt-6 border-t border-neutral-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500">
          <p>© {new Date().getFullYear()} Crimson Crew Health Technologies. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-neutral-400 cursor-pointer">Privacy Framework</span>
            <span>•</span>
            <span className="hover:text-neutral-400 cursor-pointer">Hospital BAA Terms</span>
            <span>•</span>
            <span className="hover:text-neutral-400 cursor-pointer">Security Whitepaper</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
