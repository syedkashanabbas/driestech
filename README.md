# DriesTech website

Bold editorial redesign. Vite + GSAP (ScrollTrigger) + Lenis smooth scroll, plain HTML/CSS/JS, multi-page and SEO-ready.

## Brand theme
| Role | Colour | Used for |
|---|---|---|
| 1. Forest green | `#0e4b35` · brand `#1c7150` · deep `#062a1d` | page backgrounds, sidebar, footer (logo green) |
| 2. Paper / sage | `#f5f3ec` · `#dcebd3` | text on green, light sections, Pitch-us band |
| 3. Volt lime | `#c9f45b` | the interactive accent: hovers, arrows, buttons, reveal panel, Join-us band |

Fonts (Google Fonts): **Bricolage Grotesque** (condensed 800 for headings), **Instrument Serif** (accents), **Host Grotesk** (body).
Logo files are in `public/brand/` (made from the original logo by `scripts/make-logos.ps1`). All colours are CSS variables at the top of `src/style.css`.

## Run
    npm install
    npm run dev        # http://localhost:5173
    npm run build      # output in dist/

## Deploy to Netlify
Run `npm run build` and drag the `dist/` folder onto app.netlify.com/drop (or use the Netlify CLI). The contact form uses Netlify Forms (shows up in Netlify > Forms).

## Edit content
- Home, Services, Work, About, Contact, 404: edit `scripts/build-pages.py`, then run `python scripts/build-pages.py`
- Team page: edit `team.html` directly
- Shared sidebar / menu / CTA / footer / SEO head: `partials/*.html`
- Styles: `src/style.css` - Animations: `src/main.js`

## Replace the placeholder (fake) assets
All images in `public/images/` are generated placeholders (`npm run assets` regenerates them).
Put real photos in with the same file names (or change the `src`), e.g. `team-01.svg` -> `team-01.jpg`.
Team names other than Syed Kashan Abbas Naqvi, the case studies marked "placeholder", the stats and the
extra client names in the home marquee are placeholders too. Replace them before going live.

## SEO included
Unique title/description/canonical per page, Open Graph + Twitter cards (`public/og-image.png`),
JSON-LD (Organization/ProfessionalService, WebSite, BreadcrumbList, Service list, FAQPage),
`sitemap.xml`, `robots.txt`, web manifest, semantic headings, alt text, crawlable HTML (no JS needed for content),
reduced-motion support. If you move to a custom domain, replace `driestech.netlify.app` in
`partials/head.html`, `scripts/build-pages.py`, `team.html`, `public/sitemap.xml`, `public/robots.txt`.
