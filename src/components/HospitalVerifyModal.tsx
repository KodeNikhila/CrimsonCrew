import React, { useState } from 'react';
import { X, ShieldCheck, Stethoscope, Building2, Lock, KeyRound } from 'lucide-react';

interface HospitalVerifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: () => void;
}

export const HospitalVerifyModal: React.FC<HospitalVerifyModalProps> = ({
  isOpen,
  onClose,
  onVerify,
}) => {
  const [hospitalId, setHospitalId] = useState('HOSP-NY-8924');
  const [medicalLicense, setMedicalLicense] = useState('MD-91823');
  const [hospitalName, setHospitalName] = useState('St. Jude Trauma & Surgical Center');

  if (!isOpen) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    onVerify();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md rounded-3xl border border-rose-800/80 bg-neutral-900 p-6 sm:p-7 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rounded-full p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 border-b border-neutral-800 pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-red-800 text-white shadow-md">
            <Stethoscope className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-editorial text-lg font-bold text-white">
              Hospital Staff Credentialing
            </h3>
            <p className="text-xs text-rose-300">
              Unlock direct emergency contact & donor dispatch channels.
            </p>
          </div>
        </div>

        <form onSubmit={handleConfirm} className="mt-5 space-y-3.5 text-xs">
          <div>
            <label className="font-bold text-neutral-300 uppercase tracking-wider">
              Hospital Affiliation
            </label>
            <input
              type="text"
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-neutral-300 uppercase tracking-wider">
                Hospital Org ID
              </label>
              <input
                type="text"
                value={hospitalId}
                onChange={(e) => setHospitalId(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white font-mono focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="font-bold text-neutral-300 uppercase tracking-wider">
                NPI / Medical Lic #
              </label>
              <input
                type="text"
                value={medicalLicense}
                onChange={(e) => setMedicalLicense(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-white font-mono focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl bg-neutral-950 p-3 border border-neutral-800 text-neutral-400 leading-relaxed text-[11px]">
            <span className="text-white font-semibold">Compliance Note:</span> All emergency donor contact views and automated SMS dispatches are recorded in accordance with HIPAA & medical privacy guidelines.
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-700 py-3 text-xs font-bold text-white shadow-md hover:brightness-110 active:scale-95 transition"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Confirm & Unlock Emergency Controls</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onVerify();
                onClose();
              }}
              className="w-full py-2 text-[11px] text-neutral-400 hover:text-rose-300 transition"
            >
              Quick One-Click Demo Mode (ER Privileges)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
