# juanjosegomez.com

Static personal website of Juan José Gómez, deployed on Cloudflare Pages from the `main` branch.

Built with plain HTML, CSS, and JavaScript without dependencies, build steps, external CDNs, cookies, or analytics. Fonts (`Inter`, `JetBrains Mono`, `Newsreader`) are self-hosted as `.woff2` files, and theme preference is stored in `localStorage` only after toggling the theme button.

## Local preview

Serve the repository root with any static HTTP server:

```bash
python -m http.server 8080
```

Open `http://localhost:8080/` (Spanish) or `http://localhost:8080/en/` (English).

## Structure

```text
.
├── index.html           # Main page (Spanish)
├── en/
│   └── index.html       # Main page (English)
├── impressum.html       # Legal notice (German, served at /impressum)
├── datenschutz.html     # Privacy notice (German, served at /datenschutz)
├── 404.html             # Custom error page
├── _headers             # Cloudflare Pages security and cache headers
├── robots.txt
├── sitemap.xml
├── LICENSE
└── assets/
    ├── css/styles.css
    ├── js/theme-init.js
    ├── js/main.js
    ├── fonts/           # Self-hosted .woff2 fonts
    ├── img/             # Favicon, touch icon, og-card-v2.png
    └── cv/              # Target path for the CV PDF
```

## License

- Source code (HTML structure, CSS, JavaScript, configuration): [MIT License](LICENSE).
- Visible text content on the HTML pages and future written analyses are excluded from the MIT License and remain protected under German copyright law (Urheberrecht), unless stated otherwise in a specific document.
