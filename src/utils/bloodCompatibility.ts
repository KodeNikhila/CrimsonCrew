import { BloodGroup } from '../types';

export interface CompatibilityInfo {
  canReceiveFrom: BloodGroup[];
  canDonateTo: BloodGroup[];
  description: string;
  isUniversalDonor?: boolean;
  isUniversalRecipient?: boolean;
}

export const BLOOD_COMPATIBILITY_RULES: Record<BloodGroup, CompatibilityInfo> = {
  'O-': {
    canReceiveFrom: ['O-'],
    canDonateTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    description: 'Universal Red Blood Cell Donor. Critical in trauma resuscitation and emergency units when recipient blood type is unknown.',
    isUniversalDonor: true,
  },
  'O+': {
    canReceiveFrom: ['O-', 'O+'],
    canDonateTo: ['O+', 'A+', 'B+', 'AB+'],
    description: 'Most common blood type. Vital for positive Rh recipients undergoing major surgeries or trauma care.',
  },
  'A-': {
    canReceiveFrom: ['O-', 'A-'],
    canDonateTo: ['A-', 'A+', 'AB-', 'AB+'],
    description: 'Can donate to any A or AB patient. Rare and critical for Rh-negative recipients.',
  },
  'A+': {
    canReceiveFrom: ['O-', 'O+', 'A-', 'A+'],
    canDonateTo: ['A+', 'AB+'],
    description: 'Second most common blood type. Constantly utilized in oncology, surgical, and orthopedics wards.',
  },
  'B-': {
    canReceiveFrom: ['O-', 'B-'],
    canDonateTo: ['B-', 'B+', 'AB-', 'AB+'],
    description: 'Rare blood group (less than 2% of population). Essential reserve for specialized pediatric and sickle cell care.',
  },
  'B+': {
    canReceiveFrom: ['O-', 'O+', 'B-', 'B+'],
    canDonateTo: ['B+', 'AB+'],
    description: 'Crucial for cardiac bypass surgeries and trauma blood transfusions for B+ and AB+ recipients.',
  },
  'AB-': {
    canReceiveFrom: ['O-', 'A-', 'B-', 'AB-'],
    canDonateTo: ['AB-', 'AB+'],
    description: 'Rarest blood group (approx 1%). High plasma donation value in clinical settings.',
  },
  'AB+': {
    canReceiveFrom: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    canDonateTo: ['AB+'],
    description: 'Universal Red Blood Cell Recipient. Can receive red blood cells from every single blood group.',
    isUniversalRecipient: true,
  },
};

/**
 * Returns true if donor blood is safely compatible with recipient blood group
 */
export function isBloodCompatible(donorGroup: BloodGroup, recipientGroup: BloodGroup): boolean {
  const recipientRule = BLOOD_COMPATIBILITY_RULES[recipientGroup];
  return recipientRule.canReceiveFrom.includes(donorGroup);
}

/**
 * Get all compatible donor types for a specific recipient
 */
export function getCompatibleDonorTypes(recipientGroup: BloodGroup): BloodGroup[] {
  return BLOOD_COMPATIBILITY_RULES[recipientGroup].canReceiveFrom;
}

/**
 * Get all compatible recipient types for a specific donor
 */
export function getCompatibleRecipientTypes(donorGroup: BloodGroup): BloodGroup[] {
  return BLOOD_COMPATIBILITY_RULES[donorGroup].canDonateTo;
}
