'use client';

import { useEffect, useRef, useState } from 'react';
import { Globe2, Menu, MessageCircle, X } from 'lucide-react';
import type { Branch, BranchId, Lang, ResourceMap } from '@/lib/model';
import { pagePath, pages, resolveLegacySection, type PageName } from '@/lib/navigation';
import bootstrap from '@/data/ui.json';
import { SeedContext, SiteContext, useResource, useSite } from './site-context';
import { StatusBox } from './ui';
import { HomePage, HomeReviews } from './Home';
import { ClassesPage, ContactPage } from './Operations';
import { BranchesPage, FaqPage, FirstVisitPage, TrainersPage } from './Information';
import { CalculatorPage, JoinPage } from './Growth';

const content = [
  ['plans', JoinPage], ['classes', ClassesPage], ['trainers', TrainersPage], ['calculator', CalculatorPage],
  ['branches', BranchesPage], ['first-visit', FirstVisitPage], ['testimonials', HomeReviews], ['faq', FaqPage], ['contact', ContactPage],
] as const;

function Brand() {
  const { gym, href, pick } = useSite();
  return (
    <a className="brand" href={href('home')}>
      <img src="/iron-alex.svg" alt="" width="40" height="40" />
      <span>{pick(gym.name)}</span>
    </a>
  );
}

function Header({ section }: { section: PageName }) {
  const { lang, href, t } = useSite();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const nextLanguage = lang === 'ar' ? 'en' : 'ar';

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  function links() {
    return pages.map(dest => (
      <a key={dest} href={href(dest)} aria-current={dest === section ? 'location' : undefined} onClick={() => setOpen(false)}>
        {t(dest)}
      </a>
    ));
  }

  return (
    <header className="site-header">
      <div className="shell-width header-row">
        <Brand />
        <nav className="desktop-nav" aria-label={t('navigation')}>{links()}</nav>
        <div className="header-actions">
          <a
            className="language-switch" href={pagePath(nextLanguage, section)} hrefLang={nextLanguage} lang={nextLanguage}
            onClick={event => {
              const id = window.location.hash.slice(1);
              if (document.getElementById(id)?.closest('.site-section')) {
                event.currentTarget.href = `${pagePath(nextLanguage)}#${id}`;
              }
            }}
          >
            <Globe2 size={17} aria-hidden />
            <span>{t('languageSwitch')}</span>
          </a>
          <button
            type="button" className="menu-button" ref={menuButton}
            aria-label={t(open ? 'closeMenu' : 'openMenu')} aria-expanded={open} aria-controls="mobile-navigation"
            onClick={() => setOpen(current => !current)}
          >
            {open ? <X size={23} aria-hidden /> : <Menu size={23} aria-hidden />}
          </button>
        </div>
      </div>
      <nav id="mobile-navigation" className="mobile-nav" aria-label={t('navigation')} hidden={!open}>
        <div className="shell-width mobile-nav-links">{links()}</div>
      </nav>
    </header>
  );
}

function Footer() {
  const { gym, href, t, pick } = useSite();
  return (
    <footer className="site-footer">
      <div className="shell-width footer-grid">
        <div><Brand /><p>{t('city')}</p></div>
        <nav aria-label={t('navigation')} className="footer-links">
          {pages.slice(1).map(section => <a key={section} href={href(section)}>{t(section)}</a>)}
        </nav>
        <div className="footer-contact">
          <a href={`mailto:${gym.email}`}><bdi>{gym.email}</bdi></a>
          {gym.phones.map(phone => <a key={phone} href={`tel:${phone.replace(/[^+\d]/g, '')}`}><bdi dir="ltr">{phone}</bdi></a>)}
          {gym.socialLinks.length > 0 && (
            <div className="footer-social" aria-label={t('social')}>
              {gym.socialLinks.map(link => <a href={link.url} key={link.url}>{pick(link.label)}</a>)}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}

function WhatsApp({ selected }: { selected?: Branch }) {
  const { gym, t, pick } = useSite();
  const label = selected ? `${t('whatsappBranch')} · ${pick(selected.name)}` : t('whatsapp');
  return (
    <div className="whatsapp-dock">
      <a
        className="whatsapp-action" aria-label={label} title={label}
        href={`https://wa.me/${(selected?.whatsapp || gym.whatsapp).replace(/\D/g, '')}`} target="_blank" rel="noreferrer"
      >
        <MessageCircle size={21} strokeWidth={2.4} aria-hidden />
        <span>{t('whatsapp')}{selected && <><span aria-hidden> · </span>{pick(selected.name)}</>}</span>
      </a>
    </div>
  );
}

export function Site({ lang, initial }: { lang: Lang; initial?: Partial<ResourceMap> }) {
  return <SeedContext.Provider value={initial ?? null}><SiteInner lang={lang} /></SeedContext.Provider>;
}

function SiteInner({ lang }: { lang: Lang }) {
  const { data: gym, error, retry } = useResource('gym');
  const { data: branches } = useResource('branches');
  const [branch, updateBranch] = useState<BranchId>('smouha');
  const [section, setSection] = useState<PageName>('home');
  const viewport = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('iron-alex.branch');
      if (saved === 'smouha' || saved === 'mandara') updateBranch(saved);
    } catch { /* Storage can be disabled in private browsing. */ }
  }, []);

  useEffect(() => {
    if (!gym) return;
    const container = viewport.current;
    const main = container?.querySelector('main');
    if (!container || !main) return;

    const legacy = resolveLegacySection(window.location.href);
    if (legacy) window.history.replaceState(window.history.state, '', legacy.href);
    const id = window.location.hash.slice(1);
    if (!id) return;
    const jump = () => document.getElementById(id)?.scrollIntoView({ block: 'start' });
    const observer = new MutationObserver(() => {
      if (main.querySelector('.status-box[role="status"]')) return;
      observer.disconnect();
      clearTimeout(timeout);
      if (window.location.hash === `#${id}`) jump();
    });
    const timeout = window.setTimeout(() => {
      observer.disconnect();
      if (window.location.hash === `#${id}`) jump();
    }, 2500);
    if (main.querySelector('.status-box[role="status"]')) {
      observer.observe(main, { subtree: true, childList: true, attributes: true, attributeFilter: ['role'] });
    } else {
      clearTimeout(timeout);
      jump();
    }
    return () => {
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, [lang, gym]);

  useEffect(() => {
    const container = viewport.current;
    const main = container?.querySelector('main');
    const header = container?.querySelector('.site-header');
    if (!gym || !container || !main || !header) return;
    const targets = pages.map(id => ({ id, target: document.getElementById(id) }));
    let frame = 0;
    const update = () => {
      frame = 0;
      const edge = header.getBoundingClientRect().bottom + 22;
      let current: PageName = 'home';
      for (const { id, target } of targets) {
        if (target && target.getBoundingClientRect().top <= edge) current = id;
      }
      setSection(current);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    const resize = new ResizeObserver(schedule);
    resize.observe(main);
    container.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      resize.disconnect();
      window.cancelAnimationFrame(frame);
      container.removeEventListener('scroll', schedule);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [gym]);

  if (!gym) {
    return (
      <main className="shell-width boot-state">
        <StatusBox error={error} message={bootstrap[error ? 'loadError' : 'loading'][lang]} retryLabel={bootstrap.retry[lang]} retry={retry} />
      </main>
    );
  }

  return (
    <SiteContext.Provider value={{
      lang, gym, branch,
      setBranch: id => {
        updateBranch(id);
        try { localStorage.setItem('iron-alex.branch', id); } catch { /* Keep the choice for this tab. */ }
      },
      href: dest => `#${dest}`,
      pick: value => value[lang],
      t: key => gym.ui[key]?.[lang] ?? '',
    }}>
      <div className="site-frame">
        <div ref={viewport} className="site-viewport">
          <a href="#main-content" className="skip-link">{gym.ui.skip[lang]}</a>
          <Header key={lang} section={section} />
          <main id="main-content" className="site-main" tabIndex={-1}>
            <section id="home" aria-labelledby="home-heading" className="site-section site-section--home" tabIndex={-1}><HomePage /></section>
            {content.map(([id, Section]) => (
              <section key={id} id={id} aria-labelledby={`${id}-heading`} className="site-section" tabIndex={-1}><Section /></section>
            ))}
          </main>
          <Footer />
        </div>
        <WhatsApp selected={branches?.find(item => item.id === branch)} />
      </div>
    </SiteContext.Provider>
  );
}
