# juanjosegomez.com

Source repository for [juanjosegomez.com](https://juanjosegomez.com) — static technical portfolio and infrastructure research index of **Juan José Gómez** (DAM student at UNIR, based in Aachen, North Rhine-Westphalia, Germany).

Deployed continuously via **Cloudflare Pages** from the `main` branch.

## Engineering Goals & Constraints

- **Zero runtime dependencies:** Built with semantic HTML5, native CSS Grid/Flexbox, and minimal Vanilla JavaScript (no CSS/JS frameworks, no external CDNs, no build step).
- **German & EU privacy compliance (DSGVO / TDDDG):** All web fonts (`Inter`, `JetBrains Mono`, `Newsreader`) are self-hosted as variable `.woff2` subsets (`latin` + `latin-ext`), icons are inline SVGs, and zero third-party tracking or analytics scripts are loaded.
- **Strict HTTP security headers:** Configured via Cloudflare Pages `_headers` with a strict `Content-Security-Policy` (`script-src 'self'`, no `'unsafe-inline'`), HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- **Accessibility (WCAG 2.1 AA-oriented):** Audited light/dark contrast ratios, keyboard navigation with `:focus-visible`, skip link, semantic landmarks, ARIA states, and `prefers-reduced-motion` support.
- **Honest scope & bilingual entry:** Spanish primary portal (`/`) paired with an English technical summary (`/en/`) oriented toward engineering teams and recruiters in Germany and Europe.

## Architecture Decisions

1. **No CSS/JS framework:** Replacing Bootstrap 5 (~300+ KB across CSS, icon fonts, and unused JS) with a single shared stylesheet (`assets/css/styles.css`) eliminates external IP transfers, removes unused code, and guarantees visual parity across all pages.
2. **External synchronous theme initializer:** `assets/js/theme-init.js` runs synchronously in `<head>` with guarded `localStorage` access (`try/catch`) to prevent flash of unstyled theme (FOUC) while keeping `Content-Security-Policy: script-src 'self'` strict without `'unsafe-inline'`.
3. **Pure static contact model:** Uses direct `mailto:` plus a clipboard utility instead of an unbacked form, avoiding unnecessary PII storage and GDPR Double Opt-In overhead.

## Directory Structure

```text
.
├── index.html               # Primary portal (Spanish)
├── en/
│   └── index.html           # Technical profile & overview (English)
├── impressum.html           # Legal notice (German)
├── datenschutz.html         # Privacy notice (German, DSGVO / TDDDG)
├── 404.html                 # Custom error page for Cloudflare Pages
├── _headers                 # Security and caching headers
├── robots.txt               # Crawler directives
├── sitemap.xml              # XML sitemap
├── LICENSE                  # MIT License (source code only)
└── assets/
    ├── css/
    │   └── styles.css       # Shared design tokens, layout, light/dark themes
    ├── js/
    │   ├── theme-init.js    # Synchronous anti-FOUC theme loader
    │   └── main.js          # Deferred UI logic (theme toggle, Berlin clock, mobile nav, clipboard)
    ├── fonts/               # Self-hosted variable .woff2 font files
    └── img/                 # Favicon SVG, apple-touch-icon, Open Graph card (1200x630)
```

## Local Preview

Any static HTTP server can serve the repository root:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080/` or `http://localhost:8080/en/`.

## License

- **Source code** (HTML, CSS, JS, configuration): [MIT License](LICENSE).
- **Editorial content & technical dossiers:** All rights reserved under German copyright law (*Urheberrecht*), unless stated otherwise on a specific document.
