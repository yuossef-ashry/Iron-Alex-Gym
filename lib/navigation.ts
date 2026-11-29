import type { Lang } from './model';

export const pages = ['home', 'plans', 'classes', 'trainers', 'branches', 'faq', 'contact'] as const;
export type PageName = (typeof pages)[number];
export const languages = ['ar', 'en'] as const;

export function pagePath(lang: Lang, page?: string) {
  return !page || page === 'home' ? `/${lang}` : `/${lang}#${page}`;
}

export function isLanguage(value: string): value is Lang {
  return value === 'ar' || value === 'en';
}

export function resolveLegacySection(href: string): URL | undefined {
  const url = new URL(href);
  const section = url.searchParams.get('section');
  if (section !== 'contact' && section !== 'branches') return;
  url.searchParams.delete('section');
  if (!url.hash) url.hash = section;
  return url;
}

export const localOrigin = process.env.IRON_ALEX_URL || 'http://127.0.0.1:3100';
