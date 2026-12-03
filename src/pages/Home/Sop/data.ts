export const SOP_COPY = {
  title: 'How we work on your SOP with you',
  intro: 'We’ve seen consultancies hand students generic, AI-written SOPs. We do it differently: your mentor works with you to connect your real experiences to the programme you’re applying to.',
  exampleTitle: 'What a revision looks like',
  exampleLabel: 'Illustrative example. The student and details are invented.',
  before: 'Before',
  after: 'After',
  /** Read by screen readers before each sticker, so the note is not taken as part of the draft. */
  noteLead: 'Note: ',
  plannerLink: 'Plan your own SOP',
  caseTitle: 'Grades weren’t the whole story',
  caseBody: 'Two students applied to the same German technical university in the Winter 2025 cycle. Germandians helped one of them plan their application and revise their Statement of Purpose.',
  caseNote: 'The applicant with the higher CGPA wasn’t admitted. The applicant with the lower CGPA was.',
} as const;

/** A run of a draft: plain text, or a marked passage with the sticker that names what is wrong or what changed. */
export type DraftPart = { text: string } | { mark: string; note: string };

/** The illustrative drafts: the same paragraph before and after a revision with a mentor. */
export const DRAFTS: Record<'before' | 'after', readonly DraftPart[]> = {
  before: [
    { mark: 'Since my childhood I have always been passionate about mechanical engineering.', note: 'Could be anyone' },
    { text: ' I am a hardworking, dedicated and sincere student. ' },
    { mark: 'Due to some personal reasons I had backlogs,', note: 'Hides the reason' },
    { text: ' but I cleared them all and I am now fully ready for a master’s degree in Germany.' },
  ],
  after: [
    {
      mark: 'In my fourth semester I failed six subjects while working evenings at my uncle’s workshop after my father’s surgery.',
      note: 'Says what happened, once',
    },
    { text: ' I cleared every one of them over the next two semesters, and ' },
    {
      mark: 'the workshop is where I learned to diagnose hydraulic faults, the problem my final-year project on pump efficiency set out to solve.',
      note: 'Links it to the course',
    },
  ],
};

export const APPLICANTS = [
  { tab: 'Applicant A', cgpa: '7.8 CGPA', backlogs: 'No backlogs', verdict: 'Not admitted', tone: 'rejected' },
  { tab: 'Applicant B · Mentored by Germandians', cgpa: '7.1 CGPA', backlogs: '16 backlogs', verdict: 'Admitted', tone: 'admitted' },
] as const;
