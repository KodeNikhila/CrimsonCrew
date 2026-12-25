import {
  BloodGroup,
  DonationAppointment,
  DonorDonationEntry,
  PortalBloodRequest,
  StaffMember,
  TransfusionRecord,
} from '../types';

const KEYS = {
  inventory: 'crimson_crew_inventory_v1',
  requests: 'crimson_crew_requests_v1',
  transfusions: 'crimson_crew_transfusions_v1',
  appointments: 'crimson_crew_appointments_v1',
  staff: 'crimson_crew_staff_v1',
  donorAvailability: 'crimson_crew_donor_availability_v1',
  donorHistory: 'crimson_crew_donor_history_v1',
  hospitalSettings: 'crimson_crew_hospital_settings_v1',
};

export const DEFAULT_INVENTORY: Record<BloodGroup, number> = {
  'O-': 3,
  'O+': 18,
  'A-': 5,
  'A+': 22,
  'B-': 4,
  'B+': 16,
  'AB-': 2,
  'AB+': 11,
};

export const DEFAULT_REQUESTS: PortalBloodRequest[] = [
  {
    id: 'req-101',
    patientName: 'Emergency Surgical Case #101',
    hospitalName: 'TEST HOSPITAL 04 - Riverbend Hospital',
    hospitalLocation: 'Riverbend District, Central Campus',
    contactNumber: '4444444404',
    requiredDate: '2026-12-25',
    bloodGroup: 'O-',
    units: 2,
    urgency: 'Critical',
    department: 'Emergency Trauma Bay',
    notes: 'Urgent red cell reserve needed for acute surgical case.',
    status: 'Open',
    createdAt: '2026-12-24 09:15',
  },
  {
    id: 'req-102',
    patientName: 'Orthopedic Patient #102',
    hospitalName: 'TEST HOSPITAL 07 - Maple Leaf Hospital',
    hospitalLocation: 'Maple Leaf Avenue, North Zone',
    contactNumber: '4444444407',
    requiredDate: '2026-12-26',
    bloodGroup: 'A+',
    units: 3,
    urgency: 'Urgent',
    department: 'Orthopedics OT',
    notes: 'Pre-operative standby for scheduled morning procedure.',
    status: 'Open',
    createdAt: '2026-12-24 08:40',
  },
  {
    id: 'req-103',
    patientName: 'Hematology Case #103',
    hospitalName: 'TEST HOSPITAL 01 - Sunrise Care',
    hospitalLocation: 'Sunrise Boulevard, East Sector',
    contactNumber: '4444444401',
    requiredDate: '2026-12-28',
    bloodGroup: 'B-',
    units: 1,
    urgency: 'Routine',
    department: 'Hematology Ward',
    notes: 'Scheduled support transfusion.',
    status: 'Open',
    createdAt: '2026-12-23 17:20',
  },
];

export const DEFAULT_TRANSFUSIONS: TransfusionRecord[] = [
  {
    id: 'tr-1',
    patientName: 'Patient Case #4081',
    patientId: 'PT-4081',
    bloodGroup: 'O+',
    units: 2,
    date: '2026-12-22',
    clinician: 'Medical Superintendent',
    notes: 'Cross-matched and completed with no adverse reaction.',
  },
  {
    id: 'tr-2',
    patientName: 'Patient Case #4074',
    patientId: 'PT-4074',
    bloodGroup: 'A+',
    units: 1,
    date: '2026-12-20',
    clinician: 'Duty Transfusion Officer',
    notes: 'Standard post-operative recovery support.',
  },
];

export const DEFAULT_APPOINTMENTS: DonationAppointment[] = [
  {
    id: 'apt-1',
    donorName: 'TEST DONOR 05 - Kabir Demo',
    bloodGroup: 'O-',
    date: '2026-12-26',
    time: '10:30',
    type: 'Whole Blood',
    status: 'Scheduled',
  },
  {
    id: 'apt-2',
    donorName: 'TEST DONOR 02 - Anaya Demo',
    bloodGroup: 'A+',
    date: '2026-12-27',
    time: '14:00',
    type: 'Platelets',
    status: 'Scheduled',
  },
];

export const DEFAULT_STAFF: StaffMember[] = [
  {
    id: 'st-1',
    name: 'Duty Blood Bank Officer',
    role: 'Transfusion Coordinator',
    department: 'Blood Centre',
    contact: 'Ext. 204',
  },
  {
    id: 'st-2',
    name: 'Head Emergency Nurse',
    role: 'Trauma Intake Lead',
    department: 'Emergency Dept.',
    contact: 'Ext. 112',
  },
];

export interface HospitalSettings {
  lowStockThreshold: number;
  criticalThreshold: number;
  enforceCooldown: boolean;
  instantAlerts: boolean;
}

export const DEFAULT_HOSPITAL_SETTINGS: HospitalSettings = {
  lowStockThreshold: 8,
  criticalThreshold: 4,
  enforceCooldown: true,
  instantAlerts: true,
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export const loadInventory = () => loadJson<Record<BloodGroup, number>>(KEYS.inventory, DEFAULT_INVENTORY);
export const saveInventory = (val: Record<BloodGroup, number>) => saveJson(KEYS.inventory, val);

export const loadRequests = () => loadJson<PortalBloodRequest[]>(KEYS.requests, DEFAULT_REQUESTS);
export const saveRequests = (val: PortalBloodRequest[]) => saveJson(KEYS.requests, val);

export const loadTransfusions = () => loadJson<TransfusionRecord[]>(KEYS.transfusions, DEFAULT_TRANSFUSIONS);
export const saveTransfusions = (val: TransfusionRecord[]) => saveJson(KEYS.transfusions, val);

export const loadAppointments = () => loadJson<DonationAppointment[]>(KEYS.appointments, DEFAULT_APPOINTMENTS);
export const saveAppointments = (val: DonationAppointment[]) => saveJson(KEYS.appointments, val);

export const loadStaff = () => loadJson<StaffMember[]>(KEYS.staff, DEFAULT_STAFF);
export const saveStaff = (val: StaffMember[]) => saveJson(KEYS.staff, val);

export const loadHospitalSettings = () => loadJson<HospitalSettings>(KEYS.hospitalSettings, DEFAULT_HOSPITAL_SETTINGS);
export const saveHospitalSettings = (val: HospitalSettings) => saveJson(KEYS.hospitalSettings, val);

export function loadDonorAvailabilityMap(): Record<string, boolean> {
  return loadJson<Record<string, boolean>>(KEYS.donorAvailability, {});
}

export function saveDonorAvailabilityMap(map: Record<string, boolean>): void {
  saveJson(KEYS.donorAvailability, map);
}

export function loadDonorHistoryMap(): Record<string, DonorDonationEntry[]> {
  return loadJson<Record<string, DonorDonationEntry[]>>(KEYS.donorHistory, {});
}

export function saveDonorHistoryMap(map: Record<string, DonorDonationEntry[]>): void {
  saveJson(KEYS.donorHistory, map);
}
