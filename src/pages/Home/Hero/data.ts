import { INTAKE_SEATS, PROFILE_REVIEW_CTA } from '@/utils/constants';
import { siteConfig } from '@/utils/siteConfig';

export const HERO_COPY = {
  title: 'Study in Germany with the people already there.',
  lede: 'Student mentors living in Germany.',
  profileReview: PROFILE_REVIEW_CTA,
  tools: 'Try the free tools',
  paintingAlt: 'Palette-knife painting of the German flag sweeping into the Indian tricolour',
  intakeLabel: `${siteConfig.intake} · ${INTAKE_SEATS} places.`,
  intakeNote: 'Not sure if you’re ready? We’ll help you work out which intake to aim for.',
} as const;
