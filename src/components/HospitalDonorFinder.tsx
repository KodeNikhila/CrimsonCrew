import React, { useState, useMemo } from 'react';
import { 
  Search, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Phone, 
  MessageSquare, 
  AlertCircle, 
  Filter, 
  CheckCircle2, 
  UserCheck, 
  Siren, 
  Sparkles, 
  Stethoscope, 
  Lock, 
  Unlock,
  ChevronDown,
  Info
} from 'lucide-react';
import { BloodGroup, AvailabilityStatus, Donor } from '../types';
import { MOCK_DONORS } from '../data/mockData';
import { isBloodCompatible, getCompatibleDonorTypes, BLOOD_COMPATIBILITY_RULES } from '../utils/bloodCompatibility';

interface HospitalDonorFinderProps {
  isVerifiedStaff: boolean;
  onToggleVerification: () => void;
  onOpenEmergencyModalWithDonor: (donor: Donor) => void;
}

export const HospitalDonorFinder: React.FC<HospitalDonorFinderProps> = ({
  isVerifiedStaff,
  onToggleVerification,
  onOpenEmergencyModalWithDonor,
}) => {
  const [selectedRecipientGroup, setSelectedRecipientGroup] = useState<BloodGroup | 'ALL'>('O-');
  const [matchMode, setMatchMode] = useState<'compatible' | 'exact'>('compatible');
  const [selectedAvailability, setSelectedAvailability] = useState<string>('ALL');
  const [maxRadiusKm, setMaxRadiusKm] = useState<number>(10);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'eta' | 'distance' | 'donations'>('eta');
  const [copiedPhoneId, setCopiedPhoneId] = useState<string | null>(null);
  const [smsAlertSentId, setSmsAlertSentId] = useState<string | null>(null);

  const bloodGroups: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

  // Compatible donor groups for the current recipient group
  const compatibleTypes = useMemo(() => {
    if (selectedRecipientGroup === 'ALL') return bloodGroups;
    return getCompatibleDonorTypes(selectedRecipientGroup);
  }, [selectedRecipientGroup]);

  // Filtered Donors
  const filteredDonors = useMemo(() => {
    return MOCK_DONORS.filter((donor) => {
      // Blood Group Match
      if (selectedRecipientGroup !== 'ALL') {
        if (matchMode === 'exact') {
          if (donor.bloodGroup !== selectedRecipientGroup) return false;
        } else {
          if (!isBloodCompatible(donor.bloodGroup, selectedRecipientGroup)) return false;
        }
      }

      // Radius check
      if (donor.distanceKm > maxRadiusKm) return false;

      // Availability check
      if (selectedAvailability !== 'ALL') {
        if (donor.availability !== selectedAvailability) return false;
      }

      // Verified only
      if (verifiedOnly && !donor.verified) return false;

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = donor.name.toLowerCase().includes(q);
        const matchesArea = donor.area.toLowerCase().includes(q);
        const matchesAddress = donor.address.toLowerCase().includes(q);
        if (!matchesName && !matchesArea && !matchesAddress) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'eta') return a.etaMinutes - b.etaMinutes;
      if (sortBy === 'distance') return a.distanceKm - b.distanceKm;
      if (sortBy === 'donations') return b.donationCount - a.donationCount;
      return 0;
    });
  }, [selectedRecipientGroup, matchMode, maxRadiusKm, selectedAvailability, verifiedOnly, searchQuery, sortBy]);

  const handleCopyPhone = (donor: Donor) => {
    if (!isVerifiedStaff) {
      onToggleVerification();
      return;
    }
    navigator.clipboard.writeText(donor.phone);
    setCopiedPhoneId(donor.id);
    setTimeout(() => setCopiedPhoneId(null), 3000);
  };

  const handleSendQuickSms = (donor: Donor) => {
    if (!isVerifiedStaff) {
      onToggleVerification();
      return;
    }
    setSmsAlertSentId(donor.id);
    setTimeout(() => setSmsAlertSentId(null), 4000);
  };

  return (
    <section id="hospital-portal" className="relative py-16 sm:py-24 border-b border-neutral-900 bg-neutral-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-neutral-800/80 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-rose-950/70 border border-rose-800/40 px-3 py-1 text-xs font-semibold text-rose-300">
              <Stethoscope className="h-3.5 w-3.5" />
              <span>Hospital ER & Blood Bank Command Center</span>
            </div>
            <h2 className="font-editorial mt-2 text-3xl sm:text-4xl font-semibold text-white tracking-tight">
              Rapid Donor Dispatch Directory
            </h2>
            <p className="mt-1.5 text-sm text-neutral-400 max-w-2xl">
              Locate and summon verified nearby blood donors matched to your patient’s biological requirements in real time.
            </p>
          </div>

          {/* Verification Badge Status with Switch */}
          <div className="flex items-center gap-3">
            <div className={`rounded-xl border p-3 flex items-center gap-3 ${
              isVerifiedStaff 
                ? 'bg-rose-950/40 border-rose-800/60 text-white' 
                : 'bg-neutral-900/60 border-neutral-800 text-neutral-300'
            }`}>
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                isVerifiedStaff ? 'bg-emerald-600 text-white' : 'bg-neutral-800 text-neutral-400'
              }`}>
                {isVerifiedStaff ? <ShieldCheck className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
              </div>
              <div>
                <p className="text-xs font-bold">
                  {isVerifiedStaff ? 'Hospital Staff Verified' : 'Standard Visitor View'}
                </p>
                <p className="text-[11px] text-neutral-400">
                  {isVerifiedStaff ? 'Emergency contacts unlocked' : 'Contacts protected for privacy'}
                </p>
              </div>
            </div>

            <button
              onClick={onToggleVerification}
              className="rounded-xl border border-neutral-700 bg-neutral-800 px-3.5 py-3 text-xs font-semibold text-white transition hover:bg-neutral-700 active:scale-95"
            >
              {isVerifiedStaff ? 'Lock Mode' : 'Verify as ER Staff'}
            </button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="mt-8 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 backdrop-blur-md">
          {/* Top Filter: Patient Blood Group Selector */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-rose-400">
                1. Patient Blood Group Needed
              </label>
              {selectedRecipientGroup !== 'ALL' && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-neutral-400">Match Logic:</span>
                  <div className="inline-flex rounded-lg bg-neutral-950 p-0.5 border border-neutral-800 text-xs">
                    <button
                      onClick={() => setMatchMode('compatible')}
                      className={`px-2.5 py-1 rounded-md font-medium transition ${
                        matchMode === 'compatible' ? 'bg-rose-600 text-white' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      Safe Compatible Donors
                    </button>
                    <button
                      onClick={() => setMatchMode('exact')}
                      className={`px-2.5 py-1 rounded-md font-medium transition ${
                        matchMode === 'exact' ? 'bg-rose-600 text-white' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      Exact Blood Group Only
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Blood group button bar */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                onClick={() => setSelectedRecipientGroup('ALL')}
                className={`flex-1 sm:flex-none rounded-xl px-4 py-2.5 text-xs font-bold transition border ${
                  selectedRecipientGroup === 'ALL'
                    ? 'bg-rose-600 border-rose-500 text-white shadow-md shadow-rose-950/50'
                    : 'bg-neutral-950/80 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                }`}
              >
                All Groups
              </button>

              {bloodGroups.map((group) => {
                const isSelected = selectedRecipientGroup === group;
                return (
                  <button
                    key={group}
                    onClick={() => setSelectedRecipientGroup(group)}
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-black transition border ${
                      isSelected
                        ? 'bg-gradient-to-r from-rose-600 to-red-700 border-rose-500 text-white shadow-lg shadow-rose-950/60 scale-105'
                        : 'bg-neutral-950/80 border-neutral-800 text-neutral-200 hover:border-rose-900/60 hover:text-white'
                    }`}
                  >
                    <span>{group}</span>
                    {group === 'O-' && (
                      <span className="rounded bg-rose-950 px-1 py-0.2 text-[9px] font-normal text-rose-300 border border-rose-800/40">
                        Univ
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Compatibility Hint bar */}
            {selectedRecipientGroup !== 'ALL' && (
              <div className="mt-3 rounded-lg bg-neutral-950/80 border border-neutral-800/80 p-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-rose-400 shrink-0" />
                  <span className="text-neutral-300">
                    Patient <strong className="text-white">{selectedRecipientGroup}</strong> can safely receive red blood cells from:{' '}
                    <strong className="text-rose-300">
                      {BLOOD_COMPATIBILITY_RULES[selectedRecipientGroup].canReceiveFrom.join(', ')}
                    </strong>
                  </span>
                </div>
                {BLOOD_COMPATIBILITY_RULES[selectedRecipientGroup].isUniversalRecipient && (
                  <span className="rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/40 px-2 py-0.5 text-[11px] font-bold">
                    Universal Recipient (All Groups Compatible)
                  </span>
                )}
                {BLOOD_COMPATIBILITY_RULES[selectedRecipientGroup].isUniversalDonor && (
                  <span className="rounded bg-rose-950/60 text-rose-300 border border-rose-800/40 px-2 py-0.5 text-[11px] font-bold">
                    Universal Donor (Can Only Receive O-)
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Secondary Filters Grid */}
          <div className="mt-6 pt-5 border-t border-neutral-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search by Area or Name */}
            <div>
              <label className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                Area / Hospital Zone Search
              </label>
              <div className="mt-1.5 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. Midtown, Chelsea, Lexington..."
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 py-2 pl-9 pr-3 text-xs text-white placeholder:text-neutral-600 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>
            </div>

            {/* Radius Slider */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                  Proximity Radius
                </label>
                <span className="text-xs font-bold text-rose-400">{maxRadiusKm} km</span>
              </div>
              <div className="mt-2.5">
                <input
                  type="range"
                  min="1"
                  max="25"
                  step="1"
                  value={maxRadiusKm}
                  onChange={(e) => setMaxRadiusKm(Number(e.target.value))}
                  className="w-full accent-rose-600 h-1.5 bg-neutral-800 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-neutral-500 mt-1">
                  <span>1 km (Immediate)</span>
                  <span>10 km</span>
                  <span>25 km (Metro)</span>
                </div>
              </div>
            </div>

            {/* Fastest Availability */}
            <div>
              <label className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                Fastest Availability
              </label>
              <select
                value={selectedAvailability}
                onChange={(e) => setSelectedAvailability(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-rose-500 focus:outline-none"
              >
                <option value="ALL">All Availabilities</option>
                <option value="Available Now">Available Now (&lt; 15 min)</option>
                <option value="Within 1 Hour">Within 1 Hour</option>
                <option value="Within 3 Hours">Within 3 Hours</option>
                <option value="Scheduled Only">Scheduled Only</option>
              </select>
            </div>

            {/* Sort & Verified Toggle */}
            <div className="flex flex-col justify-between">
              <div>
                <label className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                  Sort Donors By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-rose-500 focus:outline-none"
                >
                  <option value="eta">Fastest Response (ETA Minutes)</option>
                  <option value="distance">Nearest Distance (km)</option>
                  <option value="donations">Most Experienced (Donations)</option>
                </select>
              </div>

              <div className="mt-2 flex items-center">
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                    className="rounded border-neutral-800 bg-neutral-950 text-rose-600 focus:ring-rose-500"
                  />
                  <span>Verified screening only</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Results Counter Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-1 text-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-neutral-300">
              Found <strong className="text-white">{filteredDonors.length}</strong> available matching donors within{' '}
              <strong className="text-rose-400">{maxRadiusKm} km</strong>
            </span>
          </div>

          <div className="flex items-center gap-3 text-neutral-400">
            <span>Showing safe cross-match results</span>
            <span>•</span>
            <span className="text-rose-400 font-medium">90-Day Cooldown Safe</span>
          </div>
        </div>

        {/* Donors Card Grid */}
        {filteredDonors.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-neutral-800 bg-neutral-900/30 p-12 text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-neutral-600" />
            <h3 className="mt-4 text-base font-semibold text-white">No Donors Matched Specific Filters</h3>
            <p className="mt-1 text-xs text-neutral-400 max-w-md mx-auto">
              Try expanding your proximity radius slider, switching to "Safe Compatible Donors" mode, or selecting "All Availabilities".
            </p>
            <button
              onClick={() => {
                setSelectedRecipientGroup('ALL');
                setMaxRadiusKm(20);
                setSelectedAvailability('ALL');
                setSearchQuery('');
              }}
              className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-500"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDonors.map((donor) => {
              const isAvailableNow = donor.availability === 'Available Now';
              const isWithinHour = donor.availability === 'Within 1 Hour';

              return (
                <div
                  key={donor.id}
                  className="group relative flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5 backdrop-blur-sm transition-all duration-300 hover:border-rose-900/60 hover:bg-neutral-900/80 shadow-md"
                >
                  {/* Top Card Header */}
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      {/* Avatar & Info */}
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img
                            src={donor.avatarUrl}
                            alt={donor.name}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 rounded-xl object-cover border border-neutral-700"
                          />
                          {donor.verified && (
                            <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
                              <CheckCircle2 className="h-3 w-3" />
                            </span>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-bold text-white group-hover:text-rose-200 transition">
                              {donor.name}
                            </h3>
                          </div>
                          <p className="text-[11px] text-neutral-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="h-3 w-3 text-neutral-500 shrink-0" />
                            <span className="truncate max-w-[140px]">{donor.area}</span>
                          </p>
                        </div>
                      </div>

                      {/* Blood Group Badge */}
                      <div className="flex flex-col items-end">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 via-red-600 to-rose-900 text-white font-black text-base shadow-md shadow-rose-950/70 border border-rose-400/30">
                          {donor.bloodGroup}
                        </div>
                        {selectedRecipientGroup !== 'ALL' && donor.bloodGroup === selectedRecipientGroup && (
                          <span className="mt-1 text-[9px] font-bold text-rose-400">
                            Exact
                          </span>
                        )}
                        {selectedRecipientGroup !== 'ALL' && donor.bloodGroup !== selectedRecipientGroup && (
                          <span className="mt-1 text-[9px] font-bold text-emerald-400">
                            Compatible
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Proximity & ETA bar */}
                    <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-neutral-950/70 p-2.5 border border-neutral-800/80 text-xs">
                      <div>
                        <p className="text-[10px] text-neutral-500">Distance</p>
                        <p className="font-bold text-white flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3 text-rose-400" />
                          <span>{donor.distanceKm} km away</span>
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-neutral-500">Est. Arrival</p>
                        <p className="font-bold text-rose-300 flex items-center gap-1 mt-0.5">
                          <Clock className="h-3 w-3 text-rose-400" />
                          <span>~{donor.etaMinutes} mins ETA</span>
                        </p>
                      </div>
                    </div>

                    {/* Status badges */}
                    <div className="mt-3.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                      {/* Availability status badge */}
                      <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-bold border ${
                        isAvailableNow
                          ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/40'
                          : isWithinHour
                          ? 'bg-amber-950/60 text-amber-300 border-amber-800/40'
                          : 'bg-neutral-800/60 text-neutral-300 border-neutral-700'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          isAvailableNow ? 'bg-emerald-400 animate-ping' : 'bg-neutral-400'
                        }`} />
                        {donor.availability}
                      </span>

                      {donor.antibodyScreened && (
                        <span className="rounded-md bg-neutral-800/80 px-2 py-0.5 font-medium text-neutral-300 border border-neutral-700">
                          Antibody Cleared
                        </span>
                      )}

                      {donor.plateletsEligible && (
                        <span className="rounded-md bg-rose-950/40 px-2 py-0.5 font-medium text-rose-300 border border-rose-800/30">
                          Apheresis
                        </span>
                      )}
                    </div>

                    {/* Donation history info */}
                    <div className="mt-3 flex items-center justify-between text-[11px] text-neutral-400">
                      <span>Donations: <strong className="text-white">{donor.donationCount} times</strong></span>
                      <span>Last: <strong className="text-neutral-300">{donor.lastDonatedDate}</strong></span>
                    </div>
                  </div>

                  {/* Bottom Action / Emergency Contact Section */}
                  <div className="mt-5 pt-3.5 border-t border-neutral-800/80">
                    {isVerifiedStaff ? (
                      /* Verified Hospital User Actions */
                      <div className="space-y-2">
                        <div className="flex items-center justify-between rounded-lg bg-neutral-950 px-2.5 py-1.5 border border-neutral-800 text-xs">
                          <span className="text-neutral-400 font-mono text-[11px]">
                            {donor.phone}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleCopyPhone(donor)}
                              className="rounded px-1.5 py-0.5 text-[10px] text-neutral-400 hover:text-white bg-neutral-800"
                            >
                              {copiedPhoneId === donor.id ? 'Copied!' : 'Copy'}
                            </button>
                            <a
                              href={`tel:${donor.phone}`}
                              className="rounded bg-rose-600/20 text-rose-300 hover:bg-rose-600 hover:text-white px-2 py-0.5 text-[10px] font-semibold transition"
                            >
                              Call Now
                            </a>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => onOpenEmergencyModalWithDonor(donor)}
                            className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-700 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110 active:scale-95"
                          >
                            <Siren className="h-3.5 w-3.5" />
                            <span>Dispatch Alert</span>
                          </button>

                          <button
                            onClick={() => handleSendQuickSms(donor)}
                            className="flex items-center justify-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-800/90 py-2.5 text-xs font-semibold text-neutral-200 transition hover:bg-neutral-700 hover:text-white active:scale-95"
                          >
                            <MessageSquare className="h-3.5 w-3.5 text-rose-400" />
                            <span>{smsAlertSentId === donor.id ? 'SMS Dispatched!' : 'Quick SMS'}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Unverified Visitor Actions */
                      <div>
                        <div className="flex items-center justify-between rounded-lg bg-neutral-950/60 p-2 border border-neutral-800/80 text-xs">
                          <div className="flex items-center gap-2 text-neutral-400">
                            <Lock className="h-3.5 w-3.5 text-neutral-500" />
                            <span className="font-mono text-[11px] text-neutral-500">+1 (555) •••-••••</span>
                          </div>
                          <span className="text-[10px] text-rose-400 font-semibold">Staff Only</span>
                        </div>

                        <button
                          onClick={onToggleVerification}
                          className="mt-2 w-full flex items-center justify-center gap-1.5 rounded-xl border border-rose-900/60 bg-rose-950/40 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-900/60 hover:text-white active:scale-95"
                        >
                          <Unlock className="h-3.5 w-3.5" />
                          <span>Verify Hospital Credentials</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
