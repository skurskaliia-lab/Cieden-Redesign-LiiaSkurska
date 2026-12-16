# Cieden — redesign (final)

The final version of the Cieden homepage proposal: static page, no build step.

- **Content and block order:** `inside-build-cieden.vercel.app` (challenge, why Cieden,
  AI in practice, what we believe in, projects, engagement, reviews, FAQ, contact).
- **Base:** version B ("New blocks") of `skurskaliia-lab/cieden-proposal`.
- **Style and motion:** an editorial layer inspired by qoves.com, in `assets/css/final.css`
  and `assets/js/final.js`:
  - warm paper / near-black ink palette, hairline rules instead of filled cards;
  - IBM Plex Mono labels, section heads as `label ——— [02]` with a rule drawn on scroll;
  - light, tight headings revealed word by word from a mask;
  - curtain (clip-path) reveals for mock-ups and case images, scrubbed parallax inside images;
  - loader with a 000→100 counter, magnetic buttons, ink-fill hover on buttons;
  - a fixed section indicator `[04/08] What we believe in ———` with section progress.

```
index.html               page markup
assets/css/styles.css    base styles
assets/css/home-b.css    new blocks
assets/css/final.css     final editorial layer
assets/js/main.js        smooth scroll, menus, reviews, form, counters
assets/js/home-b.js      live Omnilert / Tandom mock-ups, principles
assets/js/final.js       loader, reveals, parallax, indicator
assets/js/hero-v1.js     hero variant "code" (default)
assets/js/hero-3d.js     hero variant "3d", ?hero=3d: the interactive studio (three.js r170, vendored)
assets/js/hero-pin.js    pin and fade shared by the hero variants
```

Run locally: `python3 -m http.server` and open http://localhost:8000.
Deploys as-is to GitHub Pages / Vercel / Netlify.

## Inner pages

All pages except `index.html` are generated. Do not edit the generated `*.html` files by hand: change the content and rebuild.

```bash
python3 tools/build.py
```

- `content/pages.py`: services, solutions, company, pricing, listings and tools pages.
- `content/cases/*.json`: case studies, one file per case (template: `case-lykon.html`).
- `content/blog/*.json`: blog posts and guides, one file per post (template: `blog-ai-in-ux.html`).
- `content/catalog.json`: cards on the case studies, blog and podcast listings.
- `assets/css/pages.css`, `assets/js/pages.js`: styles and scripts for the inner pages.

To add a case study, copy `content/cases/lykon.json` to `content/cases/<id>.json`, where `<id>` matches the case `id` in `catalog.json`, then run the build. The listing card then links to the new page instead of cieden.com.
