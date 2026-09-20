import React, { useState } from 'react';
import { 
  CheckCircle2, 
  ShieldAlert, 
  HeartHandshake, 
  Activity, 
  Award, 
  Clock, 
  Sparkles, 
  Lock, 
  Building2,
  Users
} from 'lucide-react';
import donorCareImg from '../assets/images/blood_donor_care_1789877946338.jpg';
import hospitalErImg from '../assets/images/hospital_er_blood_1789877958866.jpg';
import patientStoryImg from '../assets/images/saved_patient_story_1789877972571.jpg';

export const BenefitsSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'both' | 'recipients' | 'donors'>('both');

  const recipientBenefits = [
    {
      title: 'Zero-Latency Critical Care Matching',
      desc: 'Connect trauma bay resuscitations with compatible donors within 15 minutes, cutting the dangerous wait time by more than 80%.',
      icon: Clock,
    },
    {
      title: 'Flawless Biological Compatibility',
      desc: 'Automatic algorithmic screening across ABO groups, Rh factors, and universal donor principles prevents fatal hemolytic reactions.',
      icon: Activity,
    },
    {
      title: 'Direct Verified Hospital Contact',
      desc: 'Authorized surgeons and blood bank officers can trigger instant call and SMS dispatch without bureaucratic bottlenecks.',
      icon: ShieldAlert,
    },
    {
      title: 'Regional Blood Bank Stock Balancing',
      desc: 'Hospitals can view real-time inventory at neighboring trauma centers and coordinate immediate lateral blood transfers.',
      icon: Building2,
    },
  ];

  const donorBenefits = [
    {
      title: 'Relevant Emergency Alerts Only',
      desc: 'No cold calls or repetitive marketing drives. You are only notified when a hospital ER nearby is in acute, life-critical need.',
      icon: HeartHandshake,
    },
    {
      title: 'Comprehensive Vitals & Lab Record',
      desc: 'Every verified donation tracks your hemoglobin, blood pressure, pulse, and antibody screening history safely in your profile.',
      icon: Sparkles,
    },
    {
      title: 'Family Emergency Blood Credit',
      desc: 'Active verified donors receive priority emergency requisition status for immediate family members during unexpected medical crises.',
      icon: Award,
    },
    {
      title: 'Strict Privacy & Safe Cooldowns',
      desc: 'Your contact information is strictly hidden from the public. Automatic 90-day cooldown enforcement prevents premature re-donation.',
      icon: Lock,
    },
  ];

  return (
    <section id="benefits" className="relative py-16 sm:py-24 border-b border-neutral-900 bg-neutral-950/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-block rounded-full bg-rose-950/70 border border-rose-800/40 px-3 py-1 text-xs font-semibold text-rose-300">
            Impact & Security
          </span>
          <h2 className="font-editorial mt-3 text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight">
            Clear Benefits for Hospitals & Donors
          </h2>
          <p className="mt-4 text-base text-neutral-300">
            A balanced ecosystem where hospitals receive rapid life-saving units and donors are respected, protected, and empowered.
          </p>

          {/* Category Filter Pills */}
          <div className="mt-8 inline-flex rounded-xl bg-neutral-900 p-1 border border-neutral-800 text-xs sm:text-sm font-medium">
            <button
              onClick={() => setSelectedCategory('both')}
              className={`rounded-lg px-4 py-2 transition ${
                selectedCategory === 'both'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              All Benefits
            </button>
            <button
              onClick={() => setSelectedCategory('recipients')}
              className={`rounded-lg px-4 py-2 transition ${
                selectedCategory === 'recipients'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              For Hospitals & Patients
            </button>
            <button
              onClick={() => setSelectedCategory('donors')}
              className={`rounded-lg px-4 py-2 transition ${
                selectedCategory === 'donors'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              For Voluntary Donors
            </button>
          </div>
        </div>

        {/* Feature Grid with Real Donor / Healthcare Imagery */}
        <div className="mt-14 space-y-16">
          {/* Section 1: For Hospitals & Recipients */}
          {(selectedCategory === 'both' || selectedCategory === 'recipients') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl border border-neutral-800/80 bg-neutral-900/30 p-6 sm:p-8 lg:p-10">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-lg bg-rose-950/60 border border-rose-800/40 px-3 py-1 text-xs font-semibold text-rose-300">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Hospital ERs, Trauma Units & Critical Care</span>
                </div>
                <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-white leading-snug">
                  Securing Safe Blood in Minutes, Not Hours.
                </h3>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  When unexpected mass-casualty incidents, cardiac bypass complications, or acute postpartum hemorrhages strike, every elapsed minute drains survival probability. Crimson Crew gives trauma surgeons a direct lifeline.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {recipientBenefits.map((b) => {
                    const IconComp = b.icon;
                    return (
                      <div key={b.title} className="rounded-xl border border-neutral-800/80 bg-neutral-900/60 p-3.5">
                        <div className="flex items-center gap-2 text-rose-400">
                          <IconComp className="h-4 w-4 shrink-0" />
                          <h4 className="text-xs font-bold text-white">{b.title}</h4>
                        </div>
                        <p className="mt-1.5 text-xs text-neutral-400 leading-relaxed">{b.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Imagery Showcase */}
              <div className="lg:col-span-6 relative">
                <div className="relative overflow-hidden rounded-2xl border border-rose-900/30 shadow-2xl">
                  <img
                    src={hospitalErImg}
                    alt="Hospital emergency surgical suite and blood storage"
                    referrerPolicy="no-referrer"
                    className="w-full h-72 sm:h-80 object-cover brightness-90 transition duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl bg-neutral-950/85 backdrop-blur-md p-3 border border-neutral-800">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-600 text-white font-bold text-xs">
                        O-
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">Trauma Unit Reserve Telemetry</p>
                        <p className="text-[11px] text-neutral-400">Cold Chain Active (2°C - 6°C)</p>
                      </div>
                    </div>
                    <span className="rounded bg-emerald-950/80 border border-emerald-800/50 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      Synchronized
                    </span>
                  </div>
                </div>

                {/* Floating Patient Impact pill */}
                <div className="hidden sm:flex absolute -bottom-5 -left-5 max-w-xs items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-900/95 p-3 shadow-xl backdrop-blur-md">
                  <img
                    src={patientStoryImg}
                    alt="Patient story"
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-full object-cover border border-rose-500/40 shrink-0"
                  />
                  <div>
                    <p className="text-xs font-bold text-white">Sophie & Baby Liam</p>
                    <p className="text-[10px] text-neutral-400">Saved by emergency B- donor match</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Section 2: For Voluntary Donors */}
          {(selectedCategory === 'both' || selectedCategory === 'donors') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl border border-neutral-800/80 bg-neutral-900/30 p-6 sm:p-8 lg:p-10">
              {/* Imagery Showcase for Donors */}
              <div className="lg:col-span-6 order-2 lg:order-1 relative">
                <div className="relative overflow-hidden rounded-2xl border border-rose-900/30 shadow-2xl">
                  <img
                    src={donorCareImg}
                    alt="Volunteer blood donor in comfortable clinic"
                    referrerPolicy="no-referrer"
                    className="w-full h-72 sm:h-80 object-cover brightness-95 transition duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl bg-neutral-950/85 backdrop-blur-md p-3 border border-neutral-800">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-600/90 text-white font-bold text-xs">
                        <HeartHandshake className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">Donor Health & Comfort Protocol</p>
                        <p className="text-[11px] text-neutral-400">Sterile equipment • Gentle care</p>
                      </div>
                    </div>
                    <span className="rounded bg-rose-950/80 border border-rose-800/50 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                      1 Pint Saves 3 Lives
                    </span>
                  </div>
                </div>

                {/* Floating Donor Badge Card */}
                <div className="hidden sm:flex absolute -top-5 -right-5 items-center gap-2.5 rounded-xl border border-rose-900/50 bg-neutral-900/95 p-3 shadow-xl backdrop-blur-md">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white">
                    <Award className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Platinum Donor Tier</p>
                    <p className="text-[10px] text-rose-300">Cooldown enforced: 90 Days Rest</p>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-lg bg-rose-950/60 border border-rose-800/40 px-3 py-1 text-xs font-semibold text-rose-300">
                  <Users className="h-3.5 w-3.5" />
                  <span>Voluntary Community Donors</span>
                </div>
                <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-white leading-snug">
                  Your Blood Answers a Hospital’s Direct Call.
                </h3>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  We believe regular donors deserve respect, total transparency, and privacy protection. When you join Crimson Crew, you are not signing up for endless solicitation; you are standing watch as a vital emergency responder for your community.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {donorBenefits.map((b) => {
                    const IconComp = b.icon;
                    return (
                      <div key={b.title} className="rounded-xl border border-neutral-800/80 bg-neutral-900/60 p-3.5">
                        <div className="flex items-center gap-2 text-rose-400">
                          <IconComp className="h-4 w-4 shrink-0" />
                          <h4 className="text-xs font-bold text-white">{b.title}</h4>
                        </div>
                        <p className="mt-1.5 text-xs text-neutral-400 leading-relaxed">{b.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
