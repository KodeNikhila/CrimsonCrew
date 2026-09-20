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
