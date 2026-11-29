"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowUpRight, Check, Clock3, MapPin, MessageCircle, Phone, Plus } from "lucide-react";
import { useResource, useSite } from "@/components/site-context";
import { ResourceState, SectionIntro } from "@/components/ui";

export function TrainersPage() {
  const { lang, pick, t } = useSite();
  const trainers = useResource("trainers");
  const branches = useResource("branches");
  const list = new Intl.ListFormat(lang === "ar" ? "ar-EG" : "en-EG", { style: "short", type: "conjunction" });
  const numbers = new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-EG");
  const branchNames = new Map(branches.data?.map((branch) => [branch.id, pick(branch.name)]));

  return (
    <>
      <SectionIntro id="trainers-heading" title={t("info.trainers.title")} description={t("info.trainers.description")} />
      <div className="shell-width iron-info-content">
        {trainers.data && branches.data ? (
          <div className="iron-info-grid iron-trainer-grid">
            {trainers.data.map((coach) => (
              <article className="iron-trainer-card" key={coach.id}>
                <header className="iron-trainer-heading">
                  <span className="iron-trainer-avatar" aria-hidden="true">{pick(coach.initials)}</span>
                  <div>
                    <h3>{pick(coach.name)}</h3>
                    <p>{pick(coach.specialty)}</p>
                  </div>
                </header>
                <div className="iron-trainer-body">
                  <p className="iron-trainer-bio">{pick(coach.bio)}</p>
                  <dl className="iron-trainer-facts">
                    <div>
                      <dt>{t("info.trainers.experience")}</dt>
                      <dd>{numbers.format(coach.years)}</dd>
                    </div>
                    <div>
                      <dt>{t("info.trainers.branch")}</dt>
                      <dd>{list.format(coach.branchIds.flatMap((id) => branchNames.get(id) ?? []))}</dd>
                    </div>
                    <div className="iron-trainer-certifications">
                      <dt>{t("info.trainers.certifications")}</dt>
                      <dd>{list.format(coach.certifications.map(pick))}</dd>
                    </div>
                  </dl>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <ResourceState error={trainers.error || branches.error} retry={() => {
            if (trainers.error) trainers.retry();
            if (branches.error) branches.retry();
          }} />
        )}
      </div>
    </>
  );
}

export function BranchesPage() {
  const { pick, t, setBranch, href } = useSite();
  const branches = useResource("branches");

  return (
    <>
      <SectionIntro id="branches-heading" eyebrow={t("info.branches.region")} title={t("info.branches.title")} description={t("info.branches.description")} />
      <div className="shell-width iron-info-content">
        {branches.data ? (
          <div className="iron-info-grid iron-branch-grid">
            {branches.data.map((branch) => (
              <article className="iron-branch-card" id={branch.id} key={branch.id}>
                <header className="iron-branch-heading">
                  <span className="iron-info-icon"><MapPin size={24} aria-hidden="true" /></span>
                  <div>
                    <h3>{pick(branch.name)}</h3>
                    <address>{pick(branch.address)}</address>
                  </div>
                </header>
                <dl className="iron-branch-facts">
                  <div>
                    <dt><Clock3 size={16} aria-hidden="true" /> {t("info.branches.hours")}</dt>
                    <dd>{pick(branch.hours)}</dd>
                  </div>
                  <div>
                    <dt><Phone size={16} aria-hidden="true" /> {t("info.branches.phone")}</dt>
                    <dd>
                      <a href={`tel:${branch.phone.replace(/[^+\d]/g, "")}`}>
                        <bdi dir="ltr">{branch.phone}</bdi>
                      </a>
                    </dd>
                  </div>
                </dl>
                <div className="iron-branch-details">
                  <div>
                    <h4>{t("info.branches.features")}</h4>
                    <ul className="iron-branch-features">
                      {branch.features.map((feature) => (
                        <li key={feature.en}><Check size={16} aria-hidden="true" /> <span>{pick(feature)}</span></li>
                      ))}
                    </ul>
                  </div>
                  {branch.notes.length > 0 && (
                    <div>
                      <h4>{t("info.branches.notes")}</h4>
                      <ul className="iron-branch-notes">
                        {branch.notes.map((note) => <li key={note.en}>{pick(note)}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
                <div className="iron-branch-actions">
                  <a className="button button--primary" href={branch.mapsUrl} target="_blank" rel="noreferrer">
                    {t("info.branches.map")} <ArrowUpRight className="iron-info-direction" size={18} aria-hidden="true" />
                  </a>
                  <a className="button" href={href("plans")} onClick={() => setBranch(branch.id)}>
                    {t("info.branches.plans")}
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : <ResourceState error={branches.error} retry={branches.retry} />}
      </div>
    </>
  );
}

type FaqItem = { id: string; question: { ar: string; en: string }; answer: { ar: string; en: string } };

function FaqPinned({ items }: { items: FaqItem[] }) {
  const { href, lang, pick, t } = useSite();
  const wrap = useRef<HTMLDivElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const count = items.length;
  const number = new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-EG");

  useEffect(() => {
    const query = window.matchMedia("(min-width: 960px) and (prefers-reduced-motion: no-preference)");
    const sync = () => setPinned(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const progress = useCallback(() => {
    const wrapper = wrap.current;
    const sticky = stick.current;
    if (!wrapper || !sticky) return null;
    const outer = wrapper.getBoundingClientRect();
    const inner = sticky.getBoundingClientRect();
    const range = outer.height - inner.height;
    if (range <= 0) return null;
    return { scrolled: Math.min(Math.max(inner.top - outer.top, 0), range), range };
  }, []);

  useEffect(() => {
    if (!pinned) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const state = progress();
      if (!state) return;
      setActive(Math.min(count - 1, Math.floor((state.scrolled / state.range) * count)));
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    const container = wrap.current?.closest(".site-viewport");
    container?.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      window.cancelAnimationFrame(frame);
      container?.removeEventListener("scroll", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pinned, count, progress]);

  const choose = (index: number, focus = false) => {
    if (focus) tabs.current[index]?.focus();
    if (!pinned) { setActive(index); return; }
    const state = progress();
    if (!state) { setActive(index); return; }
    const delta = ((index + 0.5) / count) * state.range - state.scrolled;
    const container = wrap.current?.closest<HTMLElement>(".site-viewport");
    const target = container && getComputedStyle(container).overflowY !== "visible" ? container : window;
    target.scrollBy({ top: delta, behavior: "smooth" });
    setActive(index);
  };

  const onKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const forward = event.key === "ArrowDown";
    const backward = event.key === "ArrowUp";
    if (event.key === "Home") { event.preventDefault(); choose(0, true); }
    else if (event.key === "End") { event.preventDefault(); choose(count - 1, true); }
    else if (forward || backward) { event.preventDefault(); choose((index + (forward ? 1 : -1) + count) % count, true); }
  };

  const item = items[active];
  return (
    <div ref={wrap} className="faq-pin" data-pinned={pinned || undefined} style={{ "--faq-steps": count } as CSSProperties}>
      <div ref={stick} className="faq-pin-stage">
        <SectionIntro id="faq-heading" title={t("info.faq.title")} description={t("info.faq.description")} />
        <div className="shell-width faq-pin-body">
          <div className="faq-topics" role="tablist" aria-orientation="vertical" aria-label={t("info.faq.title")} style={{ "--i": active } as CSSProperties}>
            <span className="faq-pill" aria-hidden="true" />
            {items.map((entry, index) => (
              <button
                key={entry.id} ref={node => { tabs.current[index] = node; }} type="button" role="tab" id={`faq-tab-${entry.id}`}
                aria-selected={index === active} aria-controls="faq-panel" tabIndex={index === active ? 0 : -1}
                className="faq-topic" onClick={() => choose(index)} onKeyDown={event => onKey(event, index)}
              >
                <b>{number.format(index + 1)}</b><span>{pick(entry.question)}</span>
              </button>
            ))}
          </div>
          <div className="faq-panel" id="faq-panel" role="tabpanel" aria-labelledby={`faq-tab-${item.id}`} tabIndex={0}>
            <span className="faq-bar" aria-hidden="true" style={{ "--p": (active + 1) / count } as CSSProperties}><i /></span>
            <span className="faq-step" aria-hidden="true"><em key={active}>{number.format(active + 1)}</em> / {number.format(count)}</span>
            <h3 key={item.id}>{pick(item.question)}</h3>
            <p key={`${item.id}-a`}>{pick(item.answer)}</p>
            <div className="faq-panel-more">
              <MessageCircle size={20} aria-hidden="true" />
              <span>{t("info.faq.more")}</span>
              <a href={href("contact")} className="button button--primary">{t("info.faq.contact")}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  const { href, pick, t } = useSite();
  const faq = useResource("faq");

  if (!faq.data) {
    return (
      <>
        <SectionIntro id="faq-heading" title={t("info.faq.title")} description={t("info.faq.description")} />
        <div className="shell-width iron-info-content"><ResourceState error={faq.error} retry={faq.retry} /></div>
      </>
    );
  }
  return (
    <>
      <div className="faq-desktop"><FaqPinned items={faq.data} /></div>
      <div className="faq-mobile">
        <SectionIntro id="faq-heading-mobile" title={t("info.faq.title")} description={t("info.faq.description")} />
        <div className="shell-width iron-info-content">
          <div className="iron-faq-layout">
            <div className="iron-faq-list">
              {faq.data.map((item, index) => (
                <details key={item.id} open={index === 0} name="gym-faq">
                  <summary>{pick(item.question)} <Plus size={20} aria-hidden="true" /></summary>
                  <p>{pick(item.answer)}</p>
                </details>
              ))}
            </div>
            <aside className="iron-faq-contact">
              <span className="iron-info-icon"><MessageCircle size={24} aria-hidden="true" /></span>
              <h3>{t("info.faq.more")}</h3>
              <p>{t("info.faq.moreDescription")}</p>
              <a href={href("contact")} className="button button--primary">{t("info.faq.contact")}</a>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
