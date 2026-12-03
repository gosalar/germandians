import { HOUSING, SETTLING_IN } from '@/utils/applicationFacts';
import { HOUSING_SUPPORT } from '@/utils/constants';

export const HOUSING_COPY = {
  label: 'Housing and settling in',
  title: 'Our support doesn’t stop at admission.',
  beforeTitle: 'Before you fly',
  before: 'We help you look for a room, prepare and follow up on housing applications, and look for a temporary stay if you haven’t secured a place.',
  afterTitle: 'Once you land',
  after: 'We help you prepare for city registration, open a bank account, and meet students who’ve already settled in.',
  checklistLink: 'Every arrival step, in the arrival checklist',
  sources: 'Official sources',
} as const;

/** A practical point in a housing card: what it is about, and what to know. */
export interface HousingPoint {
  label: string;
  text: string;
}

/** Room applications and temporary stays, from the housing facts, and the outside costs. */
export const BEFORE_POINTS: readonly HousingPoint[] = [
  { label: 'Room applications', text: HOUSING.applications },
  { label: 'Temporary stays', text: HOUSING.alternatives },
  { label: 'Rent and deposits', text: HOUSING_SUPPORT.costs },
];

/** City registration and banking, the first two steps after moving in. */
export const AFTER_POINTS: readonly HousingPoint[] = [
  { label: 'City registration (Anmeldung)', text: SETTLING_IN.registration },
  { label: 'Bank account', text: SETTLING_IN.bank },
];
