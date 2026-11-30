import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import '@fontsource-variable/inter';
import '@fontsource-variable/cairo';
import '../globals.css';
import '../operations.css';
import '../information.css';
import '../growth.css';
import '../gallery.css';
import '../first-visit.css';
import ScrollMotion from '../../components/ScrollMotion';
import { isLanguage, languages } from '@/lib/navigation';

export function generateStaticParams() {
  return languages.map(lang => ({ lang }));
}

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}><body>{children}<ScrollMotion /></body></html>;
}
