'use client';

import { useSite } from './site-context';

const text = {
  ar: {
    kicker: 'جوه النادي',
    title: 'لمحة من المساحة والأجهزة',
    desc: 'صالة أوزان، منطقة بوكسينج، كارديو، وستوديو للحصص الجماعية.',
    items: [
      { src: '/photos/gym-01.svg', label: 'الأوزان الحرة' },
      { src: '/photos/gym-02.svg', label: 'البوكسينج' },
      { src: '/photos/gym-03.svg', label: 'الكارديو' },
      { src: '/photos/gym-04.svg', label: 'التدريب الوظيفي' },
      { src: '/photos/gym-05.svg', label: 'ستوديو الحصص' },
      { src: '/photos/gym-06.svg', label: 'الاستقبال' },
    ],
  },
  en: {
    kicker: 'Inside the club',
    title: 'A look at the space and the equipment',
    desc: 'Free weights, a boxing area, cardio machines, and a studio for group classes.',
    items: [
      { src: '/photos/gym-01.svg', label: 'Free weights' },
      { src: '/photos/gym-02.svg', label: 'Boxing' },
      { src: '/photos/gym-03.svg', label: 'Cardio' },
      { src: '/photos/gym-04.svg', label: 'Functional training' },
      { src: '/photos/gym-05.svg', label: 'Class studio' },
      { src: '/photos/gym-06.svg', label: 'Reception' },
    ],
  },
} as const;

export function Gallery() {
  const { lang } = useSite();
  const c = text[lang];

  return (
    <section className="home-gallery shell-width" aria-labelledby="gallery-heading">
      <div className="gallery-head">
        <p className="eyebrow">{c.kicker}</p>
        <h2 id="gallery-heading">{c.title}</h2>
        <p className="gallery-desc">{c.desc}</p>
      </div>
      <div className="gallery-grid">
        {c.items.map(item => (
          <figure className="gallery-item" key={item.src}>
            <img src={item.src} alt={item.label} loading="lazy" decoding="async" width={1200} height={800} />
            <figcaption>{item.label}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
