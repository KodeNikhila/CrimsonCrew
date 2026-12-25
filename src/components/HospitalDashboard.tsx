import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Droplet,
  HeartPulse,
  Minus,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import {
  BloodGroup,
  DonationAppointment,
  DonorAccountRecord,
  HospitalAccountRecord,
  PortalBloodRequest,
  StaffMember,
  TransfusionRecord,
} from '../types';
import {
  HospitalSettings,
  loadAppointments,
  loadHospitalSettings,
  loadInventory,
  loadStaff,
  loadTransfusions,
  saveAppointments,
  saveHospitalSettings,
  saveInventory,
  saveStaff,
  saveTransfusions,
} from '../data/dashboardStore';

type HospitalPanel =
  | 'home'
  | 'inventory'
  | 'requests'
  | 'donors'
  | 'transfusions'
  | 'scheduling'
  | 'notifications'
  | 'profile'
  | 'reports'
  | 'staff'
  | 'settings';

interface HospitalDashboardProps {
  hospital: HospitalAccountRecord;
  donors: DonorAccountRecord[];
  bloodRequests: PortalBloodRequest[];
  onCreateRequest: (req: PortalBloodRequest) => void;
  onUpdateRequestStatus: (id: string, status: PortalBloodRequest['status']) => void;
  onLogout: () => void;
  onNotify: (message: string, type?: 'success' | 'alert') => void;
}

const BLOOD_GROUPS: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

export const HospitalDashboard: React.FC<HospitalDashboardProps> = ({
  hospital,
  donors,
  bloodRequests,
  onCreateRequest,
  onUpdateRequestStatus,
  onLogout,
  onNotify,
}) => {
  const [activePanel, setActivePanel] = useState<HospitalPanel>('home');
  const [inventory, setInventory] = useState<Record<BloodGroup, number>>(() => loadInventory());
  const [transfusions, setTransfusions] = useState<TransfusionRecord[]>(() => loadTransfusions());
  const [appointments, setAppointments] = useState<DonationAppointment[]>(() => loadAppointments());
  const [staffList, setStaffList] = useState<StaffMember[]>(() => loadStaff());
  const [settings, setSettings] = useState<HospitalSettings>(() => loadHospitalSettings());
  const [donorSearch, setDonorSearch] = useState('');
  const [donorBloodFilter, setDonorBloodFilter] = useState<string>('ALL');

  // Forms state
  const [reqForm, setReqForm] = useState({
    bloodGroup: 'O-' as BloodGroup,
    units: 2,
    urgency: 'Critical' as PortalBloodRequest['urgency'],
    department: 'Emergency Trauma Bay',
    notes: '',
  });

  const [trForm, setTrForm] = useState({
    patientName: '',
    patientId: '',
    bloodGroup: 'O+' as BloodGroup,
    units: 1,
    date: new Date().toISOString().slice(0, 10),
    clinician: hospital.authorizedPersonName,
    notes: '',
  });

  const [aptForm, setAptForm] = useState({
    donorName: donors[0]?.fullName || '',
    bloodGroup: donors[0]?.bloodGroup || ('O+' as BloodGroup),
    date: new Date().toISOString().slice(0, 10),
    time: '10:00',
    type: 'Whole Blood' as DonationAppointment['type'],
  });

  const [staffForm, setStaffForm] = useState({
    name: '',
    role: '',
    department: 'Blood Centre',
    contact: '',
  });

  const updateUnits = (bg: BloodGroup, delta: number) => {
    setInventory((prev) => {
      const next = { ...prev, [bg]: Math.max(0, (prev[bg] ?? 0) + delta) };
      saveInventory(next);
      return next;
    });
  };

  const getStockStatus = (count: number) => {
    if (count <= settings.criticalThreshold) return { label: 'Critical', cls: 'text-rose-300 bg-rose-950/70 border-rose-700/50' };
    if (count <= settings.lowStockThreshold) return { label: 'Low', cls: 'text-amber-300 bg-amber-950/60 border-amber-700/50' };
    return { label: 'Adequate', cls: 'text-emerald-300 bg-emerald-950/60 border-emerald-700/50' };
  };

  const notifications = useMemo(() => {
    const alerts: { id: string; title: string; detail: string; tone: 'critical' | 'info' | 'success' }[] = [];
    BLOOD_GROUPS.forEach((bg) => {
      if (inventory[bg] <= settings.criticalThreshold) {
        alerts.push({
          id: `inv-${bg}`,
          title: `Critical Stock Alert: ${bg}`,
          detail: `Only ${inventory[bg]} units remaining in storage.`,
          tone: 'critical',
        });
      }
    });
    bloodRequests.forEach((r) => {
      if (r.status === 'Donor Accepted') {
        alerts.push({
          id: `acc-${r.id}`,
          title: `Donor Accepted Request (${r.bloodGroup})`,
          detail: `${r.acceptedBy || 'A registered donor'} responded for ${r.units} unit(s) at ${r.department}.`,
          tone: 'success',
        });
      } else if (r.status === 'Open' && r.urgency === 'Critical') {
        alerts.push({
          id: `open-${r.id}`,
          title: `Open Critical Request: ${r.bloodGroup}`,
          detail: `${r.units} unit(s) requested for ${r.department}.`,
          tone: 'info',
        });
      }
    });
    return alerts;
  }, [inventory, settings.criticalThreshold, bloodRequests]);

  const filteredDonors = useMemo(() => {
    const q = donorSearch.trim().toLowerCase();
    return donors.filter((d) => {
      if (donorBloodFilter !== 'ALL' && d.bloodGroup !== donorBloodFilter) return false;
      if (!q) return true;
      return (
        d.fullName.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.mobileNumber.toLowerCase().includes(q) ||
        d.username.toLowerCase().includes(q)
      );
    });
  }, [donors, donorSearch, donorBloodFilter]);

  const totalUnits = Object.values(inventory).reduce((sum, v) => sum + v, 0);

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const newReq: PortalBloodRequest = {
      id: `req-${Date.now()}`,
      patientName: `${reqForm.department.trim() || 'Emergency Ward'} Case`,
      hospitalName: hospital.name,
      hospitalLocation: `${hospital.address}, ${hospital.city}, ${hospital.state} ${hospital.pincode}`.trim(),
      contactNumber: hospital.contactNumber || hospital.authorizedPersonMobile,
      requiredDate: new Date().toISOString().slice(0, 10),
      bloodGroup: reqForm.bloodGroup,
      units: Number(reqForm.units) || 1,
      urgency: reqForm.urgency,
      department: reqForm.department.trim() || 'Emergency Ward',
      notes: reqForm.notes.trim() || 'Standard hospital blood request.',
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    onCreateRequest(newReq);
    setReqForm({ ...reqForm, notes: '' });
    onNotify(`Blood request created: ${newReq.units} unit(s) of ${newReq.bloodGroup} (${newReq.urgency}).`, 'success');
  };

  const handleAddTransfusion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trForm.patientName.trim()) return;
    const entry: TransfusionRecord = {
      id: `tr-${Date.now()}`,
      patientName: trForm.patientName.trim(),
      patientId: trForm.patientId.trim() || `PT-${Math.floor(1000 + Math.random() * 9000)}`,
      bloodGroup: trForm.bloodGroup,
      units: Number(trForm.units) || 1,
      date: trForm.date,
      clinician: trForm.clinician.trim() || hospital.authorizedPersonName,
      notes: trForm.notes.trim() || 'Transfusion logged in portal.',
    };
    const next = [entry, ...transfusions];
    setTransfusions(next);
    saveTransfusions(next);
    setTrForm({ ...trForm, patientName: '', patientId: '', notes: '' });
    onNotify(`Transfusion record saved for ${entry.patientName}.`, 'success');
  };

  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptForm.donorName.trim()) return;
    const matched = donors.find((d) => d.fullName === aptForm.donorName);
    const entry: DonationAppointment = {
      id: `apt-${Date.now()}`,
      donorName: aptForm.donorName,
      bloodGroup: matched?.bloodGroup || aptForm.bloodGroup,
      date: aptForm.date,
      time: aptForm.time,
      type: aptForm.type,
      status: 'Scheduled',
    };
    const next = [entry, ...appointments];
    setAppointments(next);
    saveAppointments(next);
    onNotify(`Appointment scheduled for ${entry.donorName} on ${entry.date}.`, 'success');
  };

  const handleToggleAptStatus = (id: string) => {
    const next = appointments.map((a) =>
      a.id === id
        ? { ...a, status: a.status === 'Scheduled' ? ('Completed' as const) : ('Scheduled' as const) }
        : a
    );
    setAppointments(next);
    saveAppointments(next);
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffForm.name.trim() || !staffForm.role.trim()) return;
    const member: StaffMember = {
      id: `st-${Date.now()}`,
      name: staffForm.name.trim(),
      role: staffForm.role.trim(),
      department: staffForm.department.trim() || 'Hospital Ops',
      contact: staffForm.contact.trim() || 'On-call',
    };
    const next = [...staffList, member];
    setStaffList(next);
    saveStaff(next);
    setStaffForm({ name: '', role: '', department: 'Blood Centre', contact: '' });
    onNotify(`Added ${member.name} to Staff Management.`, 'success');
  };

  const handleRemoveStaff = (id: string) => {
    const next = staffList.filter((s) => s.id !== id);
    setStaffList(next);
    saveStaff(next);
  };

  const updateSettings = (patch: Partial<HospitalSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveHospitalSettings(next);
      return next;
    });
  };

  const primaryCards: {
    id: HospitalPanel;
    title: string;
    description: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'inventory',
      title: 'Blood Inventory',
      description: 'Manage available blood units.',
      icon: <Droplet className="h-6 w-6 text-rose-400" strokeWidth={1.75} />,
    },
    {
      id: 'requests',
      title: 'Blood Requests',
      description: 'Create and manage blood requests.',
      icon: <ClipboardList className="h-6 w-6 text-rose-400" strokeWidth={1.75} />,
      badge: bloodRequests.filter((r) => r.status === 'Open').length,
    },
    {
      id: 'donors',
      title: 'Donor Management',
      description: 'View and manage registered donors.',
      icon: <Users className="h-6 w-6 text-rose-400" strokeWidth={1.75} />,
    },
    {
      id: 'transfusions',
      title: 'Blood Transfusion Records',
      description: 'Maintain transfusion records.',
      icon: <HeartPulse className="h-6 w-6 text-rose-400" strokeWidth={1.75} />,
    },
    {
      id: 'scheduling',
      title: 'Donation Scheduling',
      description: 'Schedule donor appointments.',
      icon: <CalendarCheck className="h-6 w-6 text-rose-400" strokeWidth={1.75} />,
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Receive donor and request updates.',
      icon: <Bell className="h-6 w-6 text-rose-400" strokeWidth={1.75} />,
      badge: notifications.length,
    },
  ];

  const secondaryLinks: {
    label: string;
    panelId?: HospitalPanel;
    action: () => void;
  }[] = [
    { label: 'Hospital Profile', panelId: 'profile', action: () => setActivePanel('profile') },
    { label: 'Reports and Analytics', panelId: 'reports', action: () => setActivePanel('reports') },
    { label: 'Staff Management', panelId: 'staff', action: () => setActivePanel('staff') },
    { label: 'Settings', panelId: 'settings', action: () => setActivePanel('settings') },
    { label: 'Logout', action: onLogout },
  ];

  return (
    <div className="min-h-screen bg-black text-white px-5 py-7 sm:px-10 sm:py-10">
      <div className="mx-auto max-w-5xl">
        {/* Top Bar with Navigation Buttons on the Right */}
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-neutral-800/80">
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-lg sm:text-xl font-bold tracking-[0.06em] uppercase text-white">
              CRIMSON CREW
            </div>
            <span className="inline-flex items-center rounded-full bg-emerald-950/90 border border-emerald-700/50 px-3 py-0.5 text-[11px] font-semibold text-emerald-400">
              Hospital Portal
            </span>
          </div>

          <nav
            aria-label="Hospital dashboard actions"
            className="flex flex-wrap items-center gap-2 lg:justify-end"
          >
            {secondaryLinks.map((item) => {
              const isActive = item.panelId && activePanel === item.panelId;
              const isLogout = item.label === 'Logout';
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                    isLogout
                      ? 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-rose-500/60 hover:text-rose-300'
                      : isActive
                      ? 'border-rose-500/70 bg-rose-950/40 text-rose-200'
                      : 'border-neutral-800 bg-neutral-900/80 text-neutral-200 hover:border-neutral-600 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Dashboard Home */}
        {activePanel === 'home' ? (
          <div className="mt-8">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Hospital Dashboard
              </h1>
              <p className="mt-3 text-xs sm:text-sm font-medium tracking-[0.08em] uppercase text-neutral-300">
                HOSPITAL ADMINISTRATION PANEL
              </p>
              <p className="mt-1.5 text-xs text-neutral-500">
                {hospital.name} • {hospital.registrationNumber}
              </p>
            </div>

            {/* 6 Primary Buttons in 2-Column Grid */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
              {primaryCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActivePanel(card.id)}
                  className="group text-left rounded-2xl p-4 -mx-4 transition-colors hover:bg-neutral-900/70 focus:outline-none focus:ring-1 focus:ring-rose-500/50 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    {card.icon}
                    {card.badge ? (
                      <span className="rounded-full bg-rose-950 border border-rose-700/50 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                        {card.badge}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-3 text-xl font-bold text-white group-hover:text-rose-200 transition-colors">
                    {card.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-neutral-300">
                    {card.description}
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
              onClick={() => setActivePanel('home')}
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:text-white hover:border-rose-500/50 transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Hospital Dashboard</span>
            </button>

            {/* 1. Blood Inventory */}
            {activePanel === 'inventory' && (
              <div className="mt-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">Blood Inventory</h2>
                    <p className="text-sm text-neutral-400 mt-1">
                      Manage available blood units across all 8 groups. Total reserve: <span className="text-white font-semibold">{totalUnits} units</span>.
                    </p>
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {BLOOD_GROUPS.map((bg) => {
                    const status = getStockStatus(inventory[bg]);
                    return (
                      <div key={bg} className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-black text-white">{bg}</span>
                          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${status.cls}`}>
                            {status.label}
                          </span>
                        </div>
                        <div className="my-4 text-3xl font-bold text-rose-300">
                          {inventory[bg]} <span className="text-xs font-normal text-neutral-400">units</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateUnits(bg, -1)}
                            className="flex-1 inline-flex items-center justify-center rounded-lg border border-neutral-700 bg-neutral-950 py-1.5 hover:border-rose-500/60 transition cursor-pointer"
                            aria-label={`Remove unit of ${bg}`}
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateUnits(bg, 1)}
                            className="flex-1 inline-flex items-center justify-center rounded-lg bg-rose-600 py-1.5 hover:bg-rose-500 transition cursor-pointer"
                            aria-label={`Add unit of ${bg}`}
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. Blood Requests */}
            {activePanel === 'requests' && (
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form onSubmit={handleSubmitRequest} className="lg:col-span-5 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-4">
                  <h2 className="text-xl font-bold">Create Blood Request</h2>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-neutral-400">
                      Blood Group
                      <select
                        value={reqForm.bloodGroup}
                        onChange={(e) => setReqForm({ ...reqForm, bloodGroup: e.target.value as BloodGroup })}
                        className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                      >
                        {BLOOD_GROUPS.map((bg) => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs text-neutral-400">
                      Units Needed
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={reqForm.units}
                        onChange={(e) => setReqForm({ ...reqForm, units: Number(e.target.value) })}
                        className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-neutral-400">
                      Urgency
                      <select
                        value={reqForm.urgency}
                        onChange={(e) => setReqForm({ ...reqForm, urgency: e.target.value as PortalBloodRequest['urgency'] })}
                        className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                      >
                        <option value="Critical">Critical</option>
                        <option value="Urgent">Urgent</option>
                        <option value="Routine">Routine</option>
                      </select>
                    </label>
                    <label className="text-xs text-neutral-400">
                      Department
                      <input
                        type="text"
                        value={reqForm.department}
                        onChange={(e) => setReqForm({ ...reqForm, department: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                      />
                    </label>
                  </div>
                  <label className="block text-xs text-neutral-400">
                    Clinical Notes
                    <textarea
                      rows={3}
                      value={reqForm.notes}
                      onChange={(e) => setReqForm({ ...reqForm, notes: e.target.value })}
                      placeholder="Optional patient/ward context"
                      className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-rose-600 hover:bg-rose-500 py-2.5 text-sm font-bold text-white transition cursor-pointer"
                  >
                    Publish Request
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  <h2 className="text-xl font-bold">Active & Recent Requests ({bloodRequests.length})</h2>
                  {bloodRequests.map((req) => (
                    <div key={req.id} className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-rose-950 border border-rose-700/50 px-2.5 py-0.5 text-xs font-bold text-rose-300">
                            {req.bloodGroup} • {req.units} unit(s)
                          </span>
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            req.urgency === 'Critical' ? 'bg-red-950 text-red-300' : req.urgency === 'Urgent' ? 'bg-amber-950 text-amber-300' : 'bg-neutral-800 text-neutral-300'
                          }`}>
                            {req.urgency}
                          </span>
                          <span className="text-[11px] text-neutral-500">{req.status}</span>
                        </div>
                        <p className="mt-2 text-sm font-semibold text-white">{req.department}</p>
                        <p className="text-xs text-neutral-400">{req.notes}</p>
                        {req.acceptedBy && (
                          <p className="mt-1 text-xs text-emerald-400">Accepted by: {req.acceptedBy}</p>
                        )}
                      </div>
                      {req.status !== 'Fulfilled' && (
                        <button
                          type="button"
                          onClick={() => onUpdateRequestStatus(req.id, 'Fulfilled')}
                          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-emerald-700/50 bg-emerald-950/60 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/60 transition cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Mark Fulfilled</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Donor Management */}
            {activePanel === 'donors' && (
              <div className="mt-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">Donor Management</h2>
                    <p className="text-sm text-neutral-400 mt-1">{donors.length} registered donor accounts stored locally.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <div className="relative">
                      <Search className="h-4 w-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={donorSearch}
                        onChange={(e) => setDonorSearch(e.target.value)}
                        placeholder="Search donors..."
                        className="rounded-xl border border-neutral-800 bg-neutral-900 pl-9 pr-3 py-2 text-xs text-white"
                      />
                    </div>
                    <select
                      value={donorBloodFilter}
                      onChange={(e) => setDonorBloodFilter(e.target.value)}
                      className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-white"
                    >
                      <option value="ALL">All Groups</option>
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-5 overflow-x-auto rounded-2xl border border-neutral-800 bg-neutral-900/60">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-900 text-neutral-400 uppercase text-[10px] border-b border-neutral-800">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Blood Group</th>
                        <th className="px-4 py-3">City / State</th>
                        <th className="px-4 py-3">Mobile</th>
                        <th className="px-4 py-3">Username</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800/70">
                      {filteredDonors.map((d) => (
                        <tr key={d.id} className="hover:bg-neutral-800/40">
                          <td className="px-4 py-3 font-semibold text-white">{d.fullName}</td>
                          <td className="px-4 py-3 text-rose-300 font-bold">{d.bloodGroupLabel}</td>
                          <td className="px-4 py-3 text-neutral-300">{d.city}, {d.state}</td>
                          <td className="px-4 py-3 font-mono text-neutral-300">{d.mobileNumber}</td>
                          <td className="px-4 py-3 font-mono text-emerald-400">{d.username}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. Blood Transfusion Records */}
            {activePanel === 'transfusions' && (
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form onSubmit={handleAddTransfusion} className="lg:col-span-5 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3">
                  <h2 className="text-xl font-bold">Log Transfusion Record</h2>
                  <input
                    type="text"
                    required
                    value={trForm.patientName}
                    onChange={(e) => setTrForm({ ...trForm, patientName: e.target.value })}
                    placeholder="Patient Name / Case Label"
                    className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={trForm.patientId}
                      onChange={(e) => setTrForm({ ...trForm, patientId: e.target.value })}
                      placeholder="Patient ID"
                      className="rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                    <input
                      type="date"
                      value={trForm.date}
                      onChange={(e) => setTrForm({ ...trForm, date: e.target.value })}
                      className="rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={trForm.bloodGroup}
                      onChange={(e) => setTrForm({ ...trForm, bloodGroup: e.target.value as BloodGroup })}
                      className="rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    >
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={trForm.units}
                      onChange={(e) => setTrForm({ ...trForm, units: Number(e.target.value) })}
                      className="rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <input
                    type="text"
                    value={trForm.notes}
                    onChange={(e) => setTrForm({ ...trForm, notes: e.target.value })}
                    placeholder="Outcome / notes"
                    className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                  />
                  <button type="submit" className="w-full rounded-xl bg-rose-600 hover:bg-rose-500 py-2.5 text-sm font-bold text-white cursor-pointer">
                    Save Record
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  <h2 className="text-xl font-bold">Transfusion Records ({transfusions.length})</h2>
                  {transfusions.map((rec) => (
                    <div key={rec.id} className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{rec.patientName} <span className="text-xs font-mono text-neutral-400">({rec.patientId})</span></span>
                        <span className="rounded-lg bg-rose-950 border border-rose-700/50 px-2 py-0.5 text-xs font-bold text-rose-300">
                          {rec.bloodGroup} • {rec.units} unit(s)
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-neutral-400">{rec.date} • {rec.clinician}</p>
                      <p className="mt-1 text-xs text-neutral-300">{rec.notes}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Donation Scheduling */}
            {activePanel === 'scheduling' && (
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form onSubmit={handleAddAppointment} className="lg:col-span-5 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3">
                  <h2 className="text-xl font-bold">Schedule Appointment</h2>
                  <select
                    value={aptForm.donorName}
                    onChange={(e) => setAptForm({ ...aptForm, donorName: e.target.value })}
                    className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                  >
                    {donors.map((d) => (
                      <option key={d.id} value={d.fullName}>{d.fullName} ({d.bloodGroup})</option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="date"
                      value={aptForm.date}
                      onChange={(e) => setAptForm({ ...aptForm, date: e.target.value })}
                      className="rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                    <input
                      type="time"
                      value={aptForm.time}
                      onChange={(e) => setAptForm({ ...aptForm, time: e.target.value })}
                      className="rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <select
                    value={aptForm.type}
                    onChange={(e) => setAptForm({ ...aptForm, type: e.target.value as DonationAppointment['type'] })}
                    className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                  >
                    <option value="Whole Blood">Whole Blood</option>
                    <option value="Platelets">Platelets</option>
                    <option value="Plasma">Plasma</option>
                  </select>
                  <button type="submit" className="w-full rounded-xl bg-rose-600 hover:bg-rose-500 py-2.5 text-sm font-bold text-white cursor-pointer">
                    Schedule Donor
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  <h2 className="text-xl font-bold">Upcoming Appointments ({appointments.length})</h2>
                  {appointments.map((apt) => (
                    <div key={apt.id} className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-white">{apt.donorName} <span className="text-rose-300 text-xs">({apt.bloodGroup})</span></p>
                        <p className="text-xs text-neutral-400 mt-0.5">{apt.date} at {apt.time} • {apt.type}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleAptStatus(apt.id)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          apt.status === 'Completed'
                            ? 'border-emerald-700/50 bg-emerald-950/60 text-emerald-300'
                            : 'border-neutral-700 bg-neutral-950 text-neutral-200 hover:border-rose-500/50'
                        }`}
                      >
                        {apt.status}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. Notifications */}
            {activePanel === 'notifications' && (
              <div className="mt-6 space-y-3">
                <h2 className="text-2xl font-bold">Notifications</h2>
                {notifications.length === 0 ? (
                  <p className="text-sm text-neutral-400">No urgent alerts right now.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-2xl border p-4 ${
                        n.tone === 'critical'
                          ? 'border-rose-700/50 bg-rose-950/30'
                          : n.tone === 'success'
                          ? 'border-emerald-700/50 bg-emerald-950/25'
                          : 'border-neutral-800 bg-neutral-900/70'
                      }`}
                    >
                      <p className="font-semibold text-white text-sm">{n.title}</p>
                      <p className="text-xs text-neutral-300 mt-1">{n.detail}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* 7. Hospital Profile */}
            {activePanel === 'profile' && (
              <div className="mt-6 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6">
                <div className="flex items-center gap-3 pb-4 border-b border-neutral-800">
                  <Building2 className="h-6 w-6 text-rose-400" />
                  <div>
                    <h2 className="text-2xl font-bold">{hospital.name}</h2>
                    <p className="text-xs text-neutral-400">{hospital.type} • {hospital.registrationNumber}</p>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <InfoRow label="Address" value={`${hospital.address}, ${hospital.city}, ${hospital.state} (Pin: ${hospital.pincode})`} />
                  <InfoRow label="Hospital Contact" value={`${hospital.contactNumber} • ${hospital.officialEmail}`} />
                  <InfoRow label="Authorized Person" value={`${hospital.authorizedPersonName} (${hospital.designation})`} />
                  <InfoRow label="Authorized Contact" value={`${hospital.authorizedPersonMobile} • ${hospital.authorizedPersonEmail}`} />
                  <InfoRow label="License / Authority" value={`${hospital.licenseNumber} (${hospital.issuingAuthority})`} />
                  <InfoRow label="Certificate Validity" value={`${hospital.dateOfRegistration} → ${hospital.expiryDate}`} />
                  <InfoRow label="Certificate File" value={hospital.certificateFilename} />
                  <InfoRow label="Blood Centre / Bank" value={hospital.operatesBloodCentre ? 'Yes — Operates On-Site' : 'No'} />
                </div>
              </div>
            )}

            {/* 8. Reports and Analytics */}
            {activePanel === 'reports' && (
              <div className="mt-6 space-y-6">
                <h2 className="text-2xl font-bold">Reports and Analytics</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <MetricTile label="Total Blood Units" value={String(totalUnits)} />
                  <MetricTile label="Registered Donors" value={String(donors.length)} />
                  <MetricTile label="Open Requests" value={String(bloodRequests.filter((r) => r.status === 'Open').length)} />
                  <MetricTile label="Transfusions Logged" value={String(transfusions.length)} />
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3">
                  <h3 className="text-sm font-bold text-neutral-200">Inventory Distribution by Blood Group</h3>
                  {BLOOD_GROUPS.map((bg) => {
                    const pct = Math.min(100, Math.round((inventory[bg] / 30) * 100));
                    return (
                      <div key={bg} className="flex items-center gap-3 text-xs">
                        <span className="w-10 font-bold text-white">{bg}</span>
                        <div className="flex-1 h-2.5 rounded-full bg-neutral-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${inventory[bg] <= settings.criticalThreshold ? 'bg-rose-500' : 'bg-emerald-500'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-16 text-right text-neutral-300">{inventory[bg]} units</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 9. Staff Management */}
            {activePanel === 'staff' && (
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form onSubmit={handleAddStaff} className="lg:col-span-5 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3">
                  <h2 className="text-xl font-bold">Add Staff Member</h2>
                  <input
                    type="text"
                    required
                    value={staffForm.name}
                    onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                    placeholder="Full Name"
                    className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="text"
                    required
                    value={staffForm.role}
                    onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                    placeholder="Role / Designation"
                    className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="text"
                    value={staffForm.department}
                    onChange={(e) => setStaffForm({ ...staffForm, department: e.target.value })}
                    placeholder="Department"
                    className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="text"
                    value={staffForm.contact}
                    onChange={(e) => setStaffForm({ ...staffForm, contact: e.target.value })}
                    placeholder="Extension / Contact"
                    className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                  />
                  <button type="submit" className="w-full rounded-xl bg-rose-600 hover:bg-rose-500 py-2.5 text-sm font-bold text-white cursor-pointer">
                    Add Staff
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  <h2 className="text-xl font-bold">Authorized Team</h2>
                  <div className="rounded-2xl border border-emerald-800/50 bg-emerald-950/20 p-4">
                    <p className="font-bold text-white">{hospital.authorizedPersonName}</p>
                    <p className="text-xs text-emerald-300">{hospital.designation} (Primary Account Holder)</p>
                    <p className="text-xs text-neutral-400 mt-0.5">{hospital.authorizedPersonMobile} • {hospital.authorizedPersonEmail}</p>
                  </div>
                  {staffList.map((m) => (
                    <div key={m.id} className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-white">{m.name}</p>
                        <p className="text-xs text-neutral-400">{m.role} • {m.department} • {m.contact}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveStaff(m.id)}
                        className="p-2 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-neutral-800 cursor-pointer"
                        aria-label={`Remove ${m.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 10. Settings */}
            {activePanel === 'settings' && (
              <div className="mt-6 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 max-w-xl space-y-5">
                <h2 className="text-2xl font-bold">Settings</h2>
                <label className="block text-sm text-neutral-300">
                  Critical Stock Alert Threshold (units)
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={settings.criticalThreshold}
                    onChange={(e) => updateSettings({ criticalThreshold: Number(e.target.value) })}
                    className="mt-1.5 w-32 block rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                  />
                </label>
                <label className="block text-sm text-neutral-300">
                  Low Stock Threshold (units)
                  <input
                    type="number"
                    min={2}
                    max={40}
                    value={settings.lowStockThreshold}
                    onChange={(e) => updateSettings({ lowStockThreshold: Number(e.target.value) })}
                    className="mt-1.5 w-32 block rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
                  />
                </label>
                <label className="flex items-center justify-between gap-4 text-sm text-neutral-200 cursor-pointer">
                  <span>Enforce 90-day donor cooldown check</span>
                  <input
                    type="checkbox"
                    checked={settings.enforceCooldown}
                    onChange={(e) => updateSettings({ enforceCooldown: e.target.checked })}
                    className="h-4 w-4 accent-rose-600"
                  />
                </label>
                <label className="flex items-center justify-between gap-4 text-sm text-neutral-200 cursor-pointer">
                  <span>Enable instant emergency request notifications</span>
                  <input
                    type="checkbox"
                    checked={settings.instantAlerts}
                    onChange={(e) => updateSettings({ instantAlerts: e.target.checked })}
                    className="h-4 w-4 accent-rose-600"
                  />
                </label>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-xl border border-neutral-800 bg-neutral-950/70 p-3.5">
    <div className="text-[11px] uppercase tracking-wider text-neutral-500">{label}</div>
    <div className="mt-1 text-neutral-200 break-words">{value}</div>
  </div>
);

const MetricTile: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4">
    <div className="text-xs text-neutral-400">{label}</div>
    <div className="mt-1.5 text-3xl font-bold text-white">{value}</div>
  </div>
);
