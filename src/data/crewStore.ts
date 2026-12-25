import { WebsiteReview } from '../types';

export interface CrewCredentialSlot {
  slotId: string;
  slotLabel: string;
  username: string;
  password: string;
  assigned: boolean;
}

export const MAX_CREW_ACCOUNTS = 2;

export const CREW_CREDENTIAL_SLOTS: CrewCredentialSlot[] = [
  {
    slotId: 'slot-1',
    slotLabel: 'Crew Account 1',
    username: 'kode_nikhila',
    password: 'nikki_20',
    assigned: true,
  },
  {
    slotId: 'slot-2',
    slotLabel: 'Crew Account 2',
    username: '',
    password: '',
    assigned: false,
  },
];

export const ASSIGNED_CREW_ACCOUNTS_COUNT = CREW_CREDENTIAL_SLOTS.filter((s) => s.assigned).length;

export interface CrewAccessState {
  loginsUsed: number;
  history: { username: string; slotLabel: string; loginAt: string }[];
}

const KEYS = {
  crewAccess: 'crimson_crew_access_state_v1',
  reviews: 'crimson_crew_website_reviews_v1',
};

const DEFAULT_ACCESS_STATE: CrewAccessState = {
  loginsUsed: 0,
  history: [],
};

export const DEFAULT_WEBSITE_REVIEWS: WebsiteReview[] = [
  {
    id: 'rev-1',
    author: 'Dr. Claire Beauchamp, MD, FACS',
    role: 'Hospital Staff',
    affiliation: 'Metropolitan Level-1 Trauma Center',
    rating: 5,
    comment:
      'In severe polytrauma cases, waiting 45 minutes for O-negative red blood cells can mean irreversible shock. With Crimson Crew, our trauma bay notified three verified nearby universal donors who responded within 12 minutes.',
    bloodGroup: 'O-',
    verified: true,
    createdAt: '2026-12-20',
  },
  {
    id: 'rev-2',
    author: 'Miriam Vance',
    role: 'Recipient',
    affiliation: 'Postpartum Hemorrhage Survivor',
    rating: 5,
    comment:
      'During my emergency C-section, I required four immediate units of B-negative blood. The hospital staff secured matching units right away through the network. My son and I are both alive today because of selfless nearby donors.',
    bloodGroup: 'B-',
    verified: true,
    createdAt: '2026-12-18',
  },
  {
    id: 'rev-3',
    author: 'Dr. Aris Thorne, MD, PhD',
    role: 'Hospital Staff',
    affiliation: 'Northwestern Health System',
    rating: 5,
    comment:
      'The verification workflow protects hospital integrity. We know every donor on the platform has passed pre-screening and safe cooldown enforcement. It has eliminated 90% of our frantic telephone round-robins.',
    verified: true,
    createdAt: '2026-12-15',
  },
  {
    id: 'rev-4',
    author: 'Julian Henderson',
    role: 'Donor',
    affiliation: 'Verified Community Donor (38 Donations)',
    rating: 5,
    comment:
      'I only get pinged when an actual hospital ER within my radius is in critical deficit. No spam, no cold calls—just clear details and a fast path to help.',
    bloodGroup: 'O-',
    verified: true,
    createdAt: '2026-12-12',
  },
  {
    id: 'rev-5',
    author: 'Ananya Nair',
    role: 'Donor',
    affiliation: 'Registered A+ Voluntary Donor',
    rating: 4,
    comment:
      'The donor dashboard is clean and easy to follow. Checking my blood eligibility and accepting requests from the Notifications screen takes seconds. Would love calendar reminders next.',
    bloodGroup: 'A+',
    verified: true,
    createdAt: '2026-12-10',
  },
  {
    id: 'rev-6',
    author: 'Rohan Kulkarni',
    role: 'Hospital Staff',
    affiliation: 'Riverbend Blood Centre Coordinator',
    rating: 4,
    comment:
      'Inventory tracking and donor scheduling save our desk team a lot of manual paperwork every shift. Very crisp interface.',
    verified: true,
    createdAt: '2026-12-07',
  },
];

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

export function loadCrewAccessState(): CrewAccessState {
  return loadJson<CrewAccessState>(KEYS.crewAccess, DEFAULT_ACCESS_STATE);
}

export function saveCrewAccessState(state: CrewAccessState): void {
  saveJson(KEYS.crewAccess, state);
}

export function resetCrewAccessState(): CrewAccessState {
  saveCrewAccessState(DEFAULT_ACCESS_STATE);
  return DEFAULT_ACCESS_STATE;
}

export function authenticateCrewUser(
  usernameInput: string,
  passwordInput: string
):
  | {
      ok: true;
      slotLabel: string;
      username: string;
      loginNumber: number;
      state: CrewAccessState;
    }
  | { ok: false; error: string; state: CrewAccessState } {
  const current = loadCrewAccessState();

  const normalizedUser = usernameInput.trim();
  const matched = CREW_CREDENTIAL_SLOTS.find(
    (slot) =>
      slot.assigned &&
      slot.username === normalizedUser &&
      slot.password === passwordInput
  );

  if (!matched) {
    return {
      ok: false,
      error: 'Invalid Crew username or password. Please verify your assigned credentials.',
      state: current,
    };
  }

  const nextState: CrewAccessState = {
    loginsUsed: current.loginsUsed + 1,
    history: [
      {
        username: matched.username,
        slotLabel: matched.slotLabel,
        loginAt: new Date().toLocaleString(),
      },
      ...current.history.slice(0, 19),
    ],
  };

  saveCrewAccessState(nextState);

  return {
    ok: true,
    slotLabel: matched.slotLabel,
    username: matched.username,
    loginNumber: nextState.loginsUsed,
    state: nextState,
  };
}

export function loadWebsiteReviews(): WebsiteReview[] {
  return loadJson<WebsiteReview[]>(KEYS.reviews, DEFAULT_WEBSITE_REVIEWS);
}

export function saveWebsiteReviews(reviews: WebsiteReview[]): void {
  saveJson(KEYS.reviews, reviews);
}
