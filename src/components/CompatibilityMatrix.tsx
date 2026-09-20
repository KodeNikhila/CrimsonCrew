import React, { useState } from 'react';
import { ShieldCheck, Heart, Info, ArrowRight, ArrowLeft } from 'lucide-react';
import { BloodGroup } from '../types';
import { BLOOD_COMPATIBILITY_RULES, getCompatibleDonorTypes, getCompatibleRecipientTypes } from '../utils/bloodCompatibility';

export const CompatibilityMatrix: React.FC = () => {
  const [activeGroup, setActiveGroup] = useState<BloodGroup>('O-');
  const bloodGroups: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

  const rule = BLOOD_COMPATIBILITY_RULES[activeGroup];
  const donorsForGroup = getCompatibleDonorTypes(activeGroup);
  const recipientsForGroup = getCompatibleRecipientTypes(activeGroup);

  return (
    <section id="compatibility" className="relative py-16 sm:py-24 border-b border-neutral-900 bg-neutral-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-block rounded-full bg-rose-950/70 border border-rose-800/40 px-3 py-1 text-xs font-semibold text-rose-300">
            Transfusion Science & Clinical Rules
          </span>
          <h2 className="font-editorial mt-3 text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight">
            Interactive Blood Compatibility Matrix
          </h2>
          <p className="mt-4 text-base text-neutral-300">
            Select any blood group to simulate clinical compatibility for emergency transfusions and donor recruitment.
          </p>

          {/* Blood group selector pills */}
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {bloodGroups.map((group) => {
              const isSelected = activeGroup === group;
              return (
                <button
                  key={group}
                  onClick={() => setActiveGroup(group)}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-black transition border ${
                    isSelected
                      ? 'bg-gradient-to-r from-rose-600 to-red-700 border-rose-400 text-white shadow-lg shadow-rose-950/70 scale-105'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700 hover:text-white'
                  }`}
                >
                  <span>{group}</span>
                  {group === 'O-' && <span className="text-[10px] font-normal text-rose-300">(Univ Donor)</span>}
                  {group === 'AB+' && <span className="text-[10px] font-normal text-emerald-300">(Univ Recipient)</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Comparison Panel */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Who Can Give to this Patient (Can Receive From) */}
          <div className="lg:col-span-6 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 backdrop-blur-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-neutral-800/80 pb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-800/40">
                    <ArrowLeft className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Can Safely Receive From</h3>
                    <p className="text-[11px] text-neutral-400">If patient is <strong className="text-rose-400">{activeGroup}</strong></p>
                  </div>
                </div>
                <span className="rounded-md bg-neutral-950 px-2.5 py-1 text-xs font-mono font-bold text-emerald-400 border border-neutral-800">
                  {donorsForGroup.length} Compatible Groups
                </span>
              </div>

              <div className="mt-5 grid grid-cols-4 gap-2.5">
                {bloodGroups.map((g) => {
                  const isCompatible = donorsForGroup.includes(g);
                  return (
                    <div
                      key={`donor-${g}`}
                      className={`flex flex-col items-center justify-center rounded-xl p-3 border transition ${
                        isCompatible
                          ? 'bg-emerald-950/40 border-emerald-600/50 text-emerald-300 shadow-sm'
                          : 'bg-neutral-950/40 border-neutral-850 text-neutral-600 opacity-40'
                      }`}
                    >
                      <span className="text-base font-black">{g}</span>
                      <span className="text-[10px] font-semibold mt-0.5">
                        {isCompatible ? 'Compatible' : 'Incompatible'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-neutral-800/80 text-xs text-neutral-400">
              <span className="font-semibold text-neutral-300">Clinical Note: </span>
              {rule.isUniversalRecipient
                ? 'Type AB+ possesses both A and B antigens and lacks anti-A/anti-B antibodies, making them safe recipients of any red cell unit.'
                : `Patients with ${activeGroup} can only safely take unreactive red blood cells without foreign agglutinogens.`}
            </div>
          </div>

          {/* Right Column: Who Can this Donor Give To */}
          <div className="lg:col-span-6 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 backdrop-blur-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-neutral-800/80 pb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-950/80 text-rose-400 border border-rose-800/40">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Can Safely Donate To</h3>
                    <p className="text-[11px] text-neutral-400">If donor is <strong className="text-rose-400">{activeGroup}</strong></p>
                  </div>
                </div>
                <span className="rounded-md bg-neutral-950 px-2.5 py-1 text-xs font-mono font-bold text-rose-400 border border-neutral-800">
                  {recipientsForGroup.length} Recipient Groups
                </span>
              </div>

              <div className="mt-5 grid grid-cols-4 gap-2.5">
                {bloodGroups.map((g) => {
                  const isCompatible = recipientsForGroup.includes(g);
                  return (
                    <div
                      key={`recipient-${g}`}
                      className={`flex flex-col items-center justify-center rounded-xl p-3 border transition ${
                        isCompatible
                          ? 'bg-rose-950/40 border-rose-600/50 text-rose-300 shadow-sm'
                          : 'bg-neutral-950/40 border-neutral-850 text-neutral-600 opacity-40'
                      }`}
                    >
                      <span className="text-base font-black">{g}</span>
                      <span className="text-[10px] font-semibold mt-0.5">
                        {isCompatible ? 'Can Donate' : 'Cannot Donate'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-neutral-800/80 text-xs text-neutral-400">
              <span className="font-semibold text-neutral-300">Clinical Note: </span>
              {rule.isUniversalDonor
                ? 'Type O- has no A, B, or Rh antigens on red blood cells, which prevents immune reaction in all recipients. Essential for acute trauma code.'
                : rule.description}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
