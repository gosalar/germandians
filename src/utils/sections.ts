/** In-page anchors. All are on the home page except the German lessons form, on Learn German, and the team, on About. */
export const SECTIONS = {
  top: 'top',
  fees: 'fees',
  housing: 'housing',
  journey: 'journey',
  community: 'community',
  learnGerman: 'learn-german',
  /** The German lessons enquiry form, on the Learn German page. */
  germanLessonsForm: 'german-lessons-form',
  faq: 'faq',
  contact: 'contact',
  contactForm: 'contact-form',
  mentors: 'why',
  sop: 'sop',
  /** The team section on About, rendered while `TEAM` has entries. */
  aboutTeam: 'about-team',
} as const;
