import type { NextConfig } from 'next';
import { languages, pages } from './lib/navigation';

const config: NextConfig = {
  devIndicators: false,
  agentRules: false,
  async redirects() {
    return [
      { source: '/', destination: '/ar', permanent: false },
      ...['', ...languages.map(lang => `/${lang}`)].flatMap(prefix => pages.slice(1).map(section => ({
        source: `${prefix}/${section}`,
        destination: section === 'branches' || section === 'contact'
          ? `${prefix || '/ar'}?section=${section}`
          : `${prefix || '/ar'}#${section}`,
        permanent: false,
      }))),
    ];
  },
};

export default config;
