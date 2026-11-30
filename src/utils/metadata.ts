import type { MetaDescriptor } from 'react-router';
import { PUBLIC_PAGES } from './publicPages';
import { CONTACT, ROUTES } from './constants';
import { publicUrl } from './publicSite';
import { privacyConfig, siteConfig } from './siteConfig';

export function pageMetadata(path: (typeof PUBLIC_PAGES)[number]['path']): MetaDescriptor[] {
  const page = PUBLIC_PAGES.find(page => page.path === path)!;
  const absolute = (path: string) => publicUrl(siteConfig.publicOrigin, import.meta.env.BASE_URL, path);
  const url = absolute(path === ROUTES.home ? '' : `${path}/`);
  const image = absolute(page.image);
  const siteUrl = absolute('');
  const organizationId = `${siteUrl}#organization`;
  const websiteId = `${siteUrl}#website`;
  const webpageId = `${url}#webpage`;
  const pageType = page.key === 'about' ? 'AboutPage' : 'WebPage';

  const webPage = {
    '@type': pageType,
    '@id': webpageId,
    url,
    name: page.title,
    description: page.description,
    inLanguage: 'en-GB',
    isPartOf: { '@id': websiteId },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: image,
      width: 1200,
      height: 630,
    },
    ...(path === ROUTES.home ? { about: { '@id': organizationId } } : { publisher: { '@id': organizationId } }),
  };

  const organization = {
    '@type': 'Organization',
    '@id': organizationId,
    name: 'Germandians',
    ...(privacyConfig.names ? { legalName: privacyConfig.names } : {}),
    url: siteUrl,
    logo: {
      '@type': 'ImageObject',
      url: absolute('icon-512.png'),
      width: 512,
      height: 512,
    },
    description: page.description,
    email: `mailto:${CONTACT.email}`,
    sameAs: [CONTACT.instagramUrl],
  };

  const webSite = {
    '@type': 'WebSite',
    '@id': websiteId,
    name: 'Germandians',
    url: siteUrl,
    inLanguage: 'en-GB',
    description: page.description,
    publisher: { '@id': organizationId },
  };

  return [
    { title: page.title },
    { name: 'description', content: page.description },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Germandians' },
    { property: 'og:locale', content: 'en_GB' },
    { property: 'og:title', content: page.title },
    { property: 'og:description', content: page.description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: image },
    { property: 'og:image:secure_url', content: image },
    { property: 'og:image:type', content: 'image/png' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: page.imageAlt },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: page.title },
    { name: 'twitter:description', content: page.description },
    { name: 'twitter:image', content: image },
    { name: 'twitter:image:alt', content: page.imageAlt },
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@graph': path === ROUTES.home ? [organization, webSite, webPage] : [webPage],
      },
    },
  ];
}
