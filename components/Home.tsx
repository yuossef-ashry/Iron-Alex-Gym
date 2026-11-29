'use client';

import Image from 'next/image';
import { ArrowRight, CalendarDays, ChevronRight, Clock3, MapPin, Star, Tag } from 'lucide-react';
import { days, type Day, type Lang, type ScheduleSlot, type Testimonial } from '@/lib/model';
import { useResource, useSite } from './site-context';
import { ResourceState } from './ui';

function nextSessions(schedule: ScheduleSlot[]) {
  const dateParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Cairo', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts();
  const part = (type: Intl.DateTimeFormatPartTypes) => dateParts.find(value => value.type === type)?.value ?? '';
  const today = days.indexOf(part('weekday').toLowerCase() as Day);
  const now = Number(part('hour')) * 60 + Number(part('minute'));

  return schedule.map(slot => {
    const [hours, minutes] = slot.start.split(':').map(Number);
    const gap = ((days.indexOf(slot.day) - today + 7) % 7) * 1440 + hours * 60 + minutes - now;
    return { slot, minutesUntil: gap < 0 ? gap + 10080 : gap };
  }).sort((first, second) => first.minutesUntil - second.minutesUntil).slice(0, 3).map(entry => entry.slot);
}

function clock(value: string, lang: Lang) {
  const [hour, minute] = value.split(':').map(Number);
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC',
  }).format(new Date(Date.UTC(2025, 0, 1, hour, minute)));
}

function NextClasses() {
  const { href, lang, t, pick } = useSite();
  const schedule = useResource('schedule');
  const classes = useResource('classes');
  const branches = useResource('branches');
  const slots = schedule.data && classes.data && branches.data ? nextSessions(schedule.data) : undefined;

  return (
    <section className="panel home-timetable">
      <div className="home-card-title">
        <span className="feature-icon"><CalendarDays size={21} aria-hidden /></span>
        <div><h2>{t('nextClasses')}</h2><p>{t('nextLead')}</p></div>
      </div>
      {!slots ? (
        <ResourceState error={schedule.error || classes.error || branches.error} retry={() => {
          schedule.retry(); classes.retry(); branches.retry();
        }} />
      ) : slots.length ? (
        <ul className="upcoming-list">
          {slots.map(slot => {
            const gymClass = classes.data?.find(entry => entry.id === slot.classId);
            const branch = branches.data?.find(entry => entry.id === slot.branchId);
            if (!gymClass || !branch) return null;
            return (
              <li key={slot.id}>
                <div className="upcoming-time"><Clock3 size={15} aria-hidden /><bdi>{clock(slot.start, lang)}</bdi></div>
                <div className="upcoming-name">
                  <strong>{pick(gymClass.name)}</strong>
                  <span>{t(`day.${slot.day}`)} · {pick(branch.name)}</span>
                </div>
              </li>
            );
          })}
        </ul>
      ) : <p className="help-copy">{t('noClasses')}</p>}
      <a className="text-arrow" href={href('classes')}>{t('allClasses')}<ChevronRight className="mirror" size={18} aria-hidden /></a>
    </section>
  );
}

function Offers() {
  const { lang, t, pick } = useSite();
  const { data, error, retry } = useResource('offers');
  const visible = data?.filter(offer => offer.active);
  return (
    <section className="panel home-offers">
      <div className="home-card-title"><span className="feature-icon"><Tag size={21} aria-hidden /></span><h2>{t('offersTitle')}</h2></div>
      {!visible ? <ResourceState error={error} retry={retry} /> : visible.length ? (
        <ul className="offer-list">
          {visible.map(offer => (
            <li key={offer.id}>
              <h3>{pick(offer.title)}</h3><p>{pick(offer.description)}</p>
              {offer.expiresOn && <span>{t('offerEnds')} {new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
                day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo',
              }).format(new Date(`${offer.expiresOn}T12:00:00Z`))}</span>}
            </li>
          ))}
        </ul>
      ) : <p className="help-copy">{t('offersEmpty')}</p>}
    </section>
  );
}

function LocationCards() {
  const { href, t, pick } = useSite();
  const { data, error, retry } = useResource('branches');
  return (
    <section className="home-locations">
      <h2>{t('branches')}</h2><p className="help-copy">{t('branchLead')}</p>
      {data ? (
        <div className="location-list">
          {data.map(branch => (
            <a href={href(branch.id)} className="location-link" key={branch.id}>
              <MapPin size={20} className="location-icon" aria-hidden /><div><strong>{pick(branch.name)}</strong><span>{pick(branch.address)}</span></div>
              <ChevronRight className="mirror" size={19} aria-hidden />
            </a>
          ))}
        </div>
      ) : <ResourceState error={error} retry={retry} />}
    </section>
  );
}

export function HomeReviews() {
  const { lang, t, pick } = useSite();
  const { data, error, retry } = useResource('testimonials');
  const { data: branches } = useResource('branches');
  const { data: plans } = useResource('plans');
  const monthYear = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const card = (review: Testimonial, hidden: boolean) => {
    const branch = branches?.find(item => item.id === review.branchId);
    const plan = plans?.items.find(item => item.id === review.planId);
    const name = pick(review.name);
    return (
      <figure className="panel review-card" key={`${review.id}-${hidden}`} aria-hidden={hidden || undefined}>
        <span className="rating" aria-label={`${review.rating} ${t('starsOutOf')}`} role="img">
          {Array.from({ length: 5 }, (_, index) => <Star key={index} size={16} fill={index < review.rating ? 'currentColor' : 'none'} aria-hidden />)}
        </span>
        <blockquote>{pick(review.quote)}</blockquote>
        <figcaption>
          <span className="review-avatar" aria-hidden>{Array.from(name)[0]}</span>
          <span className="review-meta">
            <strong>{name}</strong>
            <span>{[plan && pick(plan.name), branch && pick(branch.name)].filter(Boolean).join(' · ')}</span>
            <time dateTime={review.date}>{monthYear.format(new Date(`${review.date}T00:00:00Z`))}</time>
          </span>
        </figcaption>
      </figure>
    );
  };
  return (
    <div className="home-reviews shell-width">
      <h2 id="testimonials-heading">{t('reviewsTitle')}</h2>
      {data ? (
        <div className="reviews-marquee" dir={lang === 'ar' ? 'rtl' : 'ltr'} role="group" aria-labelledby="testimonials-heading" tabIndex={0}>
          <div className="reviews-track">
            {data.map(review => card(review, false))}
            {data.map(review => card(review, true))}
          </div>
        </div>
      ) : <ResourceState error={error} retry={retry} />}
    </div>
  );
}

export function HomePage() {
  const { gym, href, t, pick } = useSite();

  return (
    <>
      <section className="home-hero shell-width">
        <div className="hero-copy flex flex-col items-start">
          <p className="eyebrow hero-location"><MapPin size={18} aria-hidden />{t('city')}</p>
          <h1 id="home-heading">{t('heroTitle')} <span>{t('heroTitleEnd')}</span></h1>
          <p className="hero-description">{pick(gym.tagline)}</p>
          <div className="hero-actions flex flex-wrap gap-3">
            <a href={href('trial')} className="button button--primary">{t('trialCta')}<ArrowRight className="mirror" size={19} aria-hidden /></a>
            <a href={href('plans')} className="button">{t('plansCta')}</a>
          </div>
          <p className="hero-founded">{t('since')} <bdi>{gym.founded}</bdi></p>
        </div>
        <figure className="hero-photo">
          <Image src="/iron-gym-floor.webp" alt={t('heroImageAlt')} fill sizes="(min-width: 1024px) 52vw, 96vw" preload unoptimized />
        </figure>
      </section>

      <div className="home-now shell-width">
        <NextClasses /><Offers />
      </div>

      <div className="home-about shell-width">
        <section className="about-copy"><h2>{t('aboutTitle')}</h2><p>{pick(gym.about)}</p></section>
        <LocationCards />
      </div>
    </>
  );
}
