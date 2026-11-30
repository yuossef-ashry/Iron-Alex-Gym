# DESIGN.md - Iron Alex Gym

Plain-text design rules for this site. Read before changing any UI. Demo project: phone numbers and prices are fake demo data.

## Feel
Dark, strong, warm. Gym floor at night with one orange accent. Confident, not noisy. Arabic first (RTL), English second. Every screen must work in both directions.

## Tokens (app/globals.css)
- Background #181818, surface #1f1f1f, raised #272727, border #3b3938
- Text #f7f2ed, muted #c0b9b4
- Accent orange #ff9a61, text on accent #211710 (dark ink only, never white on orange)
- Radius 16px cards, 20-22px hero and big panels, 999px for pills and tags
- Fonts: Cairo Variable for Arabic, Inter Variable for English
- Easing: cubic-bezier(.22, 1, .36, 1) for entrances, a spring curve (.34, 1.56, .64, 1) for badges and selected cards

## Layout
- Content width min(100% - 32px, 1280px). One idea per section, one clear action.
- Use logical properties (margin-inline, inset-inline-start) so RTL flips for free. Icons that point (arrows) use the .mirror class.
- Test at 1280x600 as well as 1280x720: many laptops have short windows. Lists inside pinned sections must shrink, never overflow.

## Motion
- Entrances 500-900ms, ease-out. Counters count up once. Selected states use a small spring.
- Only transform and opacity. No heavy libraries. Respect prefers-reduced-motion: every animation has a still version.
- Nothing may hide content: if animation fails, text is still visible.

## Content rules
- Short Egyptian Arabic, plain English. Questions are about the gym only: trial, plans, freeze, branch, ladies hours, coaches, health, what to bring, booking, nutrition, payment.
- Do not invent policies. Where the owner has not decided (refunds, lockers), say "ask reception".
- Keep contact details fake (555 numbers, ironalex-demo.com) until the owner gives real ones.

## Accessibility and speed
- Contrast: body text on surface 4.5:1 or better; accent text only on dark surfaces.
- Visible focus ring (2px accent). Buttons at least 44px tall.
- Data is seeded server-side so no loading screens. Keep hero image small.

## Sources used
awesome-design-md (DESIGN.md format), frontend-design and Vercel Web Interface Guidelines (anti-generic look, forms, motion), RTL and accessibility checklists from the owner's reference list of Nov 29.
