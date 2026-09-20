import React, { useState } from 'react';
import { X, Heart, ShieldCheck, CheckCircle2, UserCheck } from 'lucide-react';
import { BloodGroup, AvailabilityStatus, Donor } from '../types';

interface DonorRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterDonor: (newDonor: Donor) => void;
}

export const DonorRegistrationModal: React.FC<DonorRegistrationModalProps> = ({
  isOpen,
  onClose,
  onRegisterDonor,
}) => {
  const [name, setName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O-');
  const [age, setAge] = useState<number>(29);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Female');
  const [area, setArea] = useState('Midtown Health District');
  const [address, setAddress] = useState('450 5th Avenue');
  const [phone, setPhone] = useState('+1 (555) 789-2045');
  const [email, setEmail] = useState('');
  const [plateletsEligible, setPlateletsEligible] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);

  if (!isOpen) return null;

  const bloodGroups: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const createdDonor: Donor = {
      id: `donor-${Date.now()}`,
      name,
      bloodGroup,
      age: Number(age),
      gender,
      area,
      address,
      distanceKm: 1.5,
      etaMinutes: 8,
      availability: 'Available Now',
      verified: true,
      lastDonatedDate: 'Just registered',
      donationCount: 1,
      phone,
      email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@donor-network.org`,
      antibodyScreened: true,
      plateletsEligible,
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250',
      coordinates: { lat: 40.7580, lng: -73.9855 },
    };

    onRegisterDonor(createdDonor);
    setIsRegistered(true);
  };

  const handleClose = () => {
    setIsRegistered(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl border border-rose-900/80 bg-neutral-900 p-6 sm:p-8 shadow-2xl my-8">
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 rounded-full p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
        >
          <X className="h-5 w-5" />
        </button>

        {!isRegistered ? (
          <div>
            <div className="flex items-center gap-3 border-b border-neutral-800 pb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-600 to-red-800 text-white shadow-lg shadow-rose-950/70">
                <Heart className="h-6 w-6 fill-white" />
              </div>
              <div>
                <h3 className="font-editorial text-xl font-bold text-white">
                  Join the Verified Lifesaver Network
                </h3>
                <p className="text-xs text-rose-300">
                  Help local hospitals bridge urgent blood deficits during critical codes.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
              <div>
                <label className="font-bold text-neutral-300 uppercase tracking-wider">
                  Full Legal Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Maya Patel or Alex Morgan"
                  className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-xs text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-neutral-300 uppercase tracking-wider">
                    Confirmed Blood Group
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-xs font-bold text-rose-400 focus:border-rose-500 focus:outline-none"
                  >
                    {bloodGroups.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-neutral-300 uppercase tracking-wider">
                    Age (18 - 65)
                  </label>
                  <input
                    type="number"
                    min="18"
                    max="65"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    required
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-xs text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-neutral-300 uppercase tracking-wider">
                    Neighborhood / Area
                  </label>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Midtown West"
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-xs text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-neutral-300 uppercase tracking-wider">
                    Mobile Phone (For ER SOS)
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-xs text-white focus:border-rose-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-neutral-300 uppercase tracking-wider">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address (for proximity calculation)"
                  className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-xs text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div className="rounded-xl bg-neutral-950 p-3 border border-neutral-800 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer text-neutral-300">
                  <input
                    type="checkbox"
                    checked={plateletsEligible}
                    onChange={(e) => setPlateletsEligible(e.target.checked)}
                    className="rounded border-neutral-700 bg-neutral-900 text-rose-600 focus:ring-rose-500"
                  />
                  <span>I am open to automated Apheresis (Platelet) donations for cancer units</span>
                </label>

                <p className="text-[11px] text-neutral-400">
                  We protect your privacy. Your phone is masked until a verified hospital ER issues an official Code Red alert.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-xl px-4 py-2 text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-rose-600 to-red-700 px-6 py-2.5 font-bold text-white shadow-md hover:brightness-110 active:scale-95 transition"
                >
                  Complete Registration
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="text-center py-5 space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-950 border border-emerald-500/50 text-emerald-400">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <h3 className="font-editorial text-2xl font-bold text-white">
              Welcome to the Network, {name}!
            </h3>
            <p className="text-xs text-neutral-300 max-w-sm mx-auto">
              Your <strong className="text-rose-400">{bloodGroup}</strong> profile has been added to our active donor database. You will only be pinged if an emergency unit in your area requires urgent support.
            </p>

            <button
              onClick={handleClose}
              className="w-full rounded-xl bg-rose-600 py-3 text-xs font-bold text-white hover:bg-rose-500 transition"
            >
              Done & View Directory
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
