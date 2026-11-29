import type { MetadataRoute } from 'next';
import { languages, localOrigin, pagePath } from '@/lib/navigation';

export default function sitemap(): MetadataRoute.Sitemap {
  const alternates = Object.fromEntries(languages.map(locale => [locale, new URL(pagePath(locale), localOrigin).href]));
  return languages.map(lang => ({
    url: alternates[lang],
    alternates: { languages: alternates },
  }));
}
