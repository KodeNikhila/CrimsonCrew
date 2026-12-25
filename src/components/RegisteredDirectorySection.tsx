import React, { useMemo, useState } from 'react';
import {
  Building2,
  Database,
  Download,
  Droplets,
  Eye,
  Mail,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  X,
  FileText,
  Calendar,
} from 'lucide-react';
import { BloodGroup, DonorAccountRecord, HospitalAccountRecord } from '../types';
import { DONOR_CSV_URL, HOSPITAL_CSV_URL } from '../data/storedAccounts';

interface RegisteredDirectorySectionProps {
  donors: DonorAccountRecord[];
  hospitals: HospitalAccountRecord[];
  onResetDatasets: () => void;
  onOpenRegister: () => void;
}

const BLOOD_GROUPS: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
const HOSPITAL_TYPES = ['Government', 'Private', 'Trust', 'Other'] as const;

export const RegisteredDirectorySection: React.FC<RegisteredDirectorySectionProps> = ({
  donors,
  hospitals,
  onResetDatasets,
  onOpenRegister,
}) => {
  const [activeTab, setActiveTab] = useState<'donors' | 'hospitals'>('donors');
  const [searchQuery, setSearchQuery] = useState('');
  const [bloodGroupFilter, setBloodGroupFilter] = useState<string>('ALL');
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [hospitalTypeFilter, setHospitalTypeFilter] = useState<string>('ALL');
  const [bloodCentreFilter, setBloodCentreFilter] = useState<'ALL' | 'YES' | 'NO'>('ALL');
  const [selectedDonor, setSelectedDonor] = useState<DonorAccountRecord | null>(null);
  const [selectedHospital, setSelectedHospital] = useState<HospitalAccountRecord | null>(null);

  const uniqueDonorStates = useMemo(
    () => Array.from(new Set(donors.map((d) => d.state))).sort(),
    [donors]
  );

  const uniqueHospitalStates = useMemo(
    () => Array.from(new Set(hospitals.map((h) => h.state))).sort(),
    [hospitals]
  );

  const filteredDonors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return donors.filter((d) => {
      if (bloodGroupFilter !== 'ALL' && d.bloodGroup !== bloodGroupFilter) return false;
      if (stateFilter !== 'ALL' && d.state !== stateFilter) return false;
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
  }, [donors, searchQuery, bloodGroupFilter, stateFilter]);

  const filteredHospitals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return hospitals.filter((h) => {
      if (hospitalTypeFilter !== 'ALL' && h.type !== hospitalTypeFilter) return false;
      if (stateFilter !== 'ALL' && h.state !== stateFilter) return false;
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
  }, [hospitals, searchQuery, hospitalTypeFilter, stateFilter, bloodCentreFilter]);

  const handleTabChange = (tab: 'donors' | 'hospitals') => {
    setActiveTab(tab);
    setStateFilter('ALL');
  };

  return (
    <section
      id="registered-directory"
      className="relative bg-neutral-950 py-14 lg:py-20 border-b border-neutral-900"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 pb-6 border-b border-neutral-800/80">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-950/50 px-3 py-1 text-xs text-rose-300">
              <Database className="h-3.5 w-3.5 text-rose-400" />
              <span className="font-semibold tracking-wide">Stored Registry</span>
            </div>
            <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Registered Donors & Hospital Accounts
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-neutral-400 max-w-2xl">
              Stored locally in your browser from your uploaded datasets. Sandbox passwords are omitted from client storage; newly registered accounts are added here automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={activeTab === 'donors' ? DONOR_CSV_URL : HOSPITAL_CSV_URL}
              download
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:border-neutral-700 transition"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Source CSV</span>
            </a>

            <button
              type="button"
              onClick={onResetDatasets}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-neutral-300 hover:text-white hover:border-neutral-700 transition cursor-pointer"
              title="Restore original 10 donor and 10 hospital records"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Seed Data</span>
            </button>

            <button
              type="button"
              onClick={onOpenRegister}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-700 px-4 py-2 text-xs font-bold text-white shadow-md shadow-rose-950/60 hover:brightness-110 active:scale-95 transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Account</span>
            </button>
          </div>
        </div>

        {/* Controls Bar: Tabs + Search + Filters */}
        <div className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Tabs */}
            <div className="inline-flex rounded-xl bg-neutral-900 p-1 border border-neutral-800 self-start">
              <button
                type="button"
                onClick={() => handleTabChange('donors')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  activeTab === 'donors'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                <span>Individual Donors</span>
                <span className="rounded bg-black/25 px-1.5 py-0.5 text-[10px]">
                  {donors.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('hospitals')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  activeTab === 'hospitals'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Hospital Accounts</span>
                <span className="rounded bg-black/25 px-1.5 py-0.5 text-[10px]">
                  {hospitals.length}
                </span>
              </button>
            </div>

            {/* Search */}
            <div className="relative w-full md:max-w-sm">
              <Search className="h-4 w-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeTab === 'donors'
                    ? 'Search name, username, city, phone...'
                    : 'Search hospital, reg no., license, city...'
                }
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 pl-10 pr-4 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Filter Row */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {activeTab === 'donors' ? (
              <>
                <select
                  value={bloodGroupFilter}
                  onChange={(e) => setBloodGroupFilter(e.target.value)}
                  className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-neutral-200 focus:border-rose-500 focus:outline-none"
                >
                  <option value="ALL">All Blood Groups</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      Blood Group: {bg}
                    </option>
                  ))}
                </select>

                <select
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-neutral-200 focus:border-rose-500 focus:outline-none"
                >
                  <option value="ALL">All States</option>
                  {uniqueDonorStates.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <span className="text-neutral-500 ml-auto">
                  Showing {filteredDonors.length} of {donors.length} donor records
                </span>
              </>
            ) : (
              <>
                <select
                  value={hospitalTypeFilter}
                  onChange={(e) => setHospitalTypeFilter(e.target.value)}
                  className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-neutral-200 focus:border-rose-500 focus:outline-none"
                >
                  <option value="ALL">All Hospital Types</option>
                  {HOSPITAL_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>

                <select
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-neutral-200 focus:border-rose-500 focus:outline-none"
                >
                  <option value="ALL">All States</option>
                  {uniqueHospitalStates.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <select
                  value={bloodCentreFilter}
                  onChange={(e) => setBloodCentreFilter(e.target.value as 'ALL' | 'YES' | 'NO')}
                  className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-neutral-200 focus:border-rose-500 focus:outline-none"
                >
                  <option value="ALL">Blood Centre: All</option>
                  <option value="YES">Operates Blood Centre</option>
                  <option value="NO">No Blood Centre</option>
                </select>

                <span className="text-neutral-500 ml-auto">
                  Showing {filteredHospitals.length} of {hospitals.length} hospital records
                </span>
              </>
            )}
          </div>
        </div>

        {/* Table View */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/60">
          {activeTab === 'donors' ? (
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
                      <tr
                        key={donor.id}
                        className="hover:bg-neutral-800/40 transition-colors"
                      >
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
                          <span className="inline-flex items-center gap-1 rounded-lg bg-rose-950/80 border border-rose-700/40 px-2.5 py-1 text-xs font-bold text-rose-300">
                            <Droplets className="h-3 w-3" />
                            {donor.bloodGroupLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-neutral-300 whitespace-nowrap">
                          <div>{donor.dateOfBirth}</div>
                          <div className="text-[11px] text-neutral-500">{donor.age} yrs</div>
                        </td>
                        <td className="px-4 py-3.5 text-neutral-300">
                          <div className="font-medium text-neutral-200">{donor.city}, {donor.state}</div>
                          <div className="text-[11px] text-neutral-500">
                            {donor.houseStreet} (Pin: {donor.pincode})
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-neutral-300">
                          <div className="font-mono text-[11px]">{donor.mobileNumber}</div>
                          <div className="text-[11px] text-neutral-500 truncate max-w-[180px]">
                            {donor.email}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-emerald-400">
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
          ) : (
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
                      <tr
                        key={hosp.id}
                        className="hover:bg-neutral-800/40 transition-colors"
                      >
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-white">{hosp.name}</div>
                          <div className="text-[11px] text-neutral-400 flex items-center gap-1.5 mt-0.5">
                            <span className="font-mono">{hosp.contactNumber}</span>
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
                          <div className="font-medium text-neutral-200">{hosp.city}, {hosp.state}</div>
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
                            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-950/70 border border-emerald-700/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                              <ShieldCheck className="h-3 w-3" />
                              Yes
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-lg bg-neutral-800/80 border border-neutral-700 px-2.5 py-1 text-[11px] text-neutral-400">
                              No
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-neutral-300 whitespace-nowrap">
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
          )}
        </div>
      </div>

      {/* Donor Full Details Modal */}
      {selectedDonor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md">
          <div className="relative w-full max-w-xl rounded-3xl border border-rose-900/60 bg-neutral-900 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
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
              <DetailItem icon={<Droplets className="h-3.5 w-3.5 text-rose-400" />} label="Blood Group" value={selectedDonor.bloodGroupLabel} />
              <DetailItem icon={<Calendar className="h-3.5 w-3.5 text-rose-400" />} label="Date of Birth / Age" value={`${selectedDonor.dateOfBirth} (${selectedDonor.age} years)`} />
              <DetailItem icon={<UserCheck className="h-3.5 w-3.5 text-rose-400" />} label="Gender" value={selectedDonor.gender} />
              <DetailItem icon={<Phone className="h-3.5 w-3.5 text-rose-400" />} label="Mobile Number" value={selectedDonor.mobileNumber} />
              <DetailItem icon={<Mail className="h-3.5 w-3.5 text-rose-400" />} label="Email Address" value={selectedDonor.email} full />
              <DetailItem icon={<MapPin className="h-3.5 w-3.5 text-rose-400" />} label="Address" value={`${selectedDonor.houseStreet}, ${selectedDonor.city}, ${selectedDonor.state} - Pincode ${selectedDonor.pincode}`} full />
              <DetailItem label="Mobile OTP Verification" value={selectedDonor.mobileOtpStatus} full />
              <DetailItem label="Email Verification" value={selectedDonor.emailVerificationStatus} full />
              <DetailItem label="Terms / Privacy Consent" value={selectedDonor.consentStatus} full />
              <DetailItem label="Credentials Note" value="Password not stored in browser directory for safety." full />
            </div>
          </div>
        </div>
      )}

      {/* Hospital Full Details Modal */}
      {selectedHospital && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md">
          <div className="relative w-full max-w-2xl rounded-3xl border border-rose-900/60 bg-neutral-900 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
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
                  {selectedHospital.type} • Reg No: <span className="font-mono text-rose-300">{selectedHospital.registrationNumber}</span>
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <DetailItem icon={<MapPin className="h-3.5 w-3.5 text-rose-400" />} label="Hospital Address" value={`${selectedHospital.address}, ${selectedHospital.city}, ${selectedHospital.state} - Pincode ${selectedHospital.pincode}`} full />
              <DetailItem icon={<Phone className="h-3.5 w-3.5 text-rose-400" />} label="Hospital Contact Number" value={selectedHospital.contactNumber} />
              <DetailItem icon={<Mail className="h-3.5 w-3.5 text-rose-400" />} label="Official Email ID" value={selectedHospital.officialEmail} />
              <DetailItem icon={<UserCheck className="h-3.5 w-3.5 text-rose-400" />} label="Authorized Person" value={`${selectedHospital.authorizedPersonName} (${selectedHospital.designation})`} full />
              <DetailItem icon={<Phone className="h-3.5 w-3.5 text-rose-400" />} label="Authorized Mobile" value={selectedHospital.authorizedPersonMobile} />
              <DetailItem icon={<Mail className="h-3.5 w-3.5 text-rose-400" />} label="Authorized Email" value={selectedHospital.authorizedPersonEmail} />
              <DetailItem icon={<FileText className="h-3.5 w-3.5 text-rose-400" />} label="Certificate File" value={selectedHospital.certificateFilename} />
              <DetailItem label="Registration / License No." value={selectedHospital.licenseNumber} />
              <DetailItem label="Issuing Authority" value={selectedHospital.issuingAuthority} />
              <DetailItem icon={<Calendar className="h-3.5 w-3.5 text-rose-400" />} label="Registration / Expiry" value={`${selectedHospital.dateOfRegistration} → ${selectedHospital.expiryDate}`} />
              <DetailItem label="Operates Blood Centre / Bank" value={selectedHospital.operatesBloodCentre ? 'Yes' : 'No'} />
              <DetailItem label="Username / Official Email" value={selectedHospital.username} />
              {selectedHospital.operatesBloodCentre && selectedHospital.bloodCentreName && (
                <DetailItem label="Blood Centre Name" value={`${selectedHospital.bloodCentreName}${selectedHospital.bloodCentreRegNumber ? ` (${selectedHospital.bloodCentreRegNumber})` : ''}`} full />
              )}
              <DetailItem label="OTP Verification" value={selectedHospital.otpStatus} full />
              <DetailItem label="Credentials Note" value="Password not stored in browser directory for safety." full />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

interface DetailItemProps {
  label: string;
  value: string;
  icon?: React.ReactNode;
  full?: boolean;
}

const DetailItem: React.FC<DetailItemProps> = ({ label, value, icon, full }) => (
  <div
    className={`rounded-xl border border-neutral-800 bg-neutral-950/80 p-3 ${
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
