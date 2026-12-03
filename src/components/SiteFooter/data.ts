import { CONTACT, DESTINATIONS, PAGE_LINKS } from '@/utils/constants';

export const FOOTER_COPY = {
  linksLabel: 'Footer',
  tagline: 'Guidance for Indian students heading to Germany, from students who are already there.',
  copyright: (year: string) => `© ${year} Germandians`,
  operatedBy: (operator: string) => `Operated by ${operator}`,
  placesOpen: (intake: string, seatsLeft: number, seats: number) =>
    `${intake}: ${seatsLeft} of ${seats} places open`,
} as const;

export const FOOTER_LINKS = [
  { destination: DESTINATIONS.instagram, label: 'Instagram' },
  { destination: DESTINATIONS.email, label: CONTACT.email },
  PAGE_LINKS.tools,
  PAGE_LINKS.gradeCheck,
  PAGE_LINKS.requirements,
  PAGE_LINKS.dmat,
  PAGE_LINKS.dmatPractice,
  PAGE_LINKS.about,
  PAGE_LINKS.community,
  PAGE_LINKS.learnGerman,
  PAGE_LINKS.budget,
  PAGE_LINKS.sopPlanner,
  PAGE_LINKS.germanWords,
  PAGE_LINKS.applicationPlan,
  PAGE_LINKS.creditMatch,
  PAGE_LINKS.arrival,
  PAGE_LINKS.choosingHelp,
  PAGE_LINKS.parents,
  PAGE_LINKS.faq,
  PAGE_LINKS.privacy,
  PAGE_LINKS.terms,
  { destination: DESTINATIONS.backToTop, label: 'Back to top' },
] as const;
