"use client";

import { useEffect } from "react";

/* Scroll motion: every block fades and lifts in as it enters the screen, and
   leaves the opposite way, so it replays on the way back up. No libraries. */
const BLOCKS = "h2, h2 + p, .section-intro > p, .panel, article, figure, form, details, .gx-plan, .location-link, .review-card, .about-copy, .iron-faq-contact";
const LEAVES = ".gx-plan, article, .location-link, .review-card, details";

export default function ScrollMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) el.dataset.rx = "in";
        else el.dataset.rx = entry.boundingClientRect.top > window.innerHeight / 2 ? "below" : "above";
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    const scan = () => {
      const main = document.querySelector("main");
      if (!main) return;
      main.querySelectorAll(".site-section").forEach(section => {
        if (section.classList.contains("site-section--home")) return;
        const found = Array.from(section.querySelectorAll<HTMLElement>(BLOCKS)).filter(el => {
          if (seen.has(el)) return false;
          if (el.closest(".faq-desktop, .reviews-marquee, .hero-stats, .home-hero")) return false;
          const parentBlock = el.parentElement?.closest(BLOCKS);
          return !parentBlock || el.matches(LEAVES);
        });
        found.forEach(el => {
          seen.add(el);
          const siblings = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
          el.style.setProperty("--rx-d", `${Math.min(siblings, 5) * 90}ms`);
          const top = el.getBoundingClientRect().top;
          el.dataset.rx = top < window.innerHeight ? "in" : "below";
          io.observe(el);
        });
      });
    };
    scan();
    const t1 = window.setTimeout(scan, 400);
    let timer = 0;
    const mo = new MutationObserver(() => { window.clearTimeout(timer); timer = window.setTimeout(scan, 200); });
    const root = document.querySelector("main");
    if (root) mo.observe(root, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); window.clearTimeout(t1); window.clearTimeout(timer); };
  }, []);
  return null;
}
