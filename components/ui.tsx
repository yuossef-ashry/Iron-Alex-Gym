'use client';

import { CircleAlert, LoaderCircle } from 'lucide-react';
import { useSite } from './site-context';

export function SectionIntro({ id, eyebrow, title, description }: { id?: string; eyebrow?: string; title: string; description?: string }) {
  return (
    <div className="section-intro">
      <div className="shell-width section-intro-inner">
        {eyebrow && <p className="eyebrow section-intro-eyebrow">{eyebrow}</p>}
        <h2 className="section-intro-title" id={id}>{title}</h2>
        {description && <p className="section-intro-description">{description}</p>}
      </div>
    </div>
  );
}

export function StatusBox({ error, message, retryLabel, retry }: { error: boolean; message: string; retryLabel: string; retry: () => void }) {
  return (
    <div className="status-box" role={error ? 'alert' : 'status'}>
      {error ? <CircleAlert size={22} aria-hidden /> : <LoaderCircle size={22} className="status-spinner" aria-hidden />}
      <p>{message}</p>
      {error && <button type="button" className="button" onClick={retry}>{retryLabel}</button>}
    </div>
  );
}

export function ResourceState({ error, retry }: { error: boolean; retry: () => void }) {
  const { t } = useSite();
  return <StatusBox error={error} message={t(error ? 'loadError' : 'loading')} retryLabel={t('retry')} retry={retry} />;
}
