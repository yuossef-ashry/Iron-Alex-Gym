'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { CalendarDays, ChevronRight, Clock3, MapPin, Star, Tag } from 'lucide-react';
import { days, type Day, type Lang, type ScheduleSlot, type Testimonial } from '@/lib/model';
import { useResource, useSite } from './site-context';
import { ResourceState } from './ui';
import { Gallery } from './Gallery';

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

function Count({ to }: { to: number }) {
  const { lang } = useSite();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setValue(to); return; }
    let frame = 0; const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1400);
      setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <bdi>{new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-EG').format(value)}</bdi>;
}

function DotGrid() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; const host = cv?.closest('.home-hero') as HTMLElement | null; const box = cv?.parentElement;
    if (!cv || !host || !box) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gap = 26; const reach = 130; let w = 0; let h = 0; let dpr = 1; let raf = 0;
    const p = { x: -9999, y: -9999, t: 0 };
    const draw = () => {
      raf = 0; ctx.clearRect(0, 0, w, h);
      let busy = false;
      p.t += (p.x > -999 ? 0.18 : -0.12);
      p.t = Math.max(0, Math.min(1, p.t));
      for (let y = gap / 2; y < h; y += gap) for (let x = gap / 2; x < w; x += gap) {
        const d = Math.hypot(x - p.x, y - p.y);
        const k = Math.max(0, 1 - d / reach) * (p.x > -999 ? 1 : p.t);
        if (k > 0) {
          ctx.fillStyle = `rgba(255,154,97,${0.35 + 0.65 * k})`;
          ctx.beginPath(); ctx.arc(x, y, 1.6 + 2.2 * k, 0, 6.2832); ctx.fill(); busy = true;
        } else {
          ctx.fillStyle = 'rgba(255,238,214,.2)';
          ctx.beginPath(); ctx.arc(x, y, 1.4, 0, 6.2832); ctx.fill();
        }
      }
      if (busy || p.t > 0) raf = requestAnimationFrame(draw);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const size = () => {
      const r = box.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
    };
    const move = (e: PointerEvent) => { const r = box.getBoundingClientRect(); p.x = e.clientX - r.left; p.y = e.clientY - r.top; if (!still) kick(); };
    const leave = () => { p.x = -9999; p.y = -9999; if (!still) kick(); };
    size();
    const ro = new ResizeObserver(size); ro.observe(box);
    host.addEventListener('pointermove', move); host.addEventListener('pointerdown', move);
    host.addEventListener('pointerleave', leave); host.addEventListener('pointerup', leave); host.addEventListener('pointercancel', leave);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); host.removeEventListener('pointermove', move); host.removeEventListener('pointerdown', move); host.removeEventListener('pointerleave', leave); host.removeEventListener('pointerup', leave); host.removeEventListener('pointercancel', leave); };
  }, []);
  return <canvas ref={ref} className="hero-dots" aria-hidden />;
}

function HeroStats() {
  const { gym, lang } = useSite();
  const branches = useResource('branches');
  const trainers = useResource('trainers');
  const classes = useResource('classes');
  const years = Math.max(1, new Date().getFullYear() - Number(gym.founded));
  const items = [
    { n: years, ar: 'سنة خبرة', en: 'years open' },
    { n: branches.data?.length ?? 2, ar: 'فرعين', en: 'branches' },
    { n: trainers.data?.length ?? 0, ar: 'مدرب', en: 'coaches' },
    { n: classes.data?.length ?? 0, ar: 'نوع حصص', en: 'class types' },
  ].filter(item => item.n > 0);
  return (
    <ul className="hero-stats" aria-label={lang === 'ar' ? 'أرقامنا' : 'Our numbers'}>
      {items.map((item, index) => (
        <li key={item.en} style={{ animationDelay: `${700 + index * 120}ms` }}><strong><Count to={item.n} /></strong><span>{lang === 'ar' ? item.ar : item.en}</span></li>
      ))}
    </ul>
  );
}

function useHeroParallax(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const scroller = (document.querySelector('.site-viewport') as HTMLElement | null) ?? window;
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = scroller instanceof Window ? window.scrollY : scroller.scrollTop;
      ref.current?.style.setProperty('--py', `${Math.min(top, 600) * 0.08}px`);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => { scroller.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [ref]);
}

function HeroNext() {
  const { href, lang, t, pick } = useSite();
  const schedule = useResource('schedule');
  const classes = useResource('classes');
  const branches = useResource('branches');
  if (!schedule.data || !classes.data || !branches.data) return null;
  const slot = nextSessions(schedule.data)[0];
  const gymClass = slot && classes.data.find(entry => entry.id === slot.classId);
  const branch = slot && branches.data.find(entry => entry.id === slot.branchId);
  if (!slot || !gymClass || !branch) return null;
  return (
    <a className="hero-next" href={href('classes')}>
      <Clock3 size={26} aria-hidden />
      <span><strong>{t('nextClasses')}: {pick(gymClass.name)}</strong><small>{t(`day.${slot.day}`)} · <bdi>{clock(slot.start, lang)}</bdi> · {pick(branch.name)}</small></span>
    </a>
  );
}

export function HomePage() {
  const { gym, href, t, pick } = useSite();
  const photo = useRef<HTMLElement>(null);
  useHeroParallax(photo);

  return (
    <>
      <section className="home-hero shell-width">
        <figure className="hero-photo" ref={photo}>
          <Image src="/iron-gym-floor.webp" alt={t('heroImageAlt')} fill sizes="100vw" preload unoptimized />
          <span className="hero-glow" aria-hidden />
          <DotGrid />
        </figure>
        <div className="hero-copy flex flex-col items-start">
          <p className="eyebrow hero-location"><MapPin size={18} aria-hidden />{t('city')}</p>
          <h1 id="home-heading" className="hero-reveal">{`${t('heroTitle')} `.split(' ').filter(Boolean).map((word, index) => <i key={index} style={{ animationDelay: `${120 + index * 90}ms` }}>{word}&nbsp;</i>)}<span>{t('heroTitleEnd')}</span></h1>
          <p className="hero-description">{pick(gym.tagline)}</p>
          <div className="hero-actions flex flex-wrap gap-3">
            <a href={href('trial')} className="button button--primary"><CalendarDays size={19} aria-hidden />{t('trialCta')}</a>
            <a href={href('plans')} className="button">{t('plansCta')}</a>
          </div>
          <p className="hero-founded">{t('since')} <bdi>{gym.founded}</bdi></p>
        </div>
        <HeroNext />
        <a className="hero-cue" href={href('plans')} aria-label={t('plansCta')}><span /></a>
      </section>
      <div className="hero-stats-wrap shell-width"><HeroStats /></div>

      <div className="home-now shell-width">
        <NextClasses /><Offers />
      </div>

      <div className="home-about shell-width">
        <section className="about-copy"><h2>{t('aboutTitle')}</h2><p>{pick(gym.about)}</p></section>
        <LocationCards />
      </div>

      <Gallery />
    </>
  );
}
