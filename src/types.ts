export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type AvailabilityStatus = 'Available Now' | 'Within 1 Hour' | 'Within 3 Hours' | 'Scheduled Only' | 'Unavailable (Cooldown)';

export type UrgencyLevel = 'Code Red (Life Critical)' | 'Code Orange (Urgent Surgery)' | 'Code Yellow (Routine Reserve)';

export interface Donor {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  area: string;
  address: string;
  distanceKm: number;
  etaMinutes: number;
  availability: AvailabilityStatus;
  verified: boolean;
  medicalLicenseId?: string;
  lastDonatedDate: string;
  donationCount: number;
  phone: string;
  email: string;
  antibodyScreened: boolean;
  plateletsEligible: boolean;
  avatarUrl: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export type StockStatus = 'Critical' | 'Low' | 'Adequate' | 'Surplus';

export interface DonationCenter {
  id: string;
  name: string;
  type: 'Trauma Center Level 1' | 'Regional Blood Bank' | 'Specialty Transfusion Center' | 'Community Blood Drive';
  address: string;
  area: string;
  distanceKm: number;
  etaMinutes: number;
  openHours: string;
  openNow: boolean;
  phone: string;
  emergencyHelpline: string;
  stocks: Record<BloodGroup, StockStatus>;
  mapCoordinates: {
    x: number; // 0-100 percentage on visual map
    y: number; // 0-100 percentage on visual map
  };
}

export interface EmergencyRequest {
  id: string;
  hospitalName: string;
  department: string;
  requesterStaff: string;
  patientBloodGroup: BloodGroup;
  unitsNeeded: number;
  urgency: UrgencyLevel;
  notes: string;
  timestamp: string;
  status: 'Broadcasting' | 'Matched' | 'En Route' | 'Fulfilled';
  contactPhone: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  affiliation: string;
  quote: string;
  bloodGroupBadge?: BloodGroup;
  avatar: string;
  metric?: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface DonorAccountRecord {
  id: string;
  fullName: string;
  dateOfBirth: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  bloodGroup: BloodGroup;
  bloodGroupLabel: string;
  mobileNumber: string;
  email: string;
  houseStreet: string;
  state: string;
  city: string;
  pincode: string;
  username: string;
  mobileOtpStatus: string;
  emailVerificationStatus: string;
  consentStatus: string;
  isTestRecord: boolean;
  registeredAt: string;
}

export interface HospitalAccountRecord {
  id: string;
  name: string;
  type: 'Government' | 'Private' | 'Trust' | 'Other';
  registrationNumber: string;
  address: string;
  state: string;
  city: string;
  pincode: string;
  contactNumber: string;
  officialEmail: string;
  authorizedPersonName: string;
  designation: string;
  authorizedPersonMobile: string;
  authorizedPersonEmail: string;
  certificateFilename: string;
  licenseNumber: string;
  issuingAuthority: string;
  dateOfRegistration: string;
  expiryDate: string;
  operatesBloodCentre: boolean;
  bloodCentreRegNumber?: string;
  bloodCentreName?: string;
  bloodCentreLicenceDocName?: string;
  bloodCentreContactNumber?: string;
  username: string;
  otpStatus: string;
  isTestRecord: boolean;
  registeredAt: string;
}

export interface PortalBloodRequest {
  id: string;
  hospitalName: string;
  bloodGroup: BloodGroup;
  units: number;
  urgency: 'Critical' | 'Urgent' | 'Routine';
  department: string;
  notes: string;
  status: 'Open' | 'Donor Accepted' | 'Fulfilled';
  acceptedBy?: string;
  declinedBy?: string[];
  patientName?: string;
  hospitalLocation?: string;
  contactNumber?: string;
  requiredDate?: string;
  approvalStatus?: 'Pending Review' | 'Approved' | 'Rejected' | 'Fulfilled';
  appointmentDate?: string;
  createdAt: string;
}

export interface TransfusionRecord {
  id: string;
  patientName: string;
  patientId: string;
  bloodGroup: BloodGroup;
  units: number;
  date: string;
  clinician: string;
  notes: string;
}

export interface DonationAppointment {
  id: string;
  donorName: string;
  bloodGroup: BloodGroup;
  date: string;
  time: string;
  type: 'Whole Blood' | 'Platelets' | 'Plasma';
  status: 'Scheduled' | 'Completed' | 'Cancelled';
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  department: string;
  contact: string;
}

export interface DonorDonationEntry {
  id: string;
  date: string;
  center: string;
  bloodGroup: BloodGroup;
  units: number;
  type: 'Whole Blood' | 'Platelets' | 'Plasma';
}

export interface WebsiteReview {
  id: string;
  author: string;
  role: 'Donor' | 'Hospital Staff' | 'Recipient' | 'Visitor';
  affiliation: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  bloodGroup?: BloodGroup;
  verified: boolean;
  createdAt: string;
}

export interface CrewSession {
  username: string;
  slotLabel: string;
  loginAt: string;
  loginNumber: number;
}

