import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Site } from '@/components/Site';
import { isLanguage, localOrigin, pagePath } from '@/lib/navigation';
import gymData from '@/data/gym.json';
import { readResource } from '@/lib/store';

export const revalidate = 3600;

type RouteProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) return {};
  const { name, about } = gymData.gym;
  const title = name[lang];
  const description = about[lang];

  return {
    metadataBase: new URL(localOrigin),
    title,
    description,
    alternates: {
      canonical: pagePath(lang),
      languages: { ar: pagePath('ar'), en: pagePath('en'), 'x-default': pagePath('ar') },
    },
    openGraph: { title, description, locale: lang === 'ar' ? 'ar_EG' : 'en_GB', type: 'website' },
    icons: { icon: '/iron-alex.svg' },
  };
}

export default async function GymPage({ params }: RouteProps) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const [gym, branches, plans, classes, schedule, trainers, offers, testimonials, faq] = await Promise.all([
    readResource('gym'), readResource('branches'), readResource('plans'), readResource('classes'), readResource('schedule'),
    readResource('trainers'), readResource('offers'), readResource('testimonials'), readResource('faq'),
  ]);
  return <Site lang={lang} initial={{ gym, branches, plans, classes, schedule, trainers, offers, testimonials, faq }} />;
}
