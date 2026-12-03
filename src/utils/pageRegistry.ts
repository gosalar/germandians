import { SECTIONS } from './sections.ts';
import { FAQ_SECTIONS } from './faqSections.ts';

/** Public-page identity, also loaded directly by Node. */

export const SHELL_FILES = {
  site: 'routes/site-layout.tsx',
} as const;

export const PAGE_REGISTRY = [
  {
    key: 'home',
    path: '/',
    file: 'routes/home.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top, SECTIONS.fees, SECTIONS.journey, SECTIONS.housing, SECTIONS.community, SECTIONS.learnGerman, SECTIONS.mentors, SECTIONS.sop, SECTIONS.faq, SECTIONS.contact, SECTIONS.contactForm],
  },
  {
    key: 'tools',
    path: '/tools',
    file: 'routes/tools.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top, 'before', 'while', 'after', 'guides'],
  },
  {
    key: 'faq',
    path: '/faq',
    file: 'routes/faq.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top, ...Object.values(FAQ_SECTIONS)],
  },
  {
    key: 'check',
    path: '/check',
    file: 'routes/check.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top, SECTIONS.contact, SECTIONS.contactForm],
  },
  {
    key: 'requirements',
    path: '/requirements',
    file: 'routes/requirements.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top, SECTIONS.contact, SECTIONS.contactForm],
  },
  {
    key: 'dmat',
    path: '/dmat',
    file: 'routes/dmat.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top, SECTIONS.contact, SECTIONS.contactForm],
  },
  {
    key: 'dmatPractice',
    path: '/dmat/practice',
    file: 'routes/dmat-practice.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top, SECTIONS.contact, SECTIONS.contactForm],
  },
  {
    key: 'about',
    path: '/about',
    file: 'routes/about.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    // The team section renders while `TEAM` in src/pages/About/data.ts has entries; drop it here if that list empties.
    sections: [SECTIONS.top, SECTIONS.aboutTeam],
  },
  {
    key: 'community',
    path: '/community',
    file: 'routes/community.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top],
  },
  {
    key: 'learnGerman',
    path: '/learn-german',
    file: 'routes/learn-german.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top, SECTIONS.germanLessonsForm],
  },
  {
    key: 'privacy',
    path: '/privacy',
    file: 'routes/privacy.tsx',
    shell: 'minimal',
    prerender: true,
    sitemap: true,
    sections: [],
  },
  {
    key: 'terms',
    path: '/terms',
    file: 'routes/terms.tsx',
    shell: 'minimal',
    prerender: true,
    sitemap: true,
    sections: [],
  },
  {
    key: 'budget',
    path: '/budget',
    file: 'routes/budget.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top],
  },
  {
    key: 'sopPlanner',
    path: '/sop-planner',
    file: 'routes/sop-planner.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top],
  },
  {
    key: 'germanWords',
    path: '/german-words',
    file: 'routes/german-words.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top],
  },
  {
    key: 'applicationPlan',
    path: '/application-plan',
    file: 'routes/application-plan.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top],
  },
  {
    key: 'creditMatch',
    path: '/credit-match',
    file: 'routes/credit-match.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top],
  },
  {
    key: 'arrival',
    path: '/arrival',
    file: 'routes/arrival.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top],
  },
  {
    key: 'parents',
    path: '/parents',
    file: 'routes/parents.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top],
  },
  {
    key: 'choosingHelp',
    path: '/choosing-help',
    file: 'routes/choosing-help.tsx',
    shell: 'site',
    prerender: true,
    sitemap: true,
    sections: [SECTIONS.top],
  },
] as const;

type RegistryPage = (typeof PAGE_REGISTRY)[number];
export type PageKey = RegistryPage['key'];

export function pathFor<Key extends PageKey>(key: Key) {
  const found = PAGE_REGISTRY.find((entry) => entry.key === key);
  if (!found) throw new Error(`Unknown page: ${key}`);
  return found.path as Extract<RegistryPage, { key: Key }>['path'];
}
