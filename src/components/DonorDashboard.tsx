import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Droplet,
  HeartHandshake,
  LogOut,
  Search,
  UserCircle,
} from 'lucide-react';
import {
  BloodGroup,
  DonorAccountRecord,
  DonorDonationEntry,
  HospitalAccountRecord,
  PortalBloodRequest,
} from '../types';
import {
  loadDonorAvailabilityMap,
  loadDonorHistoryMap,
  saveDonorAvailabilityMap,
  saveDonorHistoryMap,
} from '../data/dashboardStore';
import { BLOOD_COMPATIBILITY_RULES, isBloodCompatible } from '../utils/bloodCompatibility';

type DonorPanel =
  | 'home'
  | 'profile'
  | 'blood-details'
  | 'requests'
  | 'history'
  | 'notifications'
  | 'request-details'
  | 'request-status'
  | 'availability';

interface DonorDashboardProps {
  donor: DonorAccountRecord;
  hospitals?: HospitalAccountRecord[];
  bloodRequests: PortalBloodRequest[];
  onUpdateDonor: (updated: DonorAccountRecord) => void;
  onAcceptRequest: (requestId: string, donorName: string, donorId?: string) => void;
  onDeclineRequest: (requestId: string, donorId: string, donorName?: string) => void;
  onLogout: () => void;
  onNotify: (message: string, type?: 'success' | 'alert') => void;
}

const BLOOD_GROUPS: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

export const DonorDashboard: React.FC<DonorDashboardProps> = ({
  donor,
  hospitals = [],
  bloodRequests,
  onUpdateDonor,
  onAcceptRequest,
  onDeclineRequest,
  onLogout,
  onNotify,
}) => {
  const [activePanel, setActivePanel] = useState<DonorPanel>('home');
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [availabilityMap, setAvailabilityMap] = useState<Record<string, boolean>>(() =>
    loadDonorAvailabilityMap()
  );
  const [historyMap, setHistoryMap] = useState<Record<string, DonorDonationEntry[]>>(() =>
    loadDonorHistoryMap()
  );

  const isAvailable = availabilityMap[donor.id] ?? true;

  const [profileForm, setProfileForm] = useState({
    fullName: donor.fullName,
    mobileNumber: donor.mobileNumber,
    email: donor.email,
    bloodGroup: donor.bloodGroup,
    houseStreet: donor.houseStreet,
    city: donor.city,
    state: donor.state,
    pincode: donor.pincode,
  });

  const [historyForm, setHistoryForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    center: 'Regional Blood Centre',
    units: 1,
    type: 'Whole Blood' as DonorDonationEntry['type'],
  });

  const myHistory: DonorDonationEntry[] = historyMap[donor.id] || [
    {
      id: `hist-seed-${donor.id}`,
      date: '2026-08-18',
      center: `${donor.city} Blood Bank`,
      bloodGroup: donor.bloodGroup,
      units: 1,
      type: 'Whole Blood',
    },
  ];

  const lastDonationDate = myHistory[0]?.date || 'No previous record';
  const daysSinceLast = useMemo(() => {
    if (!myHistory[0]?.date) return 180;
    const diff = Date.now() - new Date(myHistory[0].date).getTime();
    return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
  }, [myHistory]);

  const isEligible = daysSinceLast >= 90;
  const compatibility = BLOOD_COMPATIBILITY_RULES[donor.bloodGroup];

  const compatibleRequests = useMemo(
    () =>
      bloodRequests.filter((r) => isBloodCompatible(donor.bloodGroup, r.bloodGroup)),
    [bloodRequests, donor.bloodGroup]
  );

  const notifications = useMemo(() => {
    const list: {
      id: string;
      requestId?: string;
      title: string;
      detail: string;
      tone: 'urgent' | 'info';
    }[] = [];
    compatibleRequests.forEach((r) => {
      list.push({
        id: `notif-${r.id}`,
        requestId: r.id,
        title: `${r.urgency} Match: ${r.bloodGroup} needed`,
        detail: `${r.hospitalName} (${r.department}) needs ${r.units} unit(s). Your ${donor.bloodGroup} blood is compatible.`,
        tone: r.urgency === 'Critical' ? 'urgent' : 'info',
      });
    });
    list.push({
      id: 'eligibility-info',
      title: isEligible ? 'Eligible to Donate Now' : 'Cooldown Period Active',
      detail: isEligible
        ? `It has been ${daysSinceLast} days since your last donation (${lastDonationDate}).`
        : `${90 - daysSinceLast} days remaining before your next whole blood donation.`,
      tone: 'info',
    });
    return list;
  }, [compatibleRequests, donor.bloodGroup, isEligible, daysSinceLast, lastDonationDate]);

  const selectedRequest = useMemo(
    () => bloodRequests.find((r) => r.id === selectedRequestId) || null,
    [bloodRequests, selectedRequestId]
  );

  const selectedHospital = useMemo(() => {
    if (!selectedRequest) return null;
    const reqName = selectedRequest.hospitalName.toLowerCase();
    return (
      hospitals.find(
        (h) =>
          h.name.toLowerCase() === reqName ||
          reqName.includes(h.name.toLowerCase()) ||
          h.name.toLowerCase().includes(reqName)
      ) || null
    );
  }, [hospitals, selectedRequest]);

  const openRequestDetails = (requestId: string) => {
    setSelectedRequestId(requestId);
    setActivePanel('request-details');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: DonorAccountRecord = {
      ...donor,
      fullName: profileForm.fullName.trim() || donor.fullName,
      mobileNumber: profileForm.mobileNumber.trim() || donor.mobileNumber,
      email: profileForm.email.trim() || donor.email,
      bloodGroup: profileForm.bloodGroup,
      bloodGroupLabel: `${profileForm.bloodGroup} (${profileForm.bloodGroup.endsWith('+') ? 'Positive' : 'Negative'})`,
      houseStreet: profileForm.houseStreet.trim(),
      city: profileForm.city.trim(),
      state: profileForm.state.trim(),
      pincode: profileForm.pincode.trim(),
    };
    onUpdateDonor(updated);
    onNotify('Profile updated and saved locally.', 'success');
  };

  const handleToggleAvailability = (nextStatus: boolean) => {
    const next = { ...availabilityMap, [donor.id]: nextStatus };
    setAvailabilityMap(next);
    saveDonorAvailabilityMap(next);
    onNotify(
      `Donation availability set to ${nextStatus ? 'Available' : 'Unavailable'}.`,
      nextStatus ? 'success' : 'alert'
    );
  };

  const handleAddHistory = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: DonorDonationEntry = {
      id: `hist-${Date.now()}`,
      date: historyForm.date,
      center: historyForm.center.trim() || `${donor.city} Blood Bank`,
      bloodGroup: donor.bloodGroup,
      units: Number(historyForm.units) || 1,
      type: historyForm.type,
    };
    const nextList = [entry, ...myHistory].sort((a, b) => (a.date < b.date ? 1 : -1));
    const nextMap = { ...historyMap, [donor.id]: nextList };
    setHistoryMap(nextMap);
    saveDonorHistoryMap(nextMap);
    onNotify('Donation history entry saved.', 'success');
  };

  const rows: {
    id: DonorPanel;
    title: string;
    description: string;
    icon: React.ReactNode;
    pill?: string;
  }[] = [
    {
      id: 'profile',
      title: 'My Profile',
      description: 'View and update personal information, contact details and blood group.',
      icon: <UserCircle className="h-6 w-6 text-rose-400" strokeWidth={1.75} />,
    },
    {
      id: 'blood-details',
      title: 'My Blood Details',
      description: 'Blood group, last donation date and donation eligibility.',
      icon: <Droplet className="h-6 w-6 text-rose-400" strokeWidth={1.75} />,
      pill: donor.bloodGroup,
    },
    {
      id: 'requests',
      title: 'Blood Requests',
      description: 'View blood requests from patients or hospitals.',
      icon: <Search className="h-6 w-6 text-rose-400" strokeWidth={1.75} />,
      pill: String(bloodRequests.filter((r) => r.status === 'Open').length),
    },
    {
      id: 'history',
      title: 'Donation History',
      description: 'Track previous blood donations.',
      icon: <HeartHandshake className="h-6 w-6 text-rose-400" strokeWidth={1.75} />,
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Receive blood donation requests and updates.',
      icon: <Bell className="h-6 w-6 text-rose-400" strokeWidth={1.75} />,
      pill: String(notifications.length),
    },
    {
      id: 'availability',
      title: 'Donation Availability',
      description: 'Set availability status: Available / Unavailable.',
      icon: <Calendar className="h-6 w-6 text-rose-400" strokeWidth={1.75} />,
      pill: isAvailable ? 'Available' : 'Unavailable',
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white px-5 py-7 sm:px-10 sm:py-10">
      <div className="mx-auto max-w-4xl">
        {/* Top Header matching Reference Image 2 */}
        <header className="flex items-center justify-between gap-4">
          <div className="text-lg sm:text-xl font-bold tracking-[0.06em] uppercase text-white">
            CRIMSON CREW
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-800 bg-neutral-950 px-3.5 py-1.5 text-xs font-semibold text-neutral-300 hover:border-rose-500/60 hover:text-white transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </header>

        {activePanel === 'home' ? (
          <div className="mt-7">
            <div className="pb-6 border-b border-neutral-800/80">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Welcome, Donor!
              </h1>
              <p className="mt-3 text-xs sm:text-sm font-medium tracking-[0.08em] uppercase text-neutral-300">
                INDIVIDUAL DONOR DASHBOARD
              </p>
              <p className="mt-1.5 text-xs text-neutral-500">
                {donor.fullName} • {donor.bloodGroupLabel} • {donor.city}, {donor.state}
              </p>
            </div>

            {/* 6 Stacked Action Rows matching Reference Image 2 */}
            <div className="divide-y divide-neutral-800/80">
              {rows.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => setActivePanel(row.id)}
                  className="group w-full text-left py-6 px-2 -mx-2 rounded-xl hover:bg-neutral-900/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      {row.icon}
                      <h2 className="text-xl font-bold text-white group-hover:text-rose-200 transition-colors">
                        {row.title}
                      </h2>
                    </div>
                    {row.pill && (
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          row.pill === 'Available'
                            ? 'bg-emerald-950/70 border-emerald-700/50 text-emerald-300'
                            : row.pill === 'Unavailable'
                            ? 'bg-neutral-900 border-neutral-700 text-neutral-400'
                            : 'bg-rose-950/70 border-rose-700/50 text-rose-300'
                        }`}
                      >
                        {row.pill}
                      </span>
                    )}
                  </div>
                  <p className="mt-2.5 text-sm sm:text-base text-neutral-300">
                    {row.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Sub-Panel Workspace View */
          <div className="mt-8">
            <button
              type="button"
              onClick={() => {
                if (activePanel === 'request-status') {
                  setActivePanel('request-details');
                } else if (activePanel === 'request-details') {
                  setActivePanel('notifications');
                } else {
                  setActivePanel('home');
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:text-white hover:border-rose-500/50 transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>
                {activePanel === 'request-status'
                  ? 'Back to Request Details'
                  : activePanel === 'request-details'
                  ? 'Back to Notifications'
                  : 'Back to Donor Dashboard'}
              </span>
            </button>

            {/* 1. My Profile */}
            {activePanel === 'profile' && (
              <form onSubmit={handleSaveProfile} className="mt-6 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 space-y-4">
                <h2 className="text-2xl font-bold">My Profile</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <label className="text-xs text-neutral-400">
                    Full Name
                    <input
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="text-xs text-neutral-400">
                    Blood Group
                    <select
                      value={profileForm.bloodGroup}
                      onChange={(e) => setProfileForm({ ...profileForm, bloodGroup: e.target.value as BloodGroup })}
                      className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    >
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs text-neutral-400">
                    Mobile Number
                    <input
                      type="tel"
                      value={profileForm.mobileNumber}
                      onChange={(e) => setProfileForm({ ...profileForm, mobileNumber: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="text-xs text-neutral-400">
                    Email Address
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="sm:col-span-2 text-xs text-neutral-400">
                    House / Street Address
                    <input
                      type="text"
                      value={profileForm.houseStreet}
                      onChange={(e) => setProfileForm({ ...profileForm, houseStreet: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="text-xs text-neutral-400">
                    District / City
                    <input
                      type="text"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="text-xs text-neutral-400">
                    State
                    <input
                      type="text"
                      value={profileForm.state}
                      onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-rose-600 hover:bg-rose-500 px-6 py-2.5 text-sm font-bold text-white cursor-pointer"
                >
                  Save Changes
                </button>
              </form>
            )}

            {/* 2. My Blood Details */}
            {activePanel === 'blood-details' && (
              <div className="mt-6 space-y-5">
                <h2 className="text-2xl font-bold">My Blood Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl border border-rose-800/50 bg-rose-950/30 p-5">
                    <div className="text-xs text-rose-300">Blood Group</div>
                    <div className="mt-2 text-4xl font-black text-white">{donor.bloodGroup}</div>
                    <div className="text-xs text-neutral-400 mt-1">{donor.bloodGroupLabel}</div>
                  </div>
                  <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5">
                    <div className="text-xs text-neutral-400">Last Donation Date</div>
                    <div className="mt-2 text-xl font-bold text-white">{lastDonationDate}</div>
                    <div className="text-xs text-neutral-500 mt-1">{daysSinceLast} days ago</div>
                  </div>
                  <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5">
                    <div className="text-xs text-neutral-400">Eligibility Status</div>
                    <div className={`mt-2 text-xl font-bold ${isEligible ? 'text-emerald-400' : 'text-amber-300'}`}>
                      {isEligible ? 'Eligible to Donate' : 'In Cooldown'}
                    </div>
                    <div className="text-xs text-neutral-500 mt-1">
                      {isEligible ? '90-day interval satisfied' : `${90 - daysSinceLast} days remaining`}
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3 text-sm">
                  <p className="text-neutral-300">{compatibility.description}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-neutral-500">Can Donate To</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {compatibility.canDonateTo.map((bg) => (
                          <span key={bg} className="rounded-lg bg-rose-950 border border-rose-700/40 px-2.5 py-1 text-xs font-bold text-rose-300">
                            {bg}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wider text-neutral-500">Can Receive From</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {compatibility.canReceiveFrom.map((bg) => (
                          <span key={bg} className="rounded-lg bg-neutral-800 border border-neutral-700 px-2.5 py-1 text-xs font-bold text-neutral-200">
                            {bg}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Blood Requests */}
            {activePanel === 'requests' && (
              <div className="mt-6 space-y-3">
                <h2 className="text-2xl font-bold">Blood Requests</h2>
                <p className="text-sm text-neutral-400">
                  Requests compatible with your <span className="text-rose-300 font-semibold">{donor.bloodGroup}</span> blood group are highlighted.
                </p>
                {bloodRequests.map((req) => {
                  const compatible = isBloodCompatible(donor.bloodGroup, req.bloodGroup);
                  return (
                    <div
                      key={req.id}
                      className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        compatible ? 'border-rose-700/50 bg-rose-950/20' : 'border-neutral-800 bg-neutral-900/60'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-rose-950 border border-rose-700/40 px-2.5 py-0.5 text-xs font-bold text-rose-300">
                            {req.bloodGroup} • {req.units} unit(s)
                          </span>
                          <span className="text-[11px] font-semibold text-neutral-300">{req.urgency}</span>
                          {compatible && (
                            <span className="rounded bg-emerald-950 border border-emerald-700/50 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              Compatible Match
                            </span>
                          )}
                        </div>
                        <p className="mt-2 font-bold text-white">{req.hospitalName}</p>
                        <p className="text-xs text-neutral-400">{req.department} • {req.notes}</p>
                      </div>
                      {req.status === 'Open' ? (
                        <button
                          type="button"
                          onClick={() => onAcceptRequest(req.id, donor.fullName, donor.id)}
                          disabled={!compatible}
                          className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition ${
                            compatible
                              ? 'bg-rose-600 hover:bg-rose-500 text-white cursor-pointer'
                              : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                          }`}
                        >
                          Accept Request
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 shrink-0">
                          <CheckCircle2 className="h-4 w-4" />
                          {req.status}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* 4. Donation History */}
            {activePanel === 'history' && (
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form onSubmit={handleAddHistory} className="lg:col-span-5 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3">
                  <h2 className="text-xl font-bold">Log Past Donation</h2>
                  <input
                    type="date"
                    value={historyForm.date}
                    onChange={(e) => setHistoryForm({ ...historyForm, date: e.target.value })}
                    className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="text"
                    value={historyForm.center}
                    onChange={(e) => setHistoryForm({ ...historyForm, center: e.target.value })}
                    placeholder="Donation Centre / Hospital"
                    className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={historyForm.type}
                      onChange={(e) => setHistoryForm({ ...historyForm, type: e.target.value as DonorDonationEntry['type'] })}
                      className="rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    >
                      <option value="Whole Blood">Whole Blood</option>
                      <option value="Platelets">Platelets</option>
                      <option value="Plasma">Plasma</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={2}
                      value={historyForm.units}
                      onChange={(e) => setHistoryForm({ ...historyForm, units: Number(e.target.value) })}
                      className="rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <button type="submit" className="w-full rounded-xl bg-rose-600 hover:bg-rose-500 py-2.5 text-sm font-bold text-white cursor-pointer">
                    Add Entry
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  <h2 className="text-xl font-bold">Previous Donations ({myHistory.length})</h2>
                  {myHistory.map((h) => (
                    <div key={h.id} className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-white">{h.center}</p>
                        <p className="text-xs text-neutral-400 mt-0.5">{h.date} • {h.type}</p>
                      </div>
                      <span className="rounded-lg bg-rose-950 border border-rose-700/40 px-2.5 py-1 text-xs font-bold text-rose-300">
                        {h.bloodGroup} • {h.units} unit(s)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Notifications */}
            {activePanel === 'notifications' && (
              <div className="mt-6 space-y-3">
                <h2 className="text-2xl font-bold">Notifications</h2>
                {notifications.map((n) =>
                  n.requestId ? (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => openRequestDetails(n.requestId!)}
                      className={`w-full text-left rounded-2xl border p-4 flex items-center justify-between gap-4 transition cursor-pointer ${
                        n.tone === 'urgent'
                          ? 'border-rose-700/50 bg-rose-950/25 hover:border-rose-500/80'
                          : 'border-neutral-800 bg-neutral-900/70 hover:border-neutral-600'
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-white text-sm">{n.title}</p>
                        <p className="text-xs text-neutral-300 mt-1">{n.detail}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-neutral-400 shrink-0" />
                    </button>
                  ) : (
                    <div
                      key={n.id}
                      className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4"
                    >
                      <p className="font-semibold text-white text-sm">{n.title}</p>
                      <p className="text-xs text-neutral-300 mt-1">{n.detail}</p>
                    </div>
                  )
                )}
              </div>
            )}

            {/* 5a. Blood Donation Request Details */}
            {activePanel === 'request-details' && selectedRequest && (() => {
              const hasAccepted =
                selectedRequest.acceptedBy === donor.fullName ||
                (selectedRequest.status === 'Donor Accepted' && Boolean(selectedRequest.acceptedBy));
              const hasDeclined = Boolean(selectedRequest.declinedBy?.includes(donor.id));
              const locationValue =
                selectedRequest.hospitalLocation ||
                (selectedHospital
                  ? `${selectedHospital.address}, ${selectedHospital.city}, ${selectedHospital.state}`
                  : 'Hospital Campus');
              const contactValue =
                selectedRequest.contactNumber ||
                selectedHospital?.contactNumber ||
                selectedHospital?.authorizedPersonMobile ||
                'Not provided';
              const requiredDateValue =
                selectedRequest.requiredDate || selectedRequest.createdAt.slice(0, 10);

              const detailsList = [
                { label: 'Patient Name', value: selectedRequest.patientName || `${selectedRequest.department} Case` },
                { label: 'Required Blood Group', value: selectedRequest.bloodGroup },
                { label: 'Units Required', value: `${selectedRequest.units} unit(s)` },
                { label: 'Urgency Level', value: selectedRequest.urgency },
                { label: 'Hospital Name', value: selectedRequest.hospitalName },
                { label: 'Hospital Location', value: locationValue },
                { label: 'Contact Number', value: contactValue },
                { label: 'Required Donation Date', value: requiredDateValue },
              ];

              return (
                <div className="mt-6 space-y-6">
                  <h2 className="text-2xl sm:text-3xl font-bold text-white">
                    Blood Donation Request Details
                  </h2>

                  <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 divide-y divide-neutral-800/80">
                    {detailsList.map((item, idx) => (
                      <div
                        key={item.label}
                        className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                      >
                        <span className="text-xs sm:text-sm text-neutral-400">
                          {idx + 1}. {item.label}
                        </span>
                        <span className="text-sm sm:text-base font-semibold text-white">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => onAcceptRequest(selectedRequest.id, donor.fullName, donor.id)}
                      className={`flex-1 rounded-xl px-5 py-3 text-sm font-bold transition cursor-pointer ${
                        hasAccepted && !hasDeclined
                          ? 'bg-emerald-700 text-white'
                          : 'bg-rose-600 hover:bg-rose-500 text-white'
                      }`}
                    >
                      {hasAccepted && !hasDeclined ? 'Accepted' : 'Accept Request'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeclineRequest(selectedRequest.id, donor.id, donor.fullName)}
                      className={`flex-1 rounded-xl border px-5 py-3 text-sm font-bold transition cursor-pointer ${
                        hasDeclined
                          ? 'border-rose-600/60 bg-rose-950/40 text-rose-200'
                          : 'border-neutral-700 bg-neutral-900 hover:border-neutral-500 text-neutral-200'
                      }`}
                    >
                      {hasDeclined ? 'Declined' : 'Decline Request'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePanel('request-status')}
                      className="flex-1 rounded-xl border border-neutral-700 bg-black hover:border-rose-500/60 hover:text-white px-5 py-3 text-sm font-bold text-neutral-200 transition cursor-pointer"
                    >
                      View Request Status
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* 5b. Request Status */}
            {activePanel === 'request-status' && selectedRequest && (() => {
              const hasDeclined = Boolean(selectedRequest.declinedBy?.includes(donor.id));
              const hasAccepted =
                !hasDeclined &&
                (selectedRequest.acceptedBy === donor.fullName ||
                  selectedRequest.status === 'Donor Accepted' ||
                  selectedRequest.status === 'Fulfilled');

              const donorResponse = hasAccepted
                ? 'Accepted'
                : hasDeclined
                ? 'Declined'
                : 'Pending';

              const approvalStatus = hasDeclined
                ? 'Not Applicable'
                : selectedRequest.approvalStatus ||
                  (selectedRequest.status === 'Fulfilled'
                    ? 'Fulfilled'
                    : hasAccepted
                    ? 'Pending Review'
                    : 'Awaiting Donor Response');

              const appointmentDate = hasAccepted
                ? selectedRequest.appointmentDate ||
                  selectedRequest.requiredDate ||
                  selectedRequest.createdAt.slice(0, 10)
                : 'Not scheduled';

              const statusFields = [
                { label: 'Request ID', value: selectedRequest.id },
                { label: 'Donor Response', value: donorResponse },
                { label: 'Approval Status', value: approvalStatus },
                { label: 'Donation Appointment Date', value: appointmentDate },
              ];

              return (
                <div className="mt-6 space-y-6">
                  <h2 className="text-2xl sm:text-3xl font-bold text-white">
                    Request Status
                  </h2>

                  <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 divide-y divide-neutral-800/80">
                    {statusFields.map((field) => (
                      <div
                        key={field.label}
                        className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                      >
                        <span className="text-xs sm:text-sm text-neutral-400">
                          {field.label}
                        </span>
                        <span className="text-sm sm:text-base font-semibold text-white">
                          {field.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* 6. Donation Availability */}
            {activePanel === 'availability' && (
              <div className="mt-6 max-w-xl rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 space-y-5">
                <h2 className="text-2xl font-bold">Donation Availability</h2>
                <p className="text-sm text-neutral-300">
                  Set your current status so hospitals know whether you can respond to urgent blood donation requests.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggleAvailability(true)}
                    className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                      isAvailable
                        ? 'border-emerald-500 bg-emerald-950/40 text-emerald-200'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-600'
                    }`}
                  >
                    <div className="text-base font-bold">Available</div>
                    <div className="text-xs mt-1 opacity-80">Ready to receive emergency calls</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleAvailability(false)}
                    className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                      !isAvailable
                        ? 'border-rose-500 bg-rose-950/40 text-rose-200'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-600'
                    }`}
                  >
                    <div className="text-base font-bold">Unavailable</div>
                    <div className="text-xs mt-1 opacity-80">Temporarily pause alerts</div>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
