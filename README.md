# Iron Alex Gym

A local Next.js demo for a neighborhood gym in Alexandria, Egypt. React, TypeScript and Tailwind power the site. Next.js route handlers serve the REST API from the same process.

## Run locally

Install Node.js 20.9 or newer. From this folder, run the one-time dependency installation with Internet access.

```sh
npm install
```

Start the site and API together with one command.

```sh
npm run dev
```

Open [the local demo](http://127.0.0.1:3100). The server binds to this machine’s loopback address. The site, API, image and fonts work offline once the dependencies are installed.

For a local production build, stop the development server and run these commands from the same folder.

```sh
npm run build
npm run start
```

## One page and two languages

The root redirects to Arabic at `/ar`. English is available at `/en`. Each language shows the whole site as one scrolling page. Menu links jump to the corresponding sections. The language switch follows the selected section link, or the visible section when there is no fragment. Previous separate-page links redirect to the same content on the home page.

The home page includes the gym overview, next classes, offers, memberships, the weekly timetable, trainers, branches, testimonials, FAQ, contact, and free trial. The section links use `#home`, `#plans`, `#classes`, `#trainers`, `#branches`, `#testimonials`, `#faq`, and `#contact`. The free trial form can be opened directly at `#trial`. The branch preference is saved in the browser and determines pricing, the timetable branch, and the floating WhatsApp link.

Class times use `Africa/Cairo`. Upcoming classes are chosen against the current Cairo time. Offers with an end date remain active through that Cairo calendar date if their seed entry is active.

The localized page metadata uses the same seed as the API. [The local sitemap](http://127.0.0.1:3100/sitemap.xml) lists the two language URLs.

## REST API

GET returns the resource directly as JSON. Localized text uses `{ "ar": "...", "en": "..." }`. IDs, prices and schedule times are shared between languages.

| Method | Endpoint | Result |
| --- | --- | --- |
| GET | `/api/gym` | Gym details, contact numbers, social links and bilingual interface copy |
| GET | `/api/branches` | Branch IDs, addresses, hours, notes, facilities, phones and map search URLs |
| GET | `/api/plans` | Currency, prices by branch, add-ons and payment terms |
| GET | `/api/classes` | Class details and weekly sessions, with branch and trainer IDs |
| GET | `/api/schedule` | Weekly slots derived from class sessions, with start and end times in `HH:mm` |
| GET | `/api/trainers` | Names, specialties, experience, branches, certifications, bios and avatar initials |
| GET | `/api/offers` | Offer titles, descriptions, active status and any end dates |
| GET | `/api/testimonials` | Member names, reviews and ratings |
| GET | `/api/faq` | Questions and answers |
| POST | `/api/contact` | Delivers a contact message (see below) |
| POST | `/api/trial` | Delivers a trial request (see below) |

Send POST bodies as `application/json`. Contact accepts `name`, `email`, `message` and an optional `phone`. A trial request requires `name`, `phone`, `branch` and `preferredClass`. The branch must exist, and the class must run at that branch. Phone validation accepts Arabic and Western digits. A successful write returns HTTP `201` and `{"ok":true}`. Invalid fields return HTTP `422` with a `fields` object keyed by field name.

Each submission returns HTTP `201` once it is validated and delivered. Delivery works in three steps:

1. **Lead webhook.** If the `LEADS_WEBHOOK_URL` environment variable is set, the submission is forwarded there as JSON (`form` is `contact` or `trial`). Point it at a Google Apps Script, Make, Zapier or Formspree endpoint to land leads in a sheet or inbox. Set it in the Vercel project settings under Environment Variables for the deployed site, or in a local `.env` file.
2. **Local file.** Without a webhook, submissions append to `data/messages.json` and `data/trials.json` on local disk. Each file is created on the first successful submission, and Git ignores both files. Writes are serialized and replaced atomically.
3. **Function log.** On hosts with a read-only filesystem (Vercel and similar), the local write is skipped and the validated lead is logged as a JSON line marked `demo_lead`, visible in the host's function logs, so the form still succeeds for visitors.

GET routes expose only catalog data.

## Edit the demo

- `data/gym.json` is the seed for the gym, classes, prices and related resources.
- `data/ui.json`, `data/operations-ui.json` and `data/info-ui.json` hold interface copy. The site fetches its displayed content from the API. The loading, error and retry labels are bundled as a fallback for the initial API request.
- `lib/store.ts` reads the JSON and saves submissions. It is the boundary to replace when connecting a database.
- `public/iron-gym-floor.webp` is an illustrative hero image generated with the built-in image generation tool. The prompt called for an editorial charcoal-and-amber photo of an independent Alexandria neighborhood gym with black training racks and no visible logo. The Cairo and Inter fonts are bundled via Fontsource.
- The phone numbers, addresses and branch details are demo fixtures. The map and social links open external searches when selected.

### Hero image prompt

> Use case: photorealistic-natural. Generate one wide 3:2 realistic editorial architecture photograph for the hero of a local independent gym demo in Alexandria, Egypt. An authentic working neighborhood weight room, viewed from the front left aisle at human height, with orderly black steel power racks, squat stations, stacked dark weight plates and a rubber gym floor. One distant adult lifter who is barely discernible is optional. Strong diagonal perspective into the center right, deep charcoal details, practical warm amber overhead lighting with a few subtle orange light accents. Exposure bright enough to clearly recognize equipment, refined high contrast and genuine used textures. Composition edge to edge, subject fills frame, suitable for a crop to nearly square. No text, no logos, no graphics or watermarks.

## Responsive review

The responsive review covered both languages, including full-page captures at 390 × 844, 820 × 1180 and 1440 × 960.


