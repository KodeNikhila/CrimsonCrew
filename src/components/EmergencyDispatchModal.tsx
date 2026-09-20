import React, { useState } from 'react';
import { 
  X, 
  Siren, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Building2, 
  Phone, 
  Radio, 
  Send
} from 'lucide-react';
import { BloodGroup, UrgencyLevel, Donor } from '../types';

interface EmergencyDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedDonor: Donor | null;
  onDispatchSuccess: (details: { bloodGroup: BloodGroup; hospital: string; units: number }) => void;
}

export const EmergencyDispatchModal: React.FC<EmergencyDispatchModalProps> = ({
  isOpen,
  onClose,
  preselectedDonor,
  onDispatchSuccess,
}) => {
  const [hospitalName, setHospitalName] = useState('St. Jude Metropolitan Trauma Center');
  const [department, setDepartment] = useState('Trauma Bay 1 (Acute Resuscitation)');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(preselectedDonor ? preselectedDonor.bloodGroup : 'O-');
  const [unitsNeeded, setUnitsNeeded] = useState<number>(3);
  const [urgency, setUrgency] = useState<UrgencyLevel>('Code Red (Life Critical)');
  const [requesterStaff, setRequesterStaff] = useState('Dr. Sarah Lin, MD (Chief Resident ER)');
  const [contactPhone, setContactPhone] = useState('+1 (555) 911-2831');
  const [isDispatched, setIsDispatched] = useState(false);
  const [countdown, setCountdown] = useState(15);

  if (!isOpen) return null;

  const bloodGroups: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsDispatched(true);
    onDispatchSuccess({ bloodGroup, hospital: hospitalName, units: unitsNeeded });
  };

  const handleReset = () => {
    setIsDispatched(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-xl rounded-3xl border border-rose-800/80 bg-neutral-900 p-6 sm:p-8 shadow-2xl my-8">
        {/* Close button */}
        <button
          onClick={handleReset}
          className="absolute top-5 right-5 rounded-full p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
        >
          <X className="h-5 w-5" />
        </button>

        {!isDispatched ? (
          <div>
            {/* Modal Header */}
            <div className="flex items-center gap-3 border-b border-neutral-800 pb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-600 to-red-800 text-white shadow-lg shadow-rose-950/70">
                <Siren className="h-6 w-6 animate-pulse" />
              </div>
              <div>
                <h3 className="font-editorial text-xl font-bold text-white">
                  Hospital Emergency Blood Requisition
                </h3>
                <p className="text-xs text-rose-300 font-medium">
                  {preselectedDonor 
                    ? `Direct Priority Dispatch to ${preselectedDonor.name} (${preselectedDonor.bloodGroup})`
                    : 'Real-Time Rapid Broadcast to Nearest Compatible Donors'}
                </p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {/* Urgency Tier */}
              <div>
                <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                  Urgency Tier
                </label>
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setUrgency('Code Red (Life Critical)')}
                    className={`rounded-xl p-2.5 text-xs font-bold border transition text-left ${
                      urgency === 'Code Red (Life Critical)'
                        ? 'bg-rose-950 border-rose-500 text-rose-200 shadow-sm'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <span className="block text-red-400">Code Red</span>
                    <span className="text-[10px] font-normal text-neutral-400">Immediate (&lt; 15 min)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUrgency('Code Orange (Urgent Surgery)')}
                    className={`rounded-xl p-2.5 text-xs font-bold border transition text-left ${
                      urgency === 'Code Orange (Urgent Surgery)'
                        ? 'bg-amber-950 border-amber-500 text-amber-200 shadow-sm'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <span className="block text-amber-400">Code Orange</span>
                    <span className="text-[10px] font-normal text-neutral-400">Urgent OR (&lt; 2 hrs)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUrgency('Code Yellow (Routine Reserve)')}
                    className={`rounded-xl p-2.5 text-xs font-bold border transition text-left ${
                      urgency === 'Code Yellow (Routine Reserve)'
                        ? 'bg-neutral-800 border-neutral-600 text-neutral-200 shadow-sm'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <span className="block text-neutral-300">Code Yellow</span>
                    <span className="text-[10px] font-normal text-neutral-400">Scheduled replenishment</span>
                  </button>
                </div>
              </div>

              {/* Blood Group & Units */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                    Patient Blood Group Needed
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-sm font-bold text-rose-300 focus:border-rose-500 focus:outline-none"
                  >
                    {bloodGroups.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg} {bg === 'O-' ? '(Universal Donor)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                    Units of Packed RBCs
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    {[1, 2, 3, 4, 6].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setUnitsNeeded(num)}
                        className={`flex-1 rounded-xl py-2 text-xs font-bold border transition ${
                          unitsNeeded === num
                            ? 'bg-rose-600 border-rose-500 text-white'
                            : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                        }`}
                      >
                        {num} {num === 1 ? 'Unit' : 'Units'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Hospital & Department */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                    Hospital Facility
                  </label>
                  <input
                    type="text"
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    required
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                    Department / Unit
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    required
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Requester & Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                    Requesting Physician / Coordinator
                  </label>
                  <input
                    type="text"
                    value={requesterStaff}
                    onChange={(e) => setRequesterStaff(e.target.value)}
                    required
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                    ER Direct Callback Line
                  </label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    required
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-rose-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Warning note */}
              <div className="rounded-xl bg-rose-950/40 border border-rose-800/40 p-3 text-xs text-rose-300 flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span>
                  Emergency dispatch triggers high-priority push notifications and secure SMS with hospital coordinates to verified nearby donors.
                </span>
              </div>

              {/* Actions */}
              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-4 py-2.5 text-xs font-medium text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-950/70 hover:brightness-110 active:scale-95 transition"
                >
                  <Radio className="h-4 w-4 animate-ping" />
                  <span>Execute Emergency Dispatch</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Dispatched Confirmation View */
          <div className="text-center py-4 space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-950 border border-emerald-500/50 text-emerald-400 shadow-xl">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div>
              <h3 className="font-editorial text-2xl font-bold text-white">
                Emergency Dispatch Successfully Transmitted!
              </h3>
              <p className="mt-1.5 text-xs text-neutral-300 max-w-md mx-auto">
                Priority telemetry sent to <strong className="text-rose-400">4 verified {bloodGroup} donors</strong> within a 5 km radius of {hospitalName}.
              </p>
            </div>

            {/* Tracking Card */}
            <div className="rounded-2xl border border-neutral-800 bg-neutral-950 p-4 text-left space-y-2.5 text-xs">
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-400">Tracking Code:</span>
                <span className="font-mono font-bold text-rose-400">HEMA-EMERG-2026-991A</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Facility / Bay:</span>
                <span className="font-semibold text-white">{hospitalName} ({department})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Requisition:</span>
                <span className="font-bold text-rose-300">{unitsNeeded} Units of {bloodGroup} Blood</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">First Estimated Arrival:</span>
                <span className="font-bold text-emerald-400">~8 to 12 Minutes</span>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="w-full rounded-xl bg-gradient-to-r from-rose-600 to-red-700 py-3 text-xs font-bold text-white hover:brightness-110 transition"
            >
              Return to Hospital Command Center
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
