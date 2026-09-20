import React, { useState } from 'react';
import { 
  Building2, 
  UserCheck, 
  Search, 
  MapPin, 
  PhoneCall, 
  Heart, 
  ShieldCheck, 
  Clock, 
  FileCheck,
  Truck
} from 'lucide-react';

export const HowItWorksSection: React.FC = () => {
  const [activeWorkflow, setActiveWorkflow] = useState<'hospitals' | 'donors'>('hospitals');

  const hospitalSteps = [
    {
      step: '01',
      title: 'Specify Blood Requirement & Urgency',
      desc: 'Hospital ER, trauma center, or surgical coordinator enters required blood group, units needed, and urgency tier (Code Red, Code Orange, or Routine).',
      icon: Search,
      highlight: 'Sub-60s form entry',
    },
    {
      step: '02',
      title: 'Real-Time Biological & Proximity Matching',
      desc: 'Crimson Crew checks the clinical compatibility matrix (including universal donor rules) and scans verified donors in the immediate geographic radius.',
      icon: MapPin,
      highlight: 'Matches ABO & Rh precisely',
    },
    {
      step: '03',
      title: 'Instant Verified Emergency Dispatch',
      desc: 'Verified hospital personnel trigger priority phone calls or push/SMS broadcast with encrypted hospital navigation coordinates directly to donors.',
      icon: PhoneCall,
      highlight: 'Protected audit logging',
    },
    {
      step: '04',
      title: 'Rapid Arrival & Direct Transfusion',
      desc: 'Donor arrives at the designated hospital transfusion or apheresis bay. Blood is cross-matched and administered immediately to stabilize the patient.',
      icon: Truck,
      highlight: 'Average under 18 mins',
    },
  ];

  const donorSteps = [
    {
      step: '01',
      title: 'Profile Registration & Medical Clearance',
      desc: 'Volunteers register their verified blood group, location, and health screening documentation from certified clinical blood banks.',
      icon: FileCheck,
      highlight: 'Strict privacy encryption',
    },
    {
      step: '02',
      title: 'Stand By for Nearby Emergency Alerts',
      desc: 'No spam or marketing calls. You only receive high-priority alerts when a hospital in your chosen radius is facing an acute shortage of your exact blood type.',
      icon: Clock,
      highlight: 'Targeted local alerts',
    },
    {
      step: '03',
      title: 'One-Tap Availability Confirmation',
      desc: 'If you are available to donate, confirm with one tap. The hospital ER immediately reserves your donation slot and prepares the medical bay.',
      icon: ShieldCheck,
      highlight: 'Immediate hospital handshake',
    },
    {
      step: '04',
      title: 'Save a Life & Automatic Cooldown Tracking',
      desc: 'Complete your donation in a sterile hospital setting. The platform records your lifesaver milestone and enforces a mandatory 90-day rest cooldown.',
      icon: Heart,
      highlight: 'Health safety guaranteed',
    },
  ];

  const currentSteps = activeWorkflow === 'hospitals' ? hospitalSteps : donorSteps;

  return (
    <section id="how-it-works" className="relative py-16 sm:py-24 border-b border-neutral-900 bg-neutral-950/80 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-block rounded-full bg-rose-950/70 border border-rose-800/40 px-3 py-1 text-xs font-semibold text-rose-300">
            Rapid Response Workflow
          </span>
          <h2 className="font-editorial mt-3 text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight">
            How Crimson Crew Works
          </h2>
          <p className="mt-4 text-base text-neutral-300">
            A frictionless, dual-channel workflow designed for hospital trauma coordinators and voluntary community donors.
          </p>

          {/* Workflow Toggle */}
          <div className="mt-8 inline-flex rounded-xl bg-neutral-900 p-1.5 border border-neutral-800">
            <button
              onClick={() => setActiveWorkflow('hospitals')}
              className={`flex items-center gap-2 rounded-lg px-4 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold transition ${
                activeWorkflow === 'hospitals'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/50'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Building2 className="h-4 w-4" />
              <span>For Hospitals & ER Units</span>
            </button>
            <button
              onClick={() => setActiveWorkflow('donors')}
              className={`flex items-center gap-2 rounded-lg px-4 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold transition ${
                activeWorkflow === 'donors'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/50'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <UserCheck className="h-4 w-4" />
              <span>For Voluntary Donors</span>
            </button>
          </div>
        </div>

        {/* 4 Steps Grid */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {currentSteps.map((s, idx) => {
            const IconComponent = s.icon;
            return (
              <div
                key={s.step}
                className="group relative flex flex-col justify-between rounded-2xl border border-neutral-800/80 bg-neutral-900/40 p-6 backdrop-blur-sm transition-all duration-300 hover:border-rose-700/60 hover:bg-neutral-900/80 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-2xl font-black text-rose-500/60 group-hover:text-rose-400 transition">
                      {s.step}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-950/60 border border-rose-800/40 text-rose-300 group-hover:bg-rose-600 group-hover:text-white transition">
                      <IconComponent className="h-5 w-5" />
                    </div>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold text-white group-hover:text-rose-100 transition">
                    {s.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-neutral-400 leading-relaxed">
                    {s.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-800/70 flex items-center justify-between text-xs">
                  <span className="text-neutral-500 font-medium">Metric</span>
                  <span className="font-semibold text-rose-400">{s.highlight}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
