import { PAGE_REGISTRY } from './pageRegistry.ts';
import { SECTIONS } from './sections.ts';

export { SECTIONS } from './sections.ts';

export const ROUTES = Object.fromEntries(PAGE_REGISTRY.map(({ key, path }) => [key, path])) as {
  readonly [Page in (typeof PAGE_REGISTRY)[number] as Page['key']]: Page['path'];
};

export const hashLink = (id: string) => `#${id}`;

/** Profile-review links land on the introduction above the form, so the visitor sees that the review is free and when to expect a reply. */
export const NAV_CTA = { id: SECTIONS.contact, label: 'Get my profile reviewed' } as const;
/** The main profile-review button on Home, the FAQ and the tools page. */
export const PROFILE_REVIEW_CTA = 'Get my free profile review';
export const PROFILE_REVIEW_INTRO = 'Your profile review is free. Leave your WhatsApp number and our team will message you to get started. We aim to reply within 24 hours.';
export const PROFILE_REVIEW_SCOPE = 'The review looks at your academic record, APS and language evidence against programme requirements.';

/** The site's own tools (the grade check, the requirements questions) work without an account. */
export const NO_LOGIN_NEEDED = 'No login or email needed';

export const FEE_POLICY = {
  amount: '€0',
  timing: 'service fee until you’re admitted',
  qualifier: 'under the standard arrangement',
  exception: 'Any exception, including a fee before admission or for partial support, is stated in your written quote before you agree to work.',
  due: 'Under the standard arrangement, the service fee becomes due after a university admits you.',
  receiptLabel: 'Due now, as standard',
  trigger: 'As agreed in quote',
} as const;
export const FEE_PROMISE = `${FEE_POLICY.amount} ${FEE_POLICY.timing}, ${FEE_POLICY.qualifier}.`;

/** What the community figure counts: an audience. It is not students guided or applications handled. */
export const COMMUNITY = {
  size: '22,000+',
  label: 'Community audience on Instagram and WhatsApp',
  /** What the community is, without saying who is in it: the figure counts an audience, not students. */
  description: 'On Instagram and in our WhatsApp community, people ask us about studying in Germany.',
} as const;

/** How Germandians began, as the owners tell it. */
export const ORIGIN_STORY = 'Germandians began as a page where we answered questions from Indian students who wanted to study in Germany. The consultancy grew out of what they kept asking us.';

/** The unpaid guidance that came before the paid service, shown on About. */
export const TRACK_RECORD = {
  sentence: 'We guided up to 70 students over two years, unpaid, before the paid service began.',
  /** The same fact as a sticker: the figure, then what it counts. */
  figure: 'Up to 70',
  short: 'students guided, unpaid, before we charged',
} as const;

/** Who checks, approves and holds the accounts. */
export const APPLICANT_CONTROL = 'You check the facts, approve each submission and keep control of your own accounts, so the confirmations come to you.';

/**
 * Help with housing and settling in, as the owners describe the service. Official housing facts and their
 * sources stay in applicationFacts. The home housing section summarises the help in two cards and shows the
 * availability, complimentary and quote sentences under them. The journey, the FAQ, the arrival checklist,
 * the parents page, the terms and the requirements guide read these sentences rather than retyping them.
 */
export const ARRIVAL_SUPPORT = {
  availability: 'Housing depends on availability, so a room is not guaranteed.',
  settling: 'After you arrive, we take you through city registration (Anmeldung) and opening a bank account, help you find your way around and introduce you to seniors. We also guide you on finding part-time work and help you understand the rules for international students, and where to check them.',
  /** Not part of the standard service, so not on the receipt. The subject is the help, never the stay. */
  complimentary: 'Help finding a temporary stay and guidance on part-time work are complimentary.',
  quote: 'Your written quote sets out what this support covers.',
} as const;

export const CONTACT = {
  email: 'thegermandians@gmail.com',
  instagramHandle: '@germandians',
  instagramUrl: 'https://instagram.com/germandians',
  whatsappGreeting: "Hi Germandians, I'd like a profile review.",
} as const;

/**
 * Where each enquiry form sends: the web app URL of the Apps Script in that form's Google Sheet, ending
 * in /exec (README, "Google Sheets"). The visitor's browser posts to it, so it is public like the email
 * address above. Empty, or anything but a web app URL, makes that form open an email draft instead.
 */
export const ENQUIRY_ENDPOINTS = {
  /** The admissions sheet: profile reviews from Home, the grade check, requirements and the dMAT pages. */
  profileReview: 'https://script.google.com/macros/s/AKfycbx5e7L37jxYCd5znCR6H8ft1xhiN6HZTBIZYFKybYGhSwkqNEjjArYMLiU5oByt7Ze-Nw/exec',
  /** The German lessons sheet: the form on Learn German. */
  germanLessons: 'https://script.google.com/macros/s/AKfycbyJhp7qIzTzR0gJE9SNxcwBmgO3Va6KE5hmw9SE3FIhTAnJG_wgOMWzSOIy_wwE1i0v/exec',
} as const;

/**
 * German lessons, as the owners describe them: help learning German, explained in the student's native
 * language. Separate from the admissions service and its fee promise, with its own enquiry form on the
 * Learn German page. The profile-review form can only note an interest ("Teach me German") and links to
 * that form. The home intro, the page, its form and the tick box read these sentences, and each shows the
 * charge and certificate terms beside its action. The languages taught are not published until the
 * owners confirm them.
 */
export const GERMAN_LESSONS = {
  offer: 'We can help you learn German, with explanations in your native language.',
  separate: 'German lessons are separate from our admissions service.',
  languages: 'Ask us whether we can teach in your language.',
  charges: 'Additional charges may apply.',
  certificate: 'We do not provide a certificate for these lessons.',
  enquiry: {
    /** The email subject when the enquiry goes as a draft. */
    subject: 'German lessons',
  },
  /** The tick box in the profile-review form, and its link to the German lessons form. */
  interest: {
    label: 'Teach me German',
    more: 'Know more',
    moreLabel: 'Know more about German lessons (opens in a new tab)',
  },
} as const;

/**
 * The dMAT practice offer and independence note. What the dMAT is comes from `DMAT.about`.
 */
export const DMAT_PRACTICE = {
  modes: 'Practise the dMAT task types: try three questions, take a full mock or one timed section, or practise without the clock.',
  independence: 'Independent practice material from Germandians. Not affiliated with or endorsed by g.a.s.t., which runs the dMAT.',
} as const;

/**
 * Stated facts: team size and intake places.
 * Derived: students per mentor is intake places divided by team size.
 * Team size is held for that calculation only. The site publishes the cap per mentor and the intake places, not the size of the team.
 * `word` is the per-mentor figure in a sentence, not a separate fact.
 */
const TEAM_SIZE = {
  count: 6,
} as const;

export const INTAKE_SEATS = 30;

export const STUDENTS_PER_MENTOR = {
  count: INTAKE_SEATS / TEAM_SIZE.count,
  word: 'five',
} as const;

/**
 * The community beside the paid service, with the service's limits next to it. The Community page and
 * the mentoring block on the dMAT pages read these sentences. The intake's name is a site setting, which
 * this file cannot read (it also loads in plain Node), so the caller passes it to `places`.
 */
export const MENTORING = {
  community: 'The community is open conversation. Following us or asking a question does not sign you up for our mentoring.',
  mentoring: 'Mentoring is a separate, paid service. A mentor checks your programme requirements, reviews your documents and works on your SOP with you.',
  /** The facts that need no setting: how it starts, the cap per mentor, the fee promise. */
  facts: [
    'It starts with a profile review, then a written quote.',
    `Each mentor works with up to ${STUDENTS_PER_MENTOR.word} students at a time.`,
    FEE_PROMISE,
  ],
  places: (intake: string) => `${INTAKE_SEATS} places for the ${intake} intake.`,
} as const;

export const INTAKE_SEASONS = ['Summer', 'Winter'] as const;
export type IntakeSeason = (typeof INTAKE_SEASONS)[number];

export const INTAKE_STATUSES = ['Not confirmed', 'Enquiries open', 'Waitlist only', 'Enquiries closed'] as const;
export type IntakeStatus = (typeof INTAKE_STATUSES)[number];

type SectionId = (typeof SECTIONS)[keyof typeof SECTIONS];

export type NavigationDestination =
  | { kind: 'page'; page: keyof typeof ROUTES }
  | { kind: 'section'; section: SectionId }
  | { kind: 'external'; href: string; target?: '_blank'; rel?: 'noopener' }
  | { kind: 'scroll-top' };

export function destinationHref(destination: NavigationDestination): string {
  switch (destination.kind) {
    case 'page':
      return ROUTES[destination.page];
    case 'section':
      return hashLink(destination.section);
    case 'external':
      return destination.href;
    case 'scroll-top':
      return hashLink(SECTIONS.top);
  }
}

export const DESTINATIONS = {
  gradeCheck: { kind: 'page', page: 'check' },
  requirements: { kind: 'page', page: 'requirements' },
  dmat: { kind: 'page', page: 'dmat' },
  dmatPractice: { kind: 'page', page: 'dmatPractice' },
  about: { kind: 'page', page: 'about' },
  community: { kind: 'page', page: 'community' },
  learnGerman: { kind: 'page', page: 'learnGerman' },
  privacy: { kind: 'page', page: 'privacy' },
  terms: { kind: 'page', page: 'terms' },
  fees: { kind: 'section', section: SECTIONS.fees },
  journey: { kind: 'section', section: SECTIONS.journey },
  faq: { kind: 'page', page: 'faq' },
  tools: { kind: 'page', page: 'tools' },
  contact: { kind: 'section', section: SECTIONS.contact },
  profileReview: { kind: 'section', section: NAV_CTA.id },
  instagram: { kind: 'external', href: CONTACT.instagramUrl, target: '_blank' as const, rel: 'noopener' as const },
  email: { kind: 'external', href: `mailto:${CONTACT.email}`, target: undefined, rel: undefined },
  backToTop: { kind: 'scroll-top' },
  budget: { kind: 'page', page: 'budget' },
  sopPlanner: { kind: 'page', page: 'sopPlanner' },
  germanWords: { kind: 'page', page: 'germanWords' },
  applicationPlan: { kind: 'page', page: 'applicationPlan' },
  creditMatch: { kind: 'page', page: 'creditMatch' },
  arrival: { kind: 'page', page: 'arrival' },
  parents: { kind: 'page', page: 'parents' },
  choosingHelp: { kind: 'page', page: 'choosingHelp' },
} as const satisfies Record<string, NavigationDestination>;

/** A destination with the words that link to it. The header, the phone menu and the footer share these. */
export type NavigationLink = { destination: NavigationDestination; label: string };

/** Related links behind one disclosure button in the header, and under one label in the phone menu. */
export type NavigationGroup = { kind: 'group'; id: string; label: string; links: readonly NavigationLink[] };

export const PAGE_LINKS = {
  gradeCheck: { destination: DESTINATIONS.gradeCheck, label: 'Grade check' },
  requirements: { destination: DESTINATIONS.requirements, label: 'Requirements' },
  dmat: { destination: DESTINATIONS.dmat, label: 'dMAT guide' },
  dmatPractice: { destination: DESTINATIONS.dmatPractice, label: 'dMAT practice' },
  about: { destination: DESTINATIONS.about, label: 'About us' },
  community: { destination: DESTINATIONS.community, label: 'Community' },
  learnGerman: { destination: DESTINATIONS.learnGerman, label: 'Learn German' },
  privacy: { destination: DESTINATIONS.privacy, label: 'Privacy' },
  terms: { destination: DESTINATIONS.terms, label: 'Terms' },
  budget: { destination: DESTINATIONS.budget, label: 'Budget planner' },
  sopPlanner: { destination: DESTINATIONS.sopPlanner, label: 'SOP planner' },
  germanWords: { destination: DESTINATIONS.germanWords, label: 'German words' },
  applicationPlan: { destination: DESTINATIONS.applicationPlan, label: 'Application plan' },
  creditMatch: { destination: DESTINATIONS.creditMatch, label: 'Credit matching' },
  arrival: { destination: DESTINATIONS.arrival, label: 'Arrival checklist' },
  parents: { destination: DESTINATIONS.parents, label: 'For parents' },
  choosingHelp: { destination: DESTINATIONS.choosingHelp, label: 'Before you pay anyone' },
  tools: { destination: DESTINATIONS.tools, label: 'Free tools' },
  faq: { destination: DESTINATIONS.faq, label: 'FAQ' },
} as const satisfies Record<string, NavigationLink>;

/** Ordered once for the directory and both navigation layouts. */
export const TOOL_GROUPS = [
  {
    id: 'before', label: 'Before you apply', tools: [
      { label: 'Requirements checklist', href: `${ROUTES.requirements}#questions`, description: 'Answer six questions to find the next steps that apply to you.', startHere: true },
      { label: 'Grade check', href: ROUTES.check, description: 'Convert your marks to the German grading scale.' },
      { label: 'Credit matching', href: ROUTES.creditMatch, description: 'Compare the courses on your transcript with a programme’s subject requirements.' },
      { label: 'dMAT practice', href: ROUTES.dmatPractice, description: 'Try three untimed questions, practise a section or take a full mock.' },
    ],
  },
  {
    id: 'while', label: 'While you apply', tools: [
      { label: 'Application plan', href: ROUTES.applicationPlan, description: 'Keep your programmes, deadlines and document checklists in one place.' },
      { label: 'SOP planner', href: ROUTES.sopPlanner, description: 'Outline your Statement of Purpose in your own words.' },
      { label: 'Budget planner', href: ROUTES.budget, description: 'Plan one-off and monthly costs in euros and rupees.' },
    ],
  },
  {
    id: 'after', label: 'After admission', tools: [
      { label: 'Arrival checklist', href: ROUTES.arrival, description: 'Work through the practical steps for settling in Germany.' },
      { label: 'German words', href: ROUTES.germanWords, description: 'Look up everyday German words for university and life in Germany.' },
    ],
  },
] as const;

/**
 * Header order. The inline row starts at 1220px (`$bp-nav`), the narrowest width at which these entries
 * fit on one line with a group open; below it the menu button takes over. The row has no spare room for
 * another top-level link at 1220px, so related pages share a group: the requirements guide and the two
 * dMAT pages under Admissions, the people and the community under About. Measured on 3 December 2026
 * at 1219, 1220 and 1221px with each group open: one line, nothing clipped, 41px between the brand and
 * the row at 1220px with a mouse and 21px on a touch screen, where the Free tools toggle is 44px wide.
 * Re-measure at those widths before adding an entry.
 */
const NAV_ENTRIES: readonly (NavigationLink | NavigationGroup)[] = [
  PAGE_LINKS.tools,
  {
    kind: 'group',
    id: 'nav-admissions',
    label: 'Admissions',
    // Beside "dMAT guide" the requirements page is named as a guide too.
    links: [{ destination: DESTINATIONS.requirements, label: 'Requirements guide' }, PAGE_LINKS.dmat, PAGE_LINKS.dmatPractice],
  },
  { kind: 'group', id: 'nav-about', label: 'About', links: [PAGE_LINKS.about, PAGE_LINKS.community] },
  PAGE_LINKS.learnGerman,
  { destination: DESTINATIONS.fees, label: 'Fees' },
  { destination: DESTINATIONS.journey, label: 'Journey' },
  PAGE_LINKS.faq,
  { destination: DESTINATIONS.contact, label: 'Contact' },
];

type NavMenuLink = { kind: 'link'; href: string; label: string };
export type NavMenuEntry = NavMenuLink | { kind: 'group'; id: string; label: string; links: NavMenuLink[] };

const toMenuLink = (link: NavigationLink): NavMenuLink => ({ kind: 'link', href: destinationHref(link.destination), label: link.label });

export const NAV_MENU: readonly NavMenuEntry[] = NAV_ENTRIES.map((entry) =>
  'kind' in entry ? { kind: 'group', id: entry.id, label: entry.label, links: entry.links.map(toMenuLink) } : toMenuLink(entry),
);

export const QUOTE_TOPIC = {
  partial: 'what partial support includes',
  cancellation: 'cancellation and deferral',
  setbacks: 'an unsuccessful intake, a visa refusal or a funding failure',
} as const;

export const QUOTE_TOPICS = {
  lead: 'Before work starts, your written quote states:',
  items: [
    'what changes the price',
    'what counts as admission, including conditional, private and backup offers, and whether only your approved shortlist counts',
    'whether there is one fee or a fee per admission',
    'how many applications are covered',
    QUOTE_TOPIC.partial,
    QUOTE_TOPIC.cancellation,
    QUOTE_TOPIC.setbacks,
    'the payment currency and taxes',
  ],
} as const;

export const feeQuoteText = (fee: string) =>
  `${fee ? `Our service fee is ${fee}. ` : 'The fee depends on your profile and the universities you apply to. '}After your profile review, you receive the amount, scope and terms in writing. Work starts only after you agree.`;

export const ADMISSION_DECISION = 'Universities make every admission decision themselves.';
export const SETBACKS_POLICY = `Your written quote states what happens after ${QUOTE_TOPIC.setbacks}, and its terms for ${QUOTE_TOPIC.cancellation}. You receive it before any work starts.`;
export const EXTERNAL_COSTS_GUIDE_LEAD = 'The costs you pay to other organisations are listed, with their official sources, under';
export const EXTERNAL_COSTS_SEPARATE = 'These costs are separate from the Germandians service fee. They are planning figures, not a quote. Check the current charge and refund terms with each provider.';
export const MENTOR_BACKGROUND = 'Our mentors are Indian students at German universities who went through this process themselves.';
export const MENTOR_INTRO = `${MENTOR_BACKGROUND} Each works with up to ${STUDENTS_PER_MENTOR.word} students at a time, so there is time to check your programme requirements, review your documents and work on your SOP with you.`;
export const SOP_INTRO = [
  'Your Statement of Purpose is the one place in the application where you explain your record in your own words, including the semesters that went badly.',
  'It stays your statement. Your mentor helps you draft and revise it over several weeks. Nothing is submitted until you’ve approved the final version.',
] as const;
export const FUNDING_VISA_HELP = 'Help with your loan, blocked account and visa.';
export const UNIVERSITY_INDEPENDENCE = "We study at German universities, but we don't represent any of them and none of them pay us.";
/** The housing offer in its parts. The parents page reads them all; the home housing section shows `costs` in its "Before you fly" card. */
export const HOUSING_SUPPORT = {
  explore: 'We help you explore your options, from student residences to private rooms.',
  apply: 'We help you prepare, send and follow up your applications.',
  temporary: 'If no longer-term place is confirmed before you travel, we help you find a temporary stay.',
  costs: 'Rent and deposits go to your landlord or residence, separately from our service fee.',
} as const;
