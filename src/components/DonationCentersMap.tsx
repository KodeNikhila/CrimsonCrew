import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Navigation, 
  Building2, 
  Calendar, 
  ArrowUpRight,
  ShieldCheck,
  Search,
  Sparkles
} from 'lucide-react';
import { DonationCenter, BloodGroup, StockStatus } from '../types';
import { MOCK_DONATION_CENTERS } from '../data/mockData';

export const DonationCentersMap: React.FC = () => {
  const [selectedCenter, setSelectedCenter] = useState<DonationCenter>(MOCK_DONATION_CENTERS[0]);
  const [filterStockGroup, setFilterStockGroup] = useState<BloodGroup | 'ALL'>('ALL');
  const [appointmentBookedCenter, setAppointmentBookedCenter] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState('');

  const bloodGroups: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

  const filteredCenters = MOCK_DONATION_CENTERS.filter((center) => {
    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      const matchesName = center.name.toLowerCase().includes(q);
      const matchesArea = center.area.toLowerCase().includes(q);
      const matchesAddress = center.address.toLowerCase().includes(q);
      if (!matchesName && !matchesArea && !matchesAddress) return false;
    }

    if (filterStockGroup !== 'ALL') {
      const stock = center.stocks[filterStockGroup];
      if (stock !== 'Critical' && stock !== 'Low') return false;
    }

    return true;
  });

  const getStockBadgeColor = (status: StockStatus) => {
    switch (status) {
      case 'Critical':
        return 'bg-red-500/20 text-red-300 border-red-500/50';
      case 'Low':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'Adequate':
        return 'bg-neutral-800 text-neutral-300 border-neutral-700';
      case 'Surplus':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      default:
        return 'bg-neutral-800 text-neutral-400 border-neutral-700';
    }
  };

  const handleBookAppointment = (centerId: string) => {
    setAppointmentBookedCenter(centerId);
    setTimeout(() => {
      setAppointmentBookedCenter(null);
    }, 4000);
  };

  return (
    <section id="donation-centers" className="relative py-16 sm:py-24 border-b border-neutral-900 bg-neutral-950/90">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-neutral-800/80 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-rose-950/70 border border-rose-800/40 px-3 py-1 text-xs font-semibold text-rose-300">
              <Building2 className="h-3.5 w-3.5" />
              <span>Metropolitan Blood Bank Infrastructure</span>
            </div>
            <h2 className="font-editorial mt-2 text-3xl sm:text-4xl font-semibold text-white tracking-tight">
              Nearby Donation Centers & Live Inventory
            </h2>
            <p className="mt-1.5 text-sm text-neutral-400 max-w-2xl">
              Real-time inventory levels across regional trauma centers, licensed apheresis banks, and community donation drives.
            </p>
          </div>

          {/* Shortage Quick Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-400">Highlight Shortage:</span>
            <select
              value={filterStockGroup}
              onChange={(e) => setFilterStockGroup(e.target.value as any)}
              className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs font-semibold text-rose-300 focus:border-rose-500 focus:outline-none"
            >
              <option value="ALL">All Inventories</option>
              {bloodGroups.map((bg) => (
                <option key={bg} value={bg}>
                  Critical for {bg}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Main Content: Interactive Map & Center Details */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Stylized Tactical Map Canvas */}
          <div className="lg:col-span-7 flex flex-col rounded-2xl border border-neutral-800 bg-neutral-900/50 p-4 sm:p-5 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-neutral-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Navigation className="h-4 w-4 text-rose-500" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Interactive Metro Tactical Map
                </span>
              </div>
              <span className="text-[11px] text-neutral-400 font-mono">
                Click any center pin to view live stocks
              </span>
            </div>

            {/* Map Canvas Visual Area */}
            <div className="mt-4 relative h-[380px] sm:h-[440px] w-full rounded-xl bg-gradient-to-b from-neutral-950 via-[#100b0d] to-neutral-950 border border-neutral-800/80 overflow-hidden shadow-inner flex items-center justify-center">
              {/* Background Metro Grid Lines & Topography */}
              <svg className="absolute inset-0 h-full w-full opacity-25" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e11d48" strokeWidth="0.5" strokeOpacity="0.4" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid-pattern)" />
                {/* Stylized River contour */}
                <path
                  d="M 120 0 C 180 120, 220 200, 260 440"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="8"
                  strokeOpacity="0.15"
                />
                <path
                  d="M 120 0 C 180 120, 220 200, 260 440"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeOpacity="0.3"
                  strokeDasharray="4 4"
                />
              </svg>

              {/* District Watermarks */}
              <span className="absolute top-8 left-12 text-[10px] font-mono tracking-widest text-neutral-700 uppercase select-none">
                Upper Manhattan Sector
              </span>
              <span className="absolute bottom-10 right-12 text-[10px] font-mono tracking-widest text-neutral-700 uppercase select-none">
                East River Medical Belt
              </span>

              {/* Map Pins for all Donation Centers */}
              {MOCK_DONATION_CENTERS.map((center) => {
                const isSelected = selectedCenter.id === center.id;
                const hasCriticalO = center.stocks['O-'] === 'Critical';

                return (
                  <button
                    key={center.id}
                    onClick={() => setSelectedCenter(center)}
                    style={{
                      left: `${center.mapCoordinates.x}%`,
                      top: `${center.mapCoordinates.y}%`,
                    }}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 hover:scale-125 focus:outline-none z-20"
                  >
                    {/* Pulsing halo if critical shortage */}
                    {hasCriticalO && (
                      <span className="absolute -inset-2.5 rounded-full bg-red-600/30 animate-ping" />
                    )}

                    <div className={`relative flex items-center justify-center rounded-xl p-2 shadow-xl border transition ${
                      isSelected
                        ? 'bg-rose-600 border-white text-white ring-4 ring-rose-500/30 scale-110'
                        : hasCriticalO
                        ? 'bg-red-950/90 border-red-500 text-red-300 hover:bg-rose-600 hover:text-white'
                        : 'bg-neutral-900/90 border-neutral-700 text-neutral-200 hover:bg-neutral-800'
                    }`}>
                      <Building2 className="h-4 w-4" />
                    </div>

                    {/* Pin label tooltip */}
                    <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap rounded-lg px-2 py-1 text-[10px] font-bold shadow-lg border transition pointer-events-none ${
                      isSelected
                        ? 'bg-rose-600 border-rose-400 text-white opacity-100 z-30'
                        : 'bg-neutral-950/95 border-neutral-800 text-neutral-300 opacity-0 group-hover:opacity-100'
                    }`}>
                      <div className="flex items-center gap-1">
                        <span>{center.name.split(' ')[0]}</span>
                        {hasCriticalO && <span className="text-red-300 font-normal">• O- Alert</span>}
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Map Legend */}
              <div className="absolute bottom-3 left-3 rounded-xl bg-neutral-950/85 backdrop-blur-md p-2.5 border border-neutral-800 text-[10px] space-y-1">
                <div className="flex items-center gap-1.5 text-neutral-300">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                  <span>Critical Deficit (O- / B-)</span>
                </div>
                <div className="flex items-center gap-1.5 text-neutral-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>Adequate Supplies</span>
                </div>
              </div>
            </div>

            {/* Metro Centers quick selector bar */}
            <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
              {filteredCenters.map((center) => (
                <button
                  key={center.id}
                  onClick={() => setSelectedCenter(center)}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-medium transition border ${
                    selectedCenter.id === center.id
                      ? 'bg-rose-950/80 border-rose-500 text-rose-200'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                  }`}
                >
                  {center.name.split(' ')[0]} ({center.distanceKm} km)
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Selected Center Live Inventory & Appointment Card */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 backdrop-blur-md">
            <div>
              {/* Center Status Badge */}
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-950/80 px-2.5 py-1 text-[11px] font-bold text-rose-300 border border-rose-800/50">
                  <Building2 className="h-3.5 w-3.5" />
                  {selectedCenter.type}
                </span>

                <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold border ${
                  selectedCenter.openNow
                    ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/40'
                    : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${selectedCenter.openNow ? 'bg-emerald-400' : 'bg-neutral-400'}`} />
                  {selectedCenter.openNow ? 'Open Now' : 'Closed'}
                </span>
              </div>

              {/* Title & Address */}
              <h3 className="font-editorial mt-3 text-xl font-bold text-white">
                {selectedCenter.name}
              </h3>
              <p className="mt-1 text-xs text-neutral-300 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                <span>{selectedCenter.address} ({selectedCenter.distanceKm} km away • ~{selectedCenter.etaMinutes} min)</span>
              </p>

              {/* Emergency Hotline & Hours */}
              <div className="mt-4 rounded-xl bg-neutral-950/80 p-3 border border-neutral-800/80 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-neutral-500" />
                    Hours:
                  </span>
                  <span className="font-semibold text-neutral-200">{selectedCenter.openHours}</span>
                </div>

                <div className="flex items-center justify-between border-t border-neutral-800/60 pt-2">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-rose-400" />
                    Emergency Helpline:
                  </span>
                  <a
                    href={`tel:${selectedCenter.emergencyHelpline}`}
                    className="font-bold text-rose-300 hover:text-rose-200"
                  >
                    {selectedCenter.emergencyHelpline}
                  </a>
                </div>
              </div>

              {/* Real-Time Stock Status Matrix by Blood Group */}
              <div className="mt-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400">
                    Live Blood Units Stock Matrix
                  </h4>
                  <span className="text-[10px] text-neutral-500">Updated 4m ago</span>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2">
                  {bloodGroups.map((group) => {
                    const status = selectedCenter.stocks[group];
                    return (
                      <div
                        key={group}
                        className={`flex flex-col items-center justify-center rounded-xl p-2.5 border transition ${getStockBadgeColor(
                          status
                        )}`}
                      >
                        <span className="font-black text-sm">{group}</span>
                        <span className="text-[10px] mt-0.5 font-semibold">{status}</span>
                      </div>
                    );
                  })}
                </div>

                {selectedCenter.stocks['O-'] === 'Critical' && (
                  <div className="mt-3 rounded-lg bg-red-950/40 border border-red-800/40 p-2.5 text-xs text-red-200 flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>High Urgency Shortage:</strong> O-Negative units have dropped below emergency safety reserve threshold. Walk-in donors prioritized.
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions for this Center */}
            <div className="mt-6 pt-4 border-t border-neutral-800/80 space-y-2.5">
              <button
                onClick={() => handleBookAppointment(selectedCenter.id)}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-700 py-3 text-xs font-bold text-white shadow-md hover:brightness-110 active:scale-95 transition"
              >
                <Calendar className="h-4 w-4" />
                <span>
                  {appointmentBookedCenter === selectedCenter.id
                    ? 'Appointment Confirmed! Check Email/SMS'
                    : 'Schedule Priority Donation Slot'}
                </span>
              </button>

              <div className="flex gap-2">
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(selectedCenter.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-950 py-2.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white transition"
                >
                  <Navigation className="h-3.5 w-3.5 text-rose-400" />
                  <span>Get Driving Directions</span>
                </a>

                <a
                  href={`tel:${selectedCenter.phone}`}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-2.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white transition"
                >
                  <Phone className="h-3.5 w-3.5 text-neutral-400" />
                  <span>Call Desk</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
