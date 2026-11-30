'use client';

import { useSite } from './site-context';

const text = {
  ar: {
    kicker: 'جوه النادي',
    title: 'لمحة من المساحة والأجهزة',
    desc: 'صالة أوزان، منطقة بوكسينج، كارديو، وستوديو للحصص الجماعية.',
    items: [
      { src: '/photos/gym-01.webp', label: 'الأوزان الحرة' },
      { src: '/photos/gym-02.webp', label: 'البوكسينج' },
      { src: '/photos/gym-03.webp', label: 'الكارديو' },
      { src: '/photos/gym-04.webp', label: 'التدريب الوظيفي' },
      { src: '/photos/gym-05.webp', label: 'ستوديو الحصص' },
      { src: '/photos/gym-06.webp', label: 'الاستقبال' },
    ],
  },
  en: {
    kicker: 'Inside the club',
    title: 'A look at the space and the equipment',
    desc: 'Free weights, a boxing area, cardio machines, and a studio for group classes.',
    items: [
      { src: '/photos/gym-01.webp', label: 'Free weights' },
      { src: '/photos/gym-02.webp', label: 'Boxing' },
      { src: '/photos/gym-03.webp', label: 'Cardio' },
      { src: '/photos/gym-04.webp', label: 'Functional training' },
      { src: '/photos/gym-05.webp', label: 'Class studio' },
      { src: '/photos/gym-06.webp', label: 'Reception' },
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
