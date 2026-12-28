# Flowwren — flowwren.github.io

Independent English-language editorial site about business automation workflows and SaaS pricing.
Static HTML/CSS/JS only — no build step, no framework, no external fonts, no trackers.

## Structure

```
index.html                 Home (hero, featured guide, free tools, category filter, trust strip)
about.html                 About & methodology (E-E-A-T, AI-assistance disclosure)
disclosure.html            FTC affiliate disclosure
privacy.html               Privacy policy (no cookies / no analytics)
tools/automation-cost-calculator.html   Free interactive cost calculator (Zapier vs Make vs n8n)
tools/templates.html       Free template hub (2 n8n JSON workflows + Make onboarding checklist)
tools/email-scripts.html   Email scripts workbench (invoice reminders, onboarding emails, saved checklist)
tools/calculator.js        Calculator pricing engine (list prices verified 2026-12-27)
tools/workbench.js         Workbench: live variable substitution, 1-click copy, localStorage checklist
articles/                  5 launch guides (Article + FAQPage + BreadcrumbList JSON-LD)
styles.css                 Design system (light + dark theme, responsive)
config.js                  ★ The one file to edit: partner links + affiliate flag
site.js                    Theme toggle, mobile nav, filter, progress bar, copy buttons, config links
assets/og-default.png      1200×630 Open Graph image
assets/templates/n8n-invoice-reminders.json        n8n invoice reminder ladder (7 nodes)
assets/templates/n8n-lead-capture-to-sheets.json   n8n lead capture → Sheets / Slack / Gmail (6 nodes)
assets/templates/make-client-onboarding-checklist.md  Make.com onboarding build checklist
favicon.svg  sitemap.xml  robots.txt  feed.xml  .nojekyll
```

## Editing partner / affiliate links

All outbound "partner" links look like:

```html
<a href="https://www.make.com/en/register" data-aff="make">Visit Make.com ↗</a>
```

`site.js` rewrites their `href` from `window.FLOWWREN.partners[key]` in `config.js`.
Today every entry is `affiliate: false` and points to the vendor's official site.
When an affiliate program approves the site:

1. In `config.js`, replace `url` with your tracking link and set `affiliate: true`.
2. `site.js` then adds `rel="sponsored nofollow noopener"` and a visible **Affiliate** tag next to the link.
3. Update the "Current status of links" section in `disclosure.html` with the date.

## Adding an article

1. Copy an existing file in `articles/` as a template (keep the header/footer, change head meta, JSON-LD, body, canonical).
2. Add a card to `index.html` (`data-cat="workflows|comparisons|alternatives"`).
3. Add the URL to `sitemap.xml` and an `<item>` to `feed.xml`.
4. Re-run the QA script (`_qa/verify.py`, not uploaded) if you have it locally.

## Local preview

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit `http://localhost:8000`.

## Free tools (v2)

- `tools/automation-cost-calculator.html` — client-side pricing engine in `tools/calculator.js`. Tier tables live at the top of that file; verified 2026-12-27 (Zapier Professional, Make Free/Core, n8n Cloud Starter/Pro, Hetzner CX23 VPS). EUR→USD is an editable assumption (default 1.07).
- `tools/templates.html` — download hub for the 3 files in `assets/templates/`. The two n8n JSON files are syntax-validated and inactive by default; the Make checklist is Markdown on purpose (no fragile Blueprint JSON).
- `tools/email-scripts.html` — variable substitution, Friendly/Firm invoice ladder, 3 onboarding emails, 1-click copy, and the localStorage checklist (`flowwren-workbench-checklist`).

## Notes

- No cookies, no analytics scripts, no external requests. Theme choice (`flowwren-theme`) and the workbench checklist tick state (`flowwren-workbench-checklist`) are stored in `localStorage` only. Calculator inputs and email-script variables are never stored or sent.
- Contact is the public GitHub Issues page configured in `config.js` (`contactUrl`).
- Site copy never includes personal names, addresses, or links to unrelated properties.
