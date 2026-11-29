"use client";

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

export function FaqPage() {
  const { href, pick, t } = useSite();
  const faq = useResource("faq");

  return (
    <>
      <SectionIntro id="faq-heading" title={t("info.faq.title")} description={t("info.faq.description")} />
      <div className="shell-width iron-info-content">
        {faq.data ? (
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
        ) : <ResourceState error={faq.error} retry={faq.retry} />}
      </div>
    </>
  );
}
