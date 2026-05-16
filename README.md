# G&H WaterCure — production site

Static one-page marketing site for G&H WaterCure (Niraj Gurung, Leeds).
No build step. Deploy the contents of this folder to any static host.

## Files

```
site/
├── index.html       — single page, all sections
├── styles.css       — all styles + responsive breakpoints
├── main.js          — mobile nav + quote-form handler
├── privacy.html     — privacy notice (linked from form)
├── robots.txt
├── sitemap.xml
└── README.md
```

## Local preview

```bash
cd site
python3 -m http.server 8000
# open http://localhost:8000
```

(Any static server works — `npx serve`, `php -S`, etc.)

## Wiring the quote form

The form posts JSON. By default it points at a Formspree placeholder and the JS detects this and simulates success so you can demo the UX.

**To go live with Formspree (5-minute setup):**

1. Create a free Formspree account at <https://formspree.io>.
2. Make a new form, copy your endpoint URL (looks like `https://formspree.io/f/abcdEFGH`).
3. In `index.html`, replace this line:
   ```html
   action="https://formspree.io/f/REPLACE_WITH_YOUR_FORM_ID"
   ```
   with your real endpoint URL.

**To use a different backend (Resend, custom Next.js route, n8n, etc.):**

Just point `action="..."` at any URL that accepts a JSON POST. The body shape is:

```json
{
  "name": "...",
  "postcode": "LS1 4AB",
  "email": "...",
  "phone": "...",
  "services": ["legionella", "epc"]
}
```

Your endpoint should return `2xx` on success and any non-`2xx` for failure — `main.js` does the rest.

## Anti-spam

A `website` honeypot field is included. The form silently shows the "sent" state if a bot fills it, but no request is sent. For higher-traffic deployments add Cloudflare Turnstile or Formspree's built-in reCAPTCHA.

## Things to fill in before launch

- [ ] Phone number — search & replace `+447000000000` and `07 000 000 000` across `index.html`, `privacy.html`
- [ ] Email — replace `hello@ghwatercure.co.uk` if different
- [ ] WhatsApp number — replace `wa.me/447000000000`
- [ ] Real portrait of Niraj — replace the `.portrait-slot` div in `index.html` with an `<img>` (drop file into this folder, e.g. `niraj.jpg`)
- [ ] Open-Graph share image — render a 1200×630 PNG at `og-image.png`
- [ ] Canonical domain — update `<link rel="canonical">`, JSON-LD URLs, sitemap and robots if not `ghwatercure.co.uk`
- [ ] Wire form action to real endpoint (see above)
- [ ] Add analytics tag (Plausible / Fathom recommended) before `</head>`

## Accessibility notes

- All form inputs have visually-hidden labels (`.sr-only`)
- `prefers-reduced-motion` pauses marquee + pulse animations
- `:focus-visible` shows a 2px lime outline
- Form errors are announced via the `aria-live="polite"` status region
- Skip-to-content link at the top of `<body>`

## Tech choices

- No framework, no build step — three files, ~50 KB on the wire.
- Google Fonts served via the public CDN. For best Lighthouse scores, self-host them: download the woff2 files, drop them in `fonts/`, swap the `<link>` for `@font-face` rules.
- The hero card, marquee strip, map pins and credential marks are all pure CSS — no images required.
