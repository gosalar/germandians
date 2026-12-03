import {
  ADMISSION_DECISION,
  CONTACT,
  DMAT_PRACTICE,
  FEE_PROMISE,
  GERMAN_LESSONS,
  ORIGIN_STORY,
} from '../src/utils/constants.ts';
import type { PageKey } from '../src/utils/pageRegistry.ts';
import { PUBLIC_PAGES } from '../src/utils/publicPages.ts';

const SECTIONS: readonly { title: string; keys: readonly PageKey[] }[] = [
  {
    title: 'Guides and admissions',
    keys: ['home', 'requirements', 'dmat', 'parents', 'choosingHelp', 'faq'],
  },
  {
    title: 'Student planning tools',
    keys: ['tools', 'check', 'dmatPractice', 'applicationPlan', 'creditMatch', 'budget', 'sopPlanner', 'arrival', 'germanWords'],
  },
  {
    title: 'About, community and German lessons',
    keys: ['about', 'community', 'learnGerman'],
  },
  {
    title: 'Optional',
    keys: ['privacy', 'terms'],
  },
];

export function buildLlmsTxt(absolute: (suffix: string) => string): string {
  const sitemapPages = PUBLIC_PAGES.filter((page) => page.sitemap);
  const byKey = new Map(sitemapPages.map((page) => [page.key, page]));
  const mappedKeys = new Set(SECTIONS.flatMap((section) => section.keys));

  const missing = sitemapPages.filter((page) => !mappedKeys.has(page.key)).map((page) => page.key);
  if (missing.length > 0) {
    throw new Error(`Unmapped sitemap page(s) in llms.txt: ${missing.join(', ')}`);
  }

  const lines: string[] = [
    '# Germandians',
    '',
    '> Student-led guidance and planning tools for Indian students applying to master’s programmes at German universities.',
    '',
    `${ORIGIN_STORY} ${ADMISSION_DECISION} ${FEE_PROMISE} ${DMAT_PRACTICE.independence} ${GERMAN_LESSONS.separate} Contact: ${CONTACT.email}.`,
  ];

  for (const section of SECTIONS) {
    lines.push('', `## ${section.title}`, '');
    for (const key of section.keys) {
      const page = byKey.get(key);
      if (!page) continue;
      const label = page.key === 'home' ? 'Home' : page.title.replace(/\s*\|\s*Germandians$/, '');
      const url = absolute(page.key === 'home' ? '' : `${page.path}/`);
      lines.push(`- [${label}](${url}): ${page.description}`);
    }
  }

  lines.push('');
  return lines.join('\n');
}
