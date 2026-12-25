import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  Download,
  Droplets,
  Eye,
  FileText,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  BloodGroup,
  CrewSession,
  DonorAccountRecord,
  HospitalAccountRecord,
  PortalBloodRequest,
  WebsiteReview,
} from '../types';
import { DONOR_CSV_URL, HOSPITAL_CSV_URL } from '../data/storedAccounts';
import { loadInventory } from '../data/dashboardStore';
import {
  ASSIGNED_CREW_ACCOUNTS_COUNT,
  CREW_CREDENTIAL_SLOTS,
  loadCrewAccessState,
  MAX_CREW_ACCOUNTS,
  resetCrewAccessState,
} from '../data/crewStore';

type CrewSection = 'overview' | 'donors' | 'hospitals' | 'reviews' | 'access';

interface CrewConsoleProps {
  session: CrewSession;
  donors: DonorAccountRecord[];
  hospitals: HospitalAccountRecord[];
  bloodRequests: PortalBloodRequest[];
  reviews: WebsiteReview[];
  onAddReview: (review: WebsiteReview) => void;
  onDeleteReview: (id: string) => void;
  onResetDatasets: () => void;
  onOpenRegister: () => void;
  onLogout: () => void;
  onNotify: (message: string, type?: 'success' | 'alert') => void;
}

const BLOOD_GROUPS: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
const HOSPITAL_TYPES = ['Government', 'Private', 'Trust', 'Other'] as const;
const REVIEW_ROLES = ['Donor', 'Hospital Staff', 'Recipient', 'Visitor'] as const;

export const CrewConsole: React.FC<CrewConsoleProps> = ({
  session,
  donors,
  hospitals,
  bloodRequests,
  reviews,
  onAddReview,
  onDeleteReview,
  onResetDatasets,
  onOpenRegister,
  onLogout,
  onNotify,
}) => {
  const [activeSection, setActiveSection] = useState<CrewSection>('overview');
  const [accessState, setAccessState] = useState(() => loadCrewAccessState());
  const inventory = useMemo(() => loadInventory(), []);

  // Donor directory state
  const [donorSearch, setDonorSearch] = useState('');
  const [bloodGroupFilter, setBloodGroupFilter] = useState<string>('ALL');
  const [donorStateFilter, setDonorStateFilter] = useState<string>('ALL');
  const [selectedDonor, setSelectedDonor] = useState<DonorAccountRecord | null>(null);

  // Hospital directory state
  const [hospitalSearch, setHospitalSearch] = useState('');
  const [hospitalTypeFilter, setHospitalTypeFilter] = useState<string>('ALL');
  const [hospitalStateFilter, setHospitalStateFilter] = useState<string>('ALL');
  const [bloodCentreFilter, setBloodCentreFilter] = useState<'ALL' | 'YES' | 'NO'>('ALL');
  const [selectedHospital, setSelectedHospital] = useState<HospitalAccountRecord | null>(null);

  // Review state
  const [reviewStarFilter, setReviewStarFilter] = useState<number | 'ALL'>('ALL');
  const [reviewRoleFilter, setReviewRoleFilter] = useState<string>('ALL');
  const [showAddReview, setShowAddReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    author: '',
    role: 'Donor' as WebsiteReview['role'],
    affiliation: '',
    rating: 5 as WebsiteReview['rating'],
    comment: '',
    bloodGroup: '' as '' | BloodGroup,
  });

  // Donor analytics
  const donorStats = useMemo(() => {
    const byBlood: Record<BloodGroup, number> = {
      'O-': 0, 'O+': 0, 'A-': 0, 'A+': 0, 'B-': 0, 'B+': 0, 'AB-': 0, 'AB+': 0,
    };
    const byGender: Record<string, number> = {};
    const byState: Record<string, number> = {};
    const byAge = { '18–25': 0, '26–30': 0, '31–35': 0, '36+': 0 };
    let totalAge = 0;

    donors.forEach((d) => {
      byBlood[d.bloodGroup] = (byBlood[d.bloodGroup] || 0) + 1;
      byGender[d.gender] = (byGender[d.gender] || 0) + 1;
      byState[d.state] = (byState[d.state] || 0) + 1;
      totalAge += d.age || 0;
      if (d.age <= 25) byAge['18–25'] += 1;
      else if (d.age <= 30) byAge['26–30'] += 1;
      else if (d.age <= 35) byAge['31–35'] += 1;
      else byAge['36+'] += 1;
    });

    const topStates = Object.entries(byState).sort((a, b) => b[1] - a[1]);
    const avgAge = donors.length ? (totalAge / donors.length).toFixed(1) : '0.0';
    const coveredGroups = Object.values(byBlood).filter((v) => v > 0).length;
    const maxBloodCount = Math.max(1, ...Object.values(byBlood));

    return {
      byBlood,
      byGender,
      topStates,
      byAge,
      avgAge,
      coveredGroups,
      maxBloodCount,
      stateCount: Object.keys(byState).length,
    };
  }, [donors]);

  // Hospital analytics
  const hospitalStats = useMemo(() => {
    const byType: Record<string, number> = {
      Government: 0,
      Private: 0,
      Trust: 0,
      Other: 0,
    };
    const byState: Record<string, number> = {};
    let withBloodCentre = 0;

    hospitals.forEach((h) => {
      byType[h.type] = (byType[h.type] || 0) + 1;
      byState[h.state] = (byState[h.state] || 0) + 1;
      if (h.operatesBloodCentre) withBloodCentre += 1;
    });

    const totalStockUnits = Object.values(inventory).reduce((sum, v) => sum + v, 0);
    const openRequests = bloodRequests.filter((r) => r.status === 'Open').length;
    const centrePct = hospitals.length ? Math.round((withBloodCentre / hospitals.length) * 100) : 0;
    const topStates = Object.entries(byState).sort((a, b) => b[1] - a[1]);

    return {
      byType,
      withBloodCentre,
      withoutBloodCentre: hospitals.length - withBloodCentre,
      centrePct,
      totalStockUnits,
      openRequests,
      topStates,
      stateCount: Object.keys(byState).length,
    };
  }, [hospitals, inventory, bloodRequests]);

  // Review analytics
  const reviewStats = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;
    reviews.forEach((r) => {
      counts[r.rating] = (counts[r.rating] || 0) + 1;
      sum += r.rating;
    });
    const avg = reviews.length ? sum / reviews.length : 0;
    const positivePct = reviews.length
      ? Math.round(((counts[5] + counts[4]) / reviews.length) * 100)
      : 0;
    return { counts, avg, positivePct, total: reviews.length };
  }, [reviews]);

  // Filtered lists
  const uniqueDonorStates = useMemo(
    () => Array.from(new Set(donors.map((d) => d.state))).sort(),
    [donors]
  );
  const uniqueHospitalStates = useMemo(
    () => Array.from(new Set(hospitals.map((h) => h.state))).sort(),
    [hospitals]
  );

  const filteredDonors = useMemo(() => {
    const q = donorSearch.trim().toLowerCase();
    return donors.filter((d) => {
      if (bloodGroupFilter !== 'ALL' && d.bloodGroup !== bloodGroupFilter) return false;
      if (donorStateFilter !== 'ALL' && d.state !== donorStateFilter) return false;
      if (!q) return true;
      return (
        d.fullName.toLowerCase().includes(q) ||
        d.username.toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.mobileNumber.toLowerCase().includes(q) ||
        d.bloodGroupLabel.toLowerCase().includes(q)
      );
    });
  }, [donors, donorSearch, bloodGroupFilter, donorStateFilter]);

  const filteredHospitals = useMemo(() => {
    const q = hospitalSearch.trim().toLowerCase();
    return hospitals.filter((h) => {
      if (hospitalTypeFilter !== 'ALL' && h.type !== hospitalTypeFilter) return false;
      if (hospitalStateFilter !== 'ALL' && h.state !== hospitalStateFilter) return false;
      if (bloodCentreFilter === 'YES' && !h.operatesBloodCentre) return false;
      if (bloodCentreFilter === 'NO' && h.operatesBloodCentre) return false;
      if (!q) return true;
      return (
        h.name.toLowerCase().includes(q) ||
        h.registrationNumber.toLowerCase().includes(q) ||
        h.licenseNumber.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.state.toLowerCase().includes(q) ||
        h.officialEmail.toLowerCase().includes(q) ||
        h.authorizedPersonName.toLowerCase().includes(q) ||
        h.contactNumber.toLowerCase().includes(q)
      );
    });
  }, [hospitals, hospitalSearch, hospitalTypeFilter, hospitalStateFilter, bloodCentreFilter]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (reviewStarFilter !== 'ALL' && r.rating !== reviewStarFilter) return false;
      if (reviewRoleFilter !== 'ALL' && r.role !== reviewRoleFilter) return false;
      return true;
    });
  }, [reviews, reviewStarFilter, reviewRoleFilter]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.author.trim() || !reviewForm.comment.trim()) return;
    const entry: WebsiteReview = {
      id: `rev-${Date.now()}`,
      author: reviewForm.author.trim(),
      role: reviewForm.role,
      affiliation: reviewForm.affiliation.trim() || 'Crimson Crew Member',
      rating: reviewForm.rating,
      comment: reviewForm.comment.trim(),
      bloodGroup: reviewForm.bloodGroup || undefined,
      verified: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onAddReview(entry);
    setReviewForm({
      author: '',
      role: 'Donor',
      affiliation: '',
      rating: 5,
      comment: '',
      bloodGroup: '',
    });
    setShowAddReview(false);
  };

  const handleResetLoginLimit = () => {
    const next = resetCrewAccessState();
    setAccessState(next);
    onNotify('Crew sign-in history cleared.', 'success');
  };

  const navItems: { id: CrewSection; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'donors', label: 'Individual Donors', icon: <Users className="h-4 w-4" />, count: donors.length },
    { id: 'hospitals', label: 'Hospital Management', icon: <Building2 className="h-4 w-4" />, count: hospitals.length },
    { id: 'reviews', label: 'Reviews & Ratings', icon: <Star className="h-4 w-4" />, count: reviews.length },
    { id: 'access', label: 'Crew Access', icon: <Lock className="h-4 w-4" /> },
  ];

  const sectionTitle: Record<CrewSection, string> = {
    overview: 'Executive Overview',
    donors: 'Individual Donor Directory & Dashboard',
    hospitals: 'Hospital Management Directory & Dashboard',
    reviews: 'Website User Reviews & 5-Star Ratings',
    access: 'Crew Access & Account Limit',
  };

  const donutRadius = 46;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutOffset = donutCircumference * (1 - hospitalStats.centrePct / 100);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-neutral-800 bg-black flex flex-col justify-between">
        <div>
          <div className="px-5 py-5 border-b border-neutral-900 flex items-center justify-between lg:block">
            <div>
              <div className="font-editorial text-xl font-bold tracking-tight text-white">
                Crimson Crew
              </div>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                Crew Console · {session.username}
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 px-3 py-1.5 text-xs font-semibold text-neutral-300 hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-neutral-900 text-white border border-neutral-700'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-900/50 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={isActive ? 'text-rose-400' : 'text-neutral-500'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span className="font-mono tabular-nums text-[11px] text-neutral-500">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-neutral-900 space-y-3">
          <div className="text-[11px] text-neutral-500 space-y-1">
            <div className="flex items-center justify-between">
              <span>Accounts created</span>
              <span className="font-mono tabular-nums text-neutral-300">
                {ASSIGNED_CREW_ACCOUNTS_COUNT}/{MAX_CREW_ACCOUNTS}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-neutral-900 overflow-hidden">
              <div
                className="h-full bg-rose-600 transition-all"
                style={{ width: `${Math.min(100, (ASSIGNED_CREW_ACCOUNTS_COUNT / MAX_CREW_ACCOUNTS) * 100)}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-800 bg-neutral-950 hover:border-rose-600/60 hover:text-rose-300 px-3 py-2 text-xs font-semibold text-neutral-300 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="px-5 py-4 sm:px-8 border-b border-neutral-800/80 bg-neutral-950 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-neutral-500">
              Crew Console <span aria-hidden="true">/</span>{' '}
              <span className="text-neutral-300">{navItems.find((i) => i.id === activeSection)?.label}</span>
            </div>
            <h1 className="mt-1 font-editorial text-xl sm:text-2xl font-bold text-white tracking-tight truncate">
              {sectionTitle[activeSection]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onResetDatasets}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:border-neutral-700 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Seed Data</span>
            </button>
            <button
              type="button"
              onClick={onOpenRegister}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 px-3.5 py-2 text-xs font-bold text-white transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Account</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-5 py-6 sm:px-8 sm:py-8 space-y-8 max-w-[1400px] w-full mx-auto">
          {/* ==================== OVERVIEW ==================== */}
          {activeSection === 'overview' && (
            <>
              {/* KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiTile
                  label="Individual Donors"
                  value={String(donors.length)}
                  sub={`${donorStats.coveredGroups}/8 blood groups · ${donorStats.stateCount} states`}
                />
                <KpiTile
                  label="Registered Hospitals"
                  value={String(hospitals.length)}
                  sub={`${hospitalStats.withBloodCentre} operate blood centres`}
                />
                <KpiTile
                  label="Open Blood Requests"
                  value={String(hospitalStats.openRequests)}
                  sub={`${hospitalStats.totalStockUnits} total units stocked`}
                />
                <KpiTile
                  label="Website Rating"
                  value={`${reviewStats.avg.toFixed(1)} / 5`}
                  sub={`${reviewStats.total} reviews · ${reviewStats.positivePct}% positive`}
                  accent
                />
              </div>

              {/* Dual Dashboards Summary Row */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Donor Blood Group Distribution */}
                <div className="xl:col-span-7 rounded-2xl border border-neutral-800 bg-black/60 p-6">
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-900">
                    <div>
                      <h2 className="text-base font-bold text-white">Donor Pool by Blood Group</h2>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Registered donors compared across all 8 groups
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('donors')}
                      className="text-xs font-semibold text-rose-400 hover:text-rose-300 cursor-pointer whitespace-nowrap"
                    >
                      Open Donor Directory →
                    </button>
                  </div>

                  <div className="mt-6 grid grid-cols-4 sm:grid-cols-8 gap-3 items-end h-44">
                    {BLOOD_GROUPS.map((bg) => {
                      const count = donorStats.byBlood[bg];
                      const pct = Math.max(8, Math.round((count / donorStats.maxBloodCount) * 100));
                      return (
                        <button
                          key={bg}
                          type="button"
                          onClick={() => {
                            setBloodGroupFilter(bg);
                            setActiveSection('donors');
                          }}
                          className="group flex flex-col items-center justify-end h-full gap-2 cursor-pointer"
                          title={`Filter donors with ${bg}`}
                        >
                          <span className="font-mono tabular-nums text-xs text-neutral-300 group-hover:text-white">
                            {count}
                          </span>
                          <div className="w-full max-w-[36px] flex-1 flex items-end">
                            <div
                              className="w-full rounded-t-lg bg-rose-600/80 group-hover:bg-rose-500 transition-colors"
                              style={{ height: `${count === 0 ? 4 : pct}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-neutral-400 group-hover:text-rose-300">
                            {bg}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Hospital Blood Centre Donut */}
                <div className="xl:col-span-5 rounded-2xl border border-neutral-800 bg-black/60 p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-900">
                    <div>
                      <h2 className="text-base font-bold text-white">Hospital Blood Centres</h2>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Facilities operating licensed blood banks
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('hospitals')}
                      className="text-xs font-semibold text-rose-400 hover:text-rose-300 cursor-pointer whitespace-nowrap"
                    >
                      View Hospitals →
                    </button>
                  </div>

                  <div className="mt-6 flex items-center gap-6">
                    <div className="relative h-28 w-28 shrink-0">
                      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                        <circle
                          cx="60"
                          cy="60"
                          r={donutRadius}
                          fill="none"
                          stroke="#262626"
                          strokeWidth="12"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r={donutRadius}
                          fill="none"
                          stroke="#e11d48"
                          strokeWidth="12"
                          strokeDasharray={donutCircumference}
                          strokeDashoffset={donutOffset}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-mono tabular-nums text-xl font-bold text-white">
                          {hospitalStats.centrePct}%
                        </span>
                        <span className="text-[10px] text-neutral-500">licensed</span>
                      </div>
                    </div>

                    <div className="flex-1 space-y-3 text-xs">
                      <div className="flex items-center justify-between pb-2 border-b border-neutral-900">
                        <span className="text-neutral-300">Operates Blood Centre</span>
                        <span className="font-mono tabular-nums font-bold text-white">
                          {hospitalStats.withBloodCentre}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pb-2 border-b border-neutral-900">
                        <span className="text-neutral-400">Hospital Only</span>
                        <span className="font-mono tabular-nums text-neutral-300">
                          {hospitalStats.withoutBloodCentre}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-400">States Covered</span>
                        <span className="font-mono tabular-nums text-neutral-300">
                          {hospitalStats.stateCount}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Website Rating Preview */}
              <div className="rounded-2xl border border-neutral-800 bg-black/60 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-900">
                  <div>
                    <h2 className="text-base font-bold text-white">Latest User Reviews & Rating</h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {reviewStats.avg.toFixed(1)} out of 5 stars across {reviewStats.total} verified reviews
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('reviews')}
                    className="text-xs font-semibold text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    Manage All Reviews →
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                  {reviews.slice(0, 3).map((rev) => (
                    <div key={rev.id} className="pb-4 md:pb-0 md:pr-4 border-b md:border-b-0 md:border-r last:border-0 border-neutral-900">
                      <StarRow rating={rev.rating} size="sm" />
                      <p className="mt-2.5 text-xs text-neutral-300 leading-relaxed line-clamp-3">
                        "{rev.comment}"
                      </p>
                      <div className="mt-3 text-[11px] text-neutral-500">
                        <span className="font-semibold text-neutral-200">{rev.author}</span> · {rev.role}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ==================== INDIVIDUAL DONORS ==================== */}
          {activeSection === 'donors' && (
            <>
              {/* Donor Analytics Dashboard */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiTile label="Total Registered Donors" value={String(donors.length)} sub="Active directory records" />
                <KpiTile label="Blood Groups Covered" value={`${donorStats.coveredGroups} / 8`} sub="Rare & common pools" />
                <KpiTile label="Average Donor Age" value={`${donorStats.avgAge} yrs`} sub="Eligible adult cohort" />
                <KpiTile label="States Represented" value={String(donorStats.stateCount)} sub="Regional coverage" />
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Interactive Blood Group Bar Chart */}
                <div className="xl:col-span-6 rounded-2xl border border-neutral-800 bg-black/60 p-5">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-900">
                    <h2 className="text-sm font-bold text-white">Distribution by Blood Group</h2>
                    {bloodGroupFilter !== 'ALL' && (
                      <button
                        type="button"
                        onClick={() => setBloodGroupFilter('ALL')}
                        className="text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        Clear filter ({bloodGroupFilter})
                      </button>
                    )}
                  </div>
                  <div className="mt-5 grid grid-cols-4 sm:grid-cols-8 gap-2.5 items-end h-36">
                    {BLOOD_GROUPS.map((bg) => {
                      const count = donorStats.byBlood[bg];
                      const pct = Math.max(10, Math.round((count / donorStats.maxBloodCount) * 100));
                      const active = bloodGroupFilter === bg;
                      return (
                        <button
                          key={bg}
                          type="button"
                          onClick={() => setBloodGroupFilter(active ? 'ALL' : bg)}
                          className="flex flex-col items-center justify-end h-full gap-1.5 cursor-pointer group"
                        >
                          <span className="font-mono tabular-nums text-[11px] text-neutral-300">
                            {count}
                          </span>
                          <div className="w-full max-w-[30px] flex-1 flex items-end">
                            <div
                              className={`w-full rounded-t-md transition-colors ${
                                active ? 'bg-emerald-500' : 'bg-rose-600/80 group-hover:bg-rose-500'
                              }`}
                              style={{ height: `${count === 0 ? 5 : pct}%` }}
                            />
                          </div>
                          <span className={`text-[11px] font-semibold ${active ? 'text-emerald-400' : 'text-neutral-400'}`}>
                            {bg}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Gender & Age Breakdown */}
                <div className="xl:col-span-3 rounded-2xl border border-neutral-800 bg-black/60 p-5 space-y-4">
                  <h2 className="text-sm font-bold text-white pb-3 border-b border-neutral-900">
                    Demographics (Age & Gender)
                  </h2>
                  <div className="space-y-2.5 text-xs">
                    {Object.entries(donorStats.byGender).map(([g, count]) => (
                      <div key={g} className="space-y-1">
                        <div className="flex justify-between">
                          <span className="text-neutral-300">{g}</span>
                          <span className="font-mono tabular-nums text-neutral-400">{count}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-neutral-900 overflow-hidden">
                          <div
                            className="h-full bg-rose-500"
                            style={{ width: `${donors.length ? (count / donors.length) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-neutral-900 grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(donorStats.byAge).map(([band, count]) => (
                      <div key={band} className="flex justify-between text-neutral-400">
                        <span>{band}</span>
                        <span className="font-mono tabular-nums text-neutral-200">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top States */}
                <div className="xl:col-span-3 rounded-2xl border border-neutral-800 bg-black/60 p-5">
                  <h2 className="text-sm font-bold text-white pb-3 border-b border-neutral-900">
                    Top States
                  </h2>
                  <div className="mt-3 space-y-2.5 text-xs max-h-44 overflow-y-auto pr-1">
                    {donorStats.topStates.map(([st, count]) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setDonorStateFilter(donorStateFilter === st ? 'ALL' : st)}
                        className="w-full flex items-center justify-between text-left hover:text-white transition cursor-pointer"
                      >
                        <span className={donorStateFilter === st ? 'text-rose-400 font-semibold' : 'text-neutral-300 truncate pr-2'}>
                          {st}
                        </span>
                        <span className="font-mono tabular-nums text-neutral-400">{count}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Controls Bar for Donor Table */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative w-full sm:w-72">
                    <Search className="h-4 w-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={donorSearch}
                      onChange={(e) => setDonorSearch(e.target.value)}
                      placeholder="Search name, username, city, phone..."
                      className="w-full rounded-xl border border-neutral-800 bg-black pl-9 pr-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-rose-500 focus:outline-none"
                    />
                  </div>
                  <select
                    value={bloodGroupFilter}
                    onChange={(e) => setBloodGroupFilter(e.target.value)}
                    className="rounded-xl border border-neutral-800 bg-black px-3 py-2 text-xs text-neutral-200 focus:border-rose-500 focus:outline-none"
                  >
                    <option value="ALL">All Blood Groups</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        Blood Group: {bg}
                      </option>
                    ))}
                  </select>
                  <select
                    value={donorStateFilter}
                    onChange={(e) => setDonorStateFilter(e.target.value)}
                    className="rounded-xl border border-neutral-800 bg-black px-3 py-2 text-xs text-neutral-200 focus:border-rose-500 focus:outline-none"
                  >
                    <option value="ALL">All States</option>
                    {uniqueDonorStates.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="text-neutral-500 font-mono tabular-nums">
                    {filteredDonors.length} of {donors.length} records
                  </span>
                  <a
                    href={DONOR_CSV_URL}
                    download
                    className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-black px-3 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:border-neutral-600 transition whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Source CSV</span>
                  </a>
                </div>
              </div>

              {/* Exact Detailed Donor Table matching uploaded screenshot */}
              <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/60">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-900 text-neutral-400 uppercase tracking-wider text-[10px] border-b border-neutral-800">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Donor</th>
                        <th className="px-4 py-3 font-semibold">Blood Group</th>
                        <th className="px-4 py-3 font-semibold">DOB / Age</th>
                        <th className="px-4 py-3 font-semibold">Location</th>
                        <th className="px-4 py-3 font-semibold">Contact</th>
                        <th className="px-4 py-3 font-semibold">Username</th>
                        <th className="px-4 py-3 font-semibold text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800/70">
                      {filteredDonors.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-10 text-center text-neutral-500">
                            No donor accounts match the current search or filters.
                          </td>
                        </tr>
                      ) : (
                        filteredDonors.map((donor) => (
                          <tr key={donor.id} className="hover:bg-neutral-800/40 transition-colors">
                            <td className="px-4 py-3.5">
                              <div className="font-semibold text-white">{donor.fullName}</div>
                              <div className="text-[11px] text-neutral-400 flex items-center gap-1.5 mt-0.5">
                                <span>{donor.gender}</span>
                                {donor.isTestRecord && (
                                  <span className="rounded bg-amber-950/70 border border-amber-700/40 px-1.5 py-0.5 text-[10px] text-amber-300">
                                    Sandbox Demo
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="inline-flex items-center gap-1 rounded-lg bg-rose-950/80 border border-rose-700/40 px-2.5 py-1 text-xs font-bold text-rose-300 whitespace-nowrap">
                                <Droplets className="h-3 w-3" />
                                {donor.bloodGroupLabel}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-neutral-300 whitespace-nowrap font-mono tabular-nums">
                              <div>{donor.dateOfBirth}</div>
                              <div className="text-[11px] text-neutral-500 font-sans">{donor.age} yrs</div>
                            </td>
                            <td className="px-4 py-3.5 text-neutral-300">
                              <div className="font-medium text-neutral-200">
                                {donor.city}, {donor.state}
                              </div>
                              <div className="text-[11px] text-neutral-500">
                                {donor.houseStreet} (Pin: {donor.pincode})
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-neutral-300">
                              <div className="font-mono tabular-nums text-[11px]">{donor.mobileNumber}</div>
                              <div className="text-[11px] text-neutral-500 truncate max-w-[180px]">
                                {donor.email}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 font-mono text-[11px] text-emerald-400 whitespace-nowrap">
                              {donor.username}
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedDonor(donor)}
                                className="inline-flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-200 hover:border-rose-500/60 hover:text-white transition cursor-pointer"
                              >
                                <Eye className="h-3 w-3" />
                                <span>View</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ==================== HOSPITAL MANAGEMENT ==================== */}
          {activeSection === 'hospitals' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiTile label="Registered Hospitals" value={String(hospitals.length)} sub={`${hospitalStats.stateCount} states covered`} />
                <KpiTile label="In-House Blood Centres" value={String(hospitalStats.withBloodCentre)} sub={`${hospitalStats.centrePct}% of facilities`} />
                <KpiTile label="Total Stocked Units" value={String(hospitalStats.totalStockUnits)} sub="Across all 8 blood groups" />
                <KpiTile label="Open Blood Requests" value={String(hospitalStats.openRequests)} sub={`${bloodRequests.length} total portal requests`} />
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Hospital Type Breakdown */}
                <div className="xl:col-span-4 rounded-2xl border border-neutral-800 bg-black/60 p-5 space-y-4">
                  <h2 className="text-sm font-bold text-white pb-3 border-b border-neutral-900">
                    Facilities by Type
                  </h2>
                  <div className="space-y-3 text-xs">
                    {HOSPITAL_TYPES.map((type) => {
                      const count = hospitalStats.byType[type] || 0;
                      const pct = hospitals.length ? Math.round((count / hospitals.length) * 100) : 0;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setHospitalTypeFilter(hospitalTypeFilter === type ? 'ALL' : type)}
                          className="w-full text-left space-y-1 cursor-pointer group"
                        >
                          <div className="flex justify-between">
                            <span className={hospitalTypeFilter === type ? 'text-rose-400 font-semibold' : 'text-neutral-300 group-hover:text-white'}>
                              {type}
                            </span>
                            <span className="font-mono tabular-nums text-neutral-400">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-neutral-900 overflow-hidden">
                            <div
                              className={`h-full transition-colors ${hospitalTypeFilter === type ? 'bg-emerald-500' : 'bg-rose-600'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Blood Inventory Snapshot */}
                <div className="xl:col-span-5 rounded-2xl border border-neutral-800 bg-black/60 p-5">
                  <h2 className="text-sm font-bold text-white pb-3 border-b border-neutral-900">
                    Network Blood Inventory
                  </h2>
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {BLOOD_GROUPS.map((bg) => {
                      const units = inventory[bg] ?? 0;
                      const status = units <= 4 ? 'Critical' : units <= 8 ? 'Low' : 'Adequate';
                      return (
                        <div key={bg} className="rounded-xl border border-neutral-800 bg-neutral-950 p-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-white">{bg}</span>
                            <span
                              className={`text-[10px] font-semibold ${
                                status === 'Critical'
                                  ? 'text-rose-400'
                                  : status === 'Low'
                                  ? 'text-amber-400'
                                  : 'text-emerald-400'
                              }`}
                            >
                              {status}
                            </span>
                          </div>
                          <div className="mt-1.5 font-mono tabular-nums text-xl font-bold text-white">
                            {units}
                          </div>
                          <div className="text-[10px] text-neutral-500">units</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Donut: Blood Centre */}
                <div className="xl:col-span-3 rounded-2xl border border-neutral-800 bg-black/60 p-5 flex flex-col items-center justify-center text-center">
                  <div className="relative h-28 w-28">
                    <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                      <circle cx="60" cy="60" r={donutRadius} fill="none" stroke="#262626" strokeWidth="12" />
                      <circle
                        cx="60"
                        cy="60"
                        r={donutRadius}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="12"
                        strokeDasharray={donutCircumference}
                        strokeDashoffset={donutOffset}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-mono tabular-nums text-xl font-bold text-white">
                        {hospitalStats.centrePct}%
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-xs font-semibold text-white">Licensed Blood Centres</p>
                  <p className="mt-1 text-[11px] text-neutral-500">
                    {hospitalStats.withBloodCentre} yes · {hospitalStats.withoutBloodCentre} hospital only
                  </p>
                </div>
              </div>

              {/* Controls Bar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative w-full sm:w-72">
                    <Search className="h-4 w-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={hospitalSearch}
                      onChange={(e) => setHospitalSearch(e.target.value)}
                      placeholder="Search hospital, reg no., license, city..."
                      className="w-full rounded-xl border border-neutral-800 bg-black pl-9 pr-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-rose-500 focus:outline-none"
                    />
                  </div>
                  <select
                    value={hospitalTypeFilter}
                    onChange={(e) => setHospitalTypeFilter(e.target.value)}
                    className="rounded-xl border border-neutral-800 bg-black px-3 py-2 text-xs text-neutral-200 focus:border-rose-500 focus:outline-none"
                  >
                    <option value="ALL">All Types</option>
                    {HOSPITAL_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <select
                    value={hospitalStateFilter}
                    onChange={(e) => setHospitalStateFilter(e.target.value)}
                    className="rounded-xl border border-neutral-800 bg-black px-3 py-2 text-xs text-neutral-200 focus:border-rose-500 focus:outline-none"
                  >
                    <option value="ALL">All States</option>
                    {uniqueHospitalStates.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <select
                    value={bloodCentreFilter}
                    onChange={(e) => setBloodCentreFilter(e.target.value as 'ALL' | 'YES' | 'NO')}
                    className="rounded-xl border border-neutral-800 bg-black px-3 py-2 text-xs text-neutral-200 focus:border-rose-500 focus:outline-none"
                  >
                    <option value="ALL">Blood Centre: All</option>
                    <option value="YES">Operates Blood Centre</option>
                    <option value="NO">No Blood Centre</option>
                  </select>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="text-neutral-500 font-mono tabular-nums">
                    {filteredHospitals.length} of {hospitals.length} records
                  </span>
                  <a
                    href={HOSPITAL_CSV_URL}
                    download
                    className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-black px-3 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:border-neutral-600 transition whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Source CSV</span>
                  </a>
                </div>
              </div>

              {/* Hospital Directory Table */}
              <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/60">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-900 text-neutral-400 uppercase tracking-wider text-[10px] border-b border-neutral-800">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Hospital</th>
                        <th className="px-4 py-3 font-semibold">Type & Reg No.</th>
                        <th className="px-4 py-3 font-semibold">Location</th>
                        <th className="px-4 py-3 font-semibold">Authorized Person</th>
                        <th className="px-4 py-3 font-semibold">Blood Centre</th>
                        <th className="px-4 py-3 font-semibold">Validity</th>
                        <th className="px-4 py-3 font-semibold text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800/70">
                      {filteredHospitals.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-10 text-center text-neutral-500">
                            No hospital accounts match the current search or filters.
                          </td>
                        </tr>
                      ) : (
                        filteredHospitals.map((hosp) => (
                          <tr key={hosp.id} className="hover:bg-neutral-800/40 transition-colors">
                            <td className="px-4 py-3.5">
                              <div className="font-semibold text-white">{hosp.name}</div>
                              <div className="text-[11px] text-neutral-400 flex items-center gap-1.5 mt-0.5">
                                <span className="font-mono tabular-nums">{hosp.contactNumber}</span>
                                {hosp.isTestRecord && (
                                  <span className="rounded bg-amber-950/70 border border-amber-700/40 px-1.5 py-0.5 text-[10px] text-amber-300">
                                    Sandbox Demo
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="text-neutral-200 font-medium">{hosp.type}</div>
                              <div className="font-mono text-[11px] text-rose-300">{hosp.registrationNumber}</div>
                            </td>
                            <td className="px-4 py-3.5 text-neutral-300">
                              <div className="font-medium text-neutral-200">
                                {hosp.city}, {hosp.state}
                              </div>
                              <div className="text-[11px] text-neutral-500">
                                {hosp.address} (Pin: {hosp.pincode})
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-neutral-300">
                              <div className="font-medium text-neutral-200">{hosp.authorizedPersonName}</div>
                              <div className="text-[11px] text-neutral-500">{hosp.designation}</div>
                            </td>
                            <td className="px-4 py-3.5">
                              {hosp.operatesBloodCentre ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                  Yes
                                </span>
                              ) : (
                                <span className="text-[11px] text-neutral-500">No</span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-neutral-300 whitespace-nowrap font-mono tabular-nums">
                              <div className="text-[11px]">{hosp.dateOfRegistration}</div>
                              <div className="text-[11px] text-neutral-500">Exp: {hosp.expiryDate}</div>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedHospital(hosp)}
                                className="inline-flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-200 hover:border-rose-500/60 hover:text-white transition cursor-pointer"
                              >
                                <Eye className="h-3 w-3" />
                                <span>View</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ==================== REVIEWS & 5-STAR RATINGS ==================== */}
          {activeSection === 'reviews' && (
            <>
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Average Score Card */}
                <div className="xl:col-span-4 rounded-2xl border border-neutral-800 bg-black/60 p-6 flex flex-col justify-center">
                  <div className="text-xs text-neutral-400">Overall Website Rating</div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-mono tabular-nums text-5xl font-bold text-white">
                      {reviewStats.avg.toFixed(1)}
                    </span>
                    <span className="text-lg text-neutral-500">/ 5.0</span>
                  </div>
                  <div className="mt-3">
                    <StarRow rating={Math.round(reviewStats.avg)} size="lg" />
                  </div>
                  <div className="mt-4 text-xs text-neutral-400">
                    Based on <span className="font-mono tabular-nums text-white font-semibold">{reviewStats.total}</span> user reviews ·{' '}
                    <span className="font-mono tabular-nums text-emerald-400 font-semibold">{reviewStats.positivePct}%</span> rated 4–5 stars
                  </div>
                </div>

                {/* 5-Star Distribution Bars */}
                <div className="xl:col-span-8 rounded-2xl border border-neutral-800 bg-black/60 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-900">
                    <h2 className="text-sm font-bold text-white">Rating Breakdown (5-Star Scale)</h2>
                    <button
                      type="button"
                      onClick={() => setShowAddReview((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{showAddReview ? 'Close Form' : 'Add Review'}</span>
                    </button>
                  </div>

                  <div className="mt-5 space-y-3">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = reviewStats.counts[star] || 0;
                      const pct = reviewStats.total ? Math.round((count / reviewStats.total) * 100) : 0;
                      const active = reviewStarFilter === star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewStarFilter(active ? 'ALL' : star)}
                          className="w-full flex items-center gap-3 text-xs cursor-pointer group"
                        >
                          <span className={`w-10 text-left font-mono tabular-nums font-semibold ${active ? 'text-amber-300' : 'text-neutral-300'}`}>
                            {star} ★
                          </span>
                          <div className="flex-1 h-2.5 rounded-full bg-neutral-900 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${active ? 'bg-amber-400' : 'bg-amber-500/80 group-hover:bg-amber-400'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-20 text-right font-mono tabular-nums text-neutral-400">
                            {count} ({pct}%)
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Add Review Form */}
              {showAddReview && (
                <form
                  onSubmit={handleSubmitReview}
                  className="rounded-2xl border border-neutral-800 bg-black/60 p-6 space-y-4"
                >
                  <h3 className="text-base font-bold text-white">Log Website User Review</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                    <label className="text-neutral-400">
                      Reviewer Name *
                      <input
                        type="text"
                        required
                        value={reviewForm.author}
                        onChange={(e) => setReviewForm({ ...reviewForm, author: e.target.value })}
                        placeholder="Full name"
                        className="mt-1 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
                      />
                    </label>
                    <label className="text-neutral-400">
                      Role
                      <select
                        value={reviewForm.role}
                        onChange={(e) =>
                          setReviewForm({ ...reviewForm, role: e.target.value as WebsiteReview['role'] })
                        }
                        className="mt-1 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
                      >
                        {REVIEW_ROLES.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </label>
                    <label className="text-neutral-400">
                      Hospital / Affiliation
                      <input
                        type="text"
                        value={reviewForm.affiliation}
                        onChange={(e) => setReviewForm({ ...reviewForm, affiliation: e.target.value })}
                        placeholder="City or Hospital"
                        className="mt-1 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
                      />
                    </label>
                    <label className="text-neutral-400">
                      Star Rating
                      <div className="mt-2 flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() =>
                              setReviewForm({ ...reviewForm, rating: num as WebsiteReview['rating'] })
                            }
                            className="cursor-pointer p-0.5"
                            title={`Rate ${num} star${num > 1 ? 's' : ''}`}
                          >
                            <Star
                              className={`h-5 w-5 ${
                                num <= reviewForm.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-neutral-600'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </label>
                  </div>
                  <label className="block text-xs text-neutral-400">
                    Review Comment *
                    <textarea
                      required
                      rows={3}
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                      placeholder="Write user feedback about Crimson Crew..."
                      className="mt-1 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <button
                    type="submit"
                    className="rounded-xl bg-rose-600 hover:bg-rose-500 px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Save Review
                  </button>
                </form>
              )}

              {/* Filters */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {(['ALL', 5, 4, 3, 2, 1] as const).map((star) => (
                    <button
                      key={String(star)}
                      type="button"
                      onClick={() => setReviewStarFilter(star)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        reviewStarFilter === star
                          ? 'bg-neutral-800 text-white border border-neutral-600'
                          : 'text-neutral-400 hover:text-white border border-neutral-800/80'
                      }`}
                    >
                      {star === 'ALL' ? 'All Ratings' : `${star} ★`}
                    </button>
                  ))}
                  <select
                    value={reviewRoleFilter}
                    onChange={(e) => setReviewRoleFilter(e.target.value)}
                    className="rounded-lg border border-neutral-800 bg-black px-3 py-1.5 text-xs text-neutral-200 focus:border-rose-500 focus:outline-none"
                  >
                    <option value="ALL">All Roles</option>
                    {REVIEW_ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <span className="text-xs text-neutral-500 font-mono tabular-nums">
                  Showing {filteredReviews.length} review(s)
                </span>
              </div>

              {/* Reviews Grid */}
              {filteredReviews.length === 0 ? (
                <div className="rounded-2xl border border-neutral-800 bg-black/60 p-10 text-center text-sm text-neutral-500">
                  <MessageSquareText className="h-8 w-8 mx-auto mb-3 text-neutral-600" />
                  No user reviews match the selected filters.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredReviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="rounded-2xl border border-neutral-800 bg-black/60 p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <StarRow rating={rev.rating} size="sm" />
                            <span className="font-mono tabular-nums text-xs text-neutral-400">
                              {rev.rating}.0
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteReview(rev.id)}
                            className="p-1.5 text-neutral-600 hover:text-rose-400 transition cursor-pointer"
                            title="Remove review"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="mt-3 text-sm text-neutral-200 leading-relaxed">
                          "{rev.comment}"
                        </p>
                      </div>

                      <div className="pt-3 border-t border-neutral-900 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400">
                        <div>
                          <span className="font-semibold text-white">{rev.author}</span>
                          <span className="mx-1.5 text-neutral-600">·</span>
                          <span>{rev.role}</span>
                          {rev.bloodGroup && (
                            <>
                              <span className="mx-1.5 text-neutral-600">·</span>
                              <span className="text-rose-400 font-semibold">{rev.bloodGroup}</span>
                            </>
                          )}
                        </div>
                        <span className="font-mono tabular-nums text-[11px] text-neutral-500">
                          {rev.createdAt}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ==================== CREW ACCESS (2-ACCOUNT LIMIT) ==================== */}
          {activeSection === 'access' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl border border-neutral-800 bg-black/60 p-6 space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-neutral-900">
                  <div>
                    <h2 className="text-base font-bold text-white">Authorized Crew Accounts (2-Account Limit)</h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Maximum of {MAX_CREW_ACCOUNTS} Crew accounts allowed. No additional sign-up is enabled.
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-bold text-emerald-400">
                    {ASSIGNED_CREW_ACCOUNTS_COUNT} / {MAX_CREW_ACCOUNTS}
                  </span>
                </div>

                <div className="divide-y divide-neutral-900">
                  {CREW_CREDENTIAL_SLOTS.map((slot) => (
                    <div key={slot.slotId} className="py-4 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="font-semibold text-white">{slot.slotLabel}</div>
                        <div className="mt-1 text-neutral-400">
                          {slot.assigned ? (
                            <span className="font-mono text-emerald-400">{slot.username}</span>
                          ) : (
                            'Unassigned — reserved for second Crew username & password'
                          )}
                        </div>
                      </div>
                      <span className={slot.assigned ? 'text-emerald-400 font-semibold' : 'text-neutral-500'}>
                        {slot.assigned ? 'Active Account' : 'Reserved'}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-neutral-900 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-neutral-500">
                    Active session: <span className="text-neutral-200 font-mono">{session.username}</span>
                  </p>
                  <button
                    type="button"
                    onClick={handleResetLoginLimit}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-900 hover:border-rose-500/60 px-3.5 py-2 text-xs font-semibold text-neutral-200 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Clear Login History</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-neutral-800 bg-black/60 p-6">
                <h2 className="text-base font-bold text-white pb-4 border-b border-neutral-900">
                  Recent Crew Logins
                </h2>
                {accessState.history.length === 0 ? (
                  <p className="mt-4 text-xs text-neutral-500">No login records recorded yet.</p>
                ) : (
                  <div className="mt-4 divide-y divide-neutral-900 text-xs">
                    {accessState.history.map((entry, idx) => (
                      <div key={`${entry.loginAt}-${idx}`} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-mono text-white">{entry.username}</div>
                          <div className="text-[11px] text-neutral-500">{entry.slotLabel}</div>
                        </div>
                        <span className="font-mono tabular-nums text-[11px] text-neutral-400">
                          {entry.loginAt}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Donor Detail Modal */}
      {selectedDonor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-xl rounded-2xl border border-neutral-700 bg-neutral-950 p-6 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedDonor(null)}
              className="absolute top-5 right-5 rounded-full p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-neutral-800">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-950 border border-rose-700/50 text-rose-300 font-black">
                {selectedDonor.bloodGroup}
              </div>
              <div>
                <h3 className="font-editorial text-xl font-bold text-white">
                  {selectedDonor.fullName}
                </h3>
                <p className="text-xs text-neutral-400">
                  Username: <span className="font-mono text-emerald-400">{selectedDonor.username}</span>
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <DetailBox icon={<Droplets className="h-3.5 w-3.5 text-rose-400" />} label="Blood Group" value={selectedDonor.bloodGroupLabel} />
              <DetailBox icon={<Calendar className="h-3.5 w-3.5 text-rose-400" />} label="Date of Birth / Age" value={`${selectedDonor.dateOfBirth} (${selectedDonor.age} years)`} />
              <DetailBox icon={<UserCheck className="h-3.5 w-3.5 text-rose-400" />} label="Gender" value={selectedDonor.gender} />
              <DetailBox icon={<Phone className="h-3.5 w-3.5 text-rose-400" />} label="Mobile Number" value={selectedDonor.mobileNumber} />
              <DetailBox icon={<Mail className="h-3.5 w-3.5 text-rose-400" />} label="Email Address" value={selectedDonor.email} full />
              <DetailBox icon={<MapPin className="h-3.5 w-3.5 text-rose-400" />} label="Address" value={`${selectedDonor.houseStreet}, ${selectedDonor.city}, ${selectedDonor.state} - Pincode ${selectedDonor.pincode}`} full />
              <DetailBox label="Mobile OTP Verification" value={selectedDonor.mobileOtpStatus} full />
              <DetailBox label="Email Verification" value={selectedDonor.emailVerificationStatus} full />
              <DetailBox label="Terms / Privacy Consent" value={selectedDonor.consentStatus} full />
            </div>
          </div>
        </div>
      )}

      {/* Hospital Detail Modal */}
      {selectedHospital && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-2xl rounded-2xl border border-neutral-700 bg-neutral-950 p-6 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedHospital(null)}
              className="absolute top-5 right-5 rounded-full p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-neutral-800">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-950 border border-rose-700/50 text-rose-300">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-editorial text-xl font-bold text-white">
                  {selectedHospital.name}
                </h3>
                <p className="text-xs text-neutral-400">
                  {selectedHospital.type} · Reg No: <span className="font-mono text-rose-300">{selectedHospital.registrationNumber}</span>
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <DetailBox icon={<MapPin className="h-3.5 w-3.5 text-rose-400" />} label="Hospital Address" value={`${selectedHospital.address}, ${selectedHospital.city}, ${selectedHospital.state} - Pincode ${selectedHospital.pincode}`} full />
              <DetailBox icon={<Phone className="h-3.5 w-3.5 text-rose-400" />} label="Hospital Contact Number" value={selectedHospital.contactNumber} />
              <DetailBox icon={<Mail className="h-3.5 w-3.5 text-rose-400" />} label="Official Email ID" value={selectedHospital.officialEmail} />
              <DetailBox icon={<UserCheck className="h-3.5 w-3.5 text-rose-400" />} label="Authorized Person" value={`${selectedHospital.authorizedPersonName} (${selectedHospital.designation})`} full />
              <DetailBox icon={<Phone className="h-3.5 w-3.5 text-rose-400" />} label="Authorized Mobile" value={selectedHospital.authorizedPersonMobile} />
              <DetailBox icon={<Mail className="h-3.5 w-3.5 text-rose-400" />} label="Authorized Email" value={selectedHospital.authorizedPersonEmail} />
              <DetailBox icon={<FileText className="h-3.5 w-3.5 text-rose-400" />} label="Certificate File" value={selectedHospital.certificateFilename} />
              <DetailBox label="Registration / License No." value={selectedHospital.licenseNumber} />
              <DetailBox label="Issuing Authority" value={selectedHospital.issuingAuthority} />
              <DetailBox icon={<Calendar className="h-3.5 w-3.5 text-rose-400" />} label="Registration / Expiry" value={`${selectedHospital.dateOfRegistration} → ${selectedHospital.expiryDate}`} />
              <DetailBox label="Operates Blood Centre / Bank" value={selectedHospital.operatesBloodCentre ? 'Yes' : 'No'} />
              <DetailBox label="Username / Official Email" value={selectedHospital.username} />
              {selectedHospital.operatesBloodCentre && selectedHospital.bloodCentreName && (
                <DetailBox
                  label="Blood Centre Name"
                  value={`${selectedHospital.bloodCentreName}${selectedHospital.bloodCentreRegNumber ? ` (${selectedHospital.bloodCentreRegNumber})` : ''}`}
                  full
                />
              )}
              <DetailBox label="OTP Verification" value={selectedHospital.otpStatus} full />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const KpiTile: React.FC<{ label: string; value: string; sub: string; accent?: boolean }> = ({
  label,
  value,
  sub,
  accent,
}) => (
  <div className="rounded-2xl border border-neutral-800 bg-black/60 p-5">
    <div className="text-xs text-neutral-400">{label}</div>
    <div
      className={`mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-bold ${
        accent ? 'text-amber-400' : 'text-white'
      }`}
    >
      {value}
    </div>
    <div className="mt-1 text-[11px] text-neutral-500">{sub}</div>
  </div>
);

const StarRow: React.FC<{ rating: number; size?: 'sm' | 'lg' }> = ({ rating, size = 'sm' }) => {
  const cls = size === 'lg' ? 'h-5 w-5' : 'h-3.5 w-3.5';
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${cls} ${
            i <= rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-700'
          }`}
        />
      ))}
    </div>
  );
};

const DetailBox: React.FC<{
  label: string;
  value: string;
  icon?: React.ReactNode;
  full?: boolean;
}> = ({ label, value, icon, full }) => (
  <div
    className={`rounded-xl border border-neutral-800 bg-black p-3 ${
      full ? 'sm:col-span-2' : ''
    }`}
  >
    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
      {icon}
      <span>{label}</span>
    </div>
    <div className="mt-1 text-xs text-neutral-200 break-words">{value}</div>
  </div>
);
