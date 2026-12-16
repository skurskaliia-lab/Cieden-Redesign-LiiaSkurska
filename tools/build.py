#!/usr/bin/env python3
"""Builds every inner page of the site from content/.

    python3 tools/build.py

What it does
  1. Reads index.html and takes the header, footer and contact section from it,
     so every page shares the homepage chrome. Nav and footer links are pointed
     at the generated pages (index.html is updated the same way).
  2. Renders the static pages described in content/pages.py.
  3. Renders one page per file in content/cases/*.json (case study template)
     and content/blog/*.json (blog post template).

To add a case study or a blog post, copy an existing JSON file, change the text
and images, and run the script again. The listing pages pick new files up.
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'content'))
import pages as P  # noqa: E402  (content/pages.py)

E = html.escape
ARROW = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>'

# ---------------------------------------------------------------- links ----
# label in the nav / footer  ->  page
LINKS = {
    'Product design': 'ux-ui-design.html', 'UX/UI design': 'ux-ui-design.html', 'UX consulting': 'ux-consulting.html',
    'UX strategy': 'ux-strategy.html', 'UX audit': 'ux-audit.html',
    'AI services': 'ai-prototyping.html', 'AI prototyping and PoC': 'ai-prototyping.html', 'AI strategy consulting': 'ai-strategy-consulting.html',
    'Design management': 'project-management.html', 'Requirement management': 'requirements-management.html',
    'Project management': 'project-management.html', 'Product management': 'product-management.html',
    'Dedicated design team': 'hire-product-designers.html', 'Product designers': 'hire-product-designers.html',
    'Design leads': 'hire-design-leads.html', 'Design strategists': 'hire-design-strategists.html', 'Product managers': 'hire-product-managers.html',
    'Development': 'web-app-development.html', 'Web app development': 'web-app-development.html', 'Design system in code': 'design-system-in-code.html',
    'Video production': 'product-explainer-videos.html', 'Product explainer videos': 'product-explainer-videos.html',
    'By product type': 'ai-native-products.html', 'AI-native products': 'ai-native-products.html', 'Enterprise software': 'enterprise-software.html',
    'B2B SaaS products': 'b2b-saas.html', 'ERP': 'erp.html',
    'Company': 'about.html', 'About us': 'about.html', 'Careers': 'careers.html', 'Meet the people behind your product': 'about.html#team',
    'Learn': 'blog.html', 'Blog': 'blog.html', 'Cieden Podcast': 'podcast.html', 'AI UX concepts': 'ai-ux-concepts.html',
    'Tools': 'ux-skills-matrix.html', 'UI/UX skills matrix': 'ux-skills-matrix.html', 'How to hire a UX/UI designer': 'how-to-hire-ux-ui-designer.html',
    'Enterprise App Design Handbook': 'design-handbook.html', 'Design Handbook': 'design-handbook.html',
    'Pricing': 'pricing.html', 'Pricing calculator': 'pricing.html#calculator', 'Plans &amp; rates': 'pricing.html',
    'Case studies': 'case-studies.html', 'Way2B1: wealth management UX': 'https://cieden.com/wealth-management-ux-design',
    'Privacy policy': 'privacy-policy.html', 'All 24 Case Studies': 'case-studies.html',
}
MNAV = [('Services', '{home}#services'), ('Case studies', 'case-studies.html'), ('Pricing', 'pricing.html'),
        ('About us', 'about.html'), ('Careers', 'careers.html'), ('Blog', 'blog.html'), ('Podcast', 'podcast.html')]


def relink(chunk):
    """Point every <a> whose visible label is in LINKS at the generated page."""
    def fix(m):
        attrs, inner = m.group(1), m.group(2)
        label = re.sub(r'<span[^>]*>.*?</span>|<svg.*?</svg>|<em>.*?</em>', '', inner, flags=re.S)
        label = re.sub(r'<[^>]+>', '', label).strip()
        if label not in LINKS:
            return m.group(0)
        attrs = re.sub(r'\s(target|rel)="[^"]*"', '', attrs)
        attrs = re.sub(r'href="[^"]*"', 'href="%s"' % LINKS[label], attrs)
        return '<a%s>%s</a>' % (attrs, inner)
    return re.sub(r'<a([^>]*)>(.*?)</a>', fix, chunk, flags=re.S)


def mnav(home):
    links = ''.join('<a href="%s">%s</a>' % (h.format(home=home), t) for t, h in MNAV)
    return ('<div class="mnav" id="mnav" hidden>\n    %s\n    <a class="btn btn-light" href="#contact">Book a call%s</a>\n  </div>'
            % (links, ARROW))


# ------------------------------------------------------- homepage chrome ----
def chrome():
    src = (ROOT / 'index.html').read_text()
    hdr = re.search(r'<header class="hdr".*?</header>', src, re.S).group(0)
    ftr = re.search(r'<footer class="ftr">.*?</footer>', src, re.S).group(0)
    contact = re.search(r'<section id="contact".*?</section>', src, re.S).group(0)
    # the homepage keeps its own anchors but gets real page links
    home_hdr = re.sub(r'<div class="mnav".*?</div>', mnav(''), relink(hdr), flags=re.S)
    home_ftr = relink(ftr)
    new = src.replace(hdr, home_hdr).replace(ftr, home_ftr)
    new = new.replace('href="https://cieden.com/lykon" target="_blank" rel="noopener"', 'href="case-lykon.html"')
    for a, b in [('about-us', 'about.html'), ('discover-our-work', 'case-studies.html'), ('pricing-models', 'pricing.html'), ('project-cost-calculator', 'pricing.html#calculator')]:
        new = new.replace('href="https://cieden.com/%s" target="_blank" rel="noopener"' % a, 'href="%s"' % b)
    new = new.replace('>All 24 Case Studies<', '>All case studies<')
    new = new.replace('<a class="nav-btn" href="#work">Case studies</a>', '<a class="nav-btn" href="case-studies.html">Case studies</a>')
    if new != src:
        (ROOT / 'index.html').write_text(new)
    # inner pages: logo and in-page anchors go back to the homepage
    sub_hdr = home_hdr.replace('href="#top"', 'href="index.html"').replace('href="{home}#', 'href="index.html#')
    sub_hdr = re.sub(r'<div class="mnav".*?</div>', mnav('index.html'), sub_hdr, flags=re.S)
    sub_ftr = home_ftr.replace('href="#top"', 'href="index.html"').replace('href="#work"', 'href="case-studies.html"')
    return sub_hdr, sub_ftr, contact


HDR, FTR, CONTACT = chrome()


def page(slug, title, desc, body, active=None):
    hdr = HDR
    if active:  # mark the current page in the nav
        hdr = hdr.replace('href="%s"' % active, 'href="%s" aria-current="page"' % active)
    doc = f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{E(title)} — Cieden</title>
  <meta name="description" content="{E(desc)}">
  <meta name="theme-color" content="#f4f4f4">
  <link rel="preload" href="assets/fonts/gilroy-400.woff2" as="font" type="font/woff2" crossorigin>
  <script src="assets/js/perf.js"></script>
  <link rel="stylesheet" href="assets/css/styles.css">
  <link rel="stylesheet" href="assets/css/home-b.css">
  <link rel="stylesheet" href="assets/css/home-b-q.css">
  <link rel="stylesheet" href="assets/css/pages.css">
</head>
<body class="qv pg">
<a class="skip" href="#main">Skip to content</a>

{hdr}

<div id="smooth-wrapper"><div id="smooth-content">

<main id="main">
{body}
  {CONTACT}

</main>

{FTR}

</div></div>

<script src="assets/vendor/gsap/gsap.min.js" defer></script>
<script src="assets/vendor/gsap/ScrollTrigger.min.js" defer></script>
<script src="assets/vendor/gsap/ScrollSmoother.min.js" defer></script>
<script src="assets/js/main.js" defer></script>
<script src="assets/js/pages.js" defer></script>
</body>
</html>
'''
    (ROOT / f'{slug}.html').write_text(doc)
    return slug


# ------------------------------------------------------------ components ----
ICONS = {
    'flow': '<path fill-rule="evenodd" d="M15.75 4.5a3 3 0 1 1 .825 2.066l-8.421 4.679a3.002 3.002 0 0 1 0 1.51l8.421 4.679a3 3 0 1 1-.729 1.31l-8.421-4.678a3 3 0 1 1 0-4.132l8.421-4.679a3 3 0 0 1-.096-.755Z" clip-rule="evenodd"/>',
    'search': '<path fill-rule="evenodd" d="M10.5 3.75a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5ZM2.25 10.5a8.25 8.25 0 1 1 14.59 5.28l4.69 4.69a.75.75 0 1 1-1.06 1.06l-4.69-4.69A8.25 8.25 0 0 1 2.25 10.5Z" clip-rule="evenodd"/>',
    'users': '<path fill-rule="evenodd" d="M8.25 6.75a3.75 3.75 0 1 1 7.5 0 3.75 3.75 0 0 1-7.5 0ZM15.75 9.75a3 3 0 1 1 6 0 3 3 0 0 1-6 0ZM2.25 9.75a3 3 0 1 1 6 0 3 3 0 0 1-6 0ZM6.31 15.117A6.745 6.745 0 0 1 12 12a6.745 6.745 0 0 1 6.709 7.498.75.75 0 0 1-.372.568A12.696 12.696 0 0 1 12 21.75c-2.305 0-4.47-.612-6.337-1.684a.75.75 0 0 1-.372-.568 6.787 6.787 0 0 1 1.019-4.38Z" clip-rule="evenodd"/><path d="M5.082 14.254a8.287 8.287 0 0 0-1.308 5.135 9.687 9.687 0 0 1-1.764-.44l-.115-.04a.563.563 0 0 1-.373-.487l-.01-.121a3.75 3.75 0 0 1 3.57-4.047ZM20.226 19.389a8.287 8.287 0 0 0-1.308-5.135 3.75 3.75 0 0 1 3.57 4.047l-.01.121a.563.563 0 0 1-.373.486l-.115.04c-.567.2-1.156.349-1.764.441Z"/>',
    'layout': '<path d="M15 3.75H9v16.5h6V3.75ZM16.5 20.25h3.375c1.035 0 1.875-.84 1.875-1.875V5.625c0-1.036-.84-1.875-1.875-1.875H16.5v16.5ZM4.125 3.75H7.5v16.5H4.125a1.875 1.875 0 0 1-1.875-1.875V5.625c0-1.036.84-1.875 1.875-1.875Z"/>',
    'cursor': '<path fill-rule="evenodd" d="M12 1.5a.75.75 0 0 1 .75.75V4.5a.75.75 0 0 1-1.5 0V2.25A.75.75 0 0 1 12 1.5ZM5.636 4.136a.75.75 0 0 1 1.06 0l1.592 1.591a.75.75 0 0 1-1.061 1.06l-1.591-1.59a.75.75 0 0 1 0-1.061Zm12.728 0a.75.75 0 0 1 0 1.06l-1.591 1.592a.75.75 0 0 1-1.06-1.061l1.59-1.591a.75.75 0 0 1 1.061 0Zm-6.816 4.496a.75.75 0 0 1 .82.311l5.228 7.917a.75.75 0 0 1-.777 1.148l-2.097-.43 1.045 3.9a.75.75 0 0 1-1.45.388l-1.044-3.899-1.601 1.42a.75.75 0 0 1-1.247-.606l.569-9.47a.75.75 0 0 1 .554-.68ZM3 10.5a.75.75 0 0 1 .75-.75H6a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 10.5Zm14.25 0a.75.75 0 0 1 .75-.75h2.25a.75.75 0 0 1 0 1.5H18a.75.75 0 0 1-.75-.75Zm-8.962 3.712a.75.75 0 0 1 0 1.061l-1.591 1.591a.75.75 0 1 1-1.061-1.06l1.591-1.592a.75.75 0 0 1 1.06 0Z" clip-rule="evenodd"/>',
    'grid': '<path fill-rule="evenodd" d="M3 6a3 3 0 0 1 3-3h2.25a3 3 0 0 1 3 3v2.25a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6Zm9.75 0a3 3 0 0 1 3-3H18a3 3 0 0 1 3 3v2.25a3 3 0 0 1-3 3h-2.25a3 3 0 0 1-3-3V6ZM3 15.75a3 3 0 0 1 3-3h2.25a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-2.25Zm9.75 0a3 3 0 0 1 3-3H18a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3h-2.25a3 3 0 0 1-3-3v-2.25Z" clip-rule="evenodd"/>',
    'doc': '<path fill-rule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a1.875 1.875 0 0 1-1.875-1.875V5.25A3.75 3.75 0 0 0 9 1.5H5.625ZM7.5 15a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 7.5 15Zm.75 2.25a.75.75 0 0 0 0 1.5H12a.75.75 0 0 0 0-1.5H8.25Z" clip-rule="evenodd"/><path d="M12.971 1.816A5.23 5.23 0 0 1 14.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 0 1 3.434 1.279 9.768 9.768 0 0 0-6.963-6.963Z"/>',
    'spark': '<path fill-rule="evenodd" d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z" clip-rule="evenodd"/>',
    'chart': '<path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V4.125c0-1.036-.84-1.875-1.875-1.875h-.75ZM9.75 8.625c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v11.25c0 1.035-.84 1.875-1.875 1.875h-.75a1.875 1.875 0 0 1-1.875-1.875V8.625ZM3 13.125c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v6.75c0 1.035-.84 1.875-1.875 1.875h-.75A1.875 1.875 0 0 1 3 19.875v-6.75Z"/>',
    'target': '<path fill-rule="evenodd" d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM12 5.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13Zm0 3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" clip-rule="evenodd"/>',
    'check': '<path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" clip-rule="evenodd"/>',
    'clock': '<path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z" clip-rule="evenodd"/>',
    'shield': '<path fill-rule="evenodd" d="M12.516 2.17a.75.75 0 0 0-1.032 0 11.209 11.209 0 0 1-7.877 3.08.75.75 0 0 0-.722.515A12.74 12.74 0 0 0 2.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.749.749 0 0 0 .374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 0 0-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08Zm3.094 8.016a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" clip-rule="evenodd"/>',
    'code': '<path fill-rule="evenodd" d="M14.447 3.026a.75.75 0 0 1 .527.921l-4.5 16.5a.75.75 0 0 1-1.448-.394l4.5-16.5a.75.75 0 0 1 .921-.527ZM16.72 6.22a.75.75 0 0 1 1.06 0l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 1 1-1.06-1.06L21.44 12l-4.72-4.72a.75.75 0 0 1 0-1.06Zm-9.44 0a.75.75 0 0 1 0 1.06L2.56 12l4.72 4.72a.75.75 0 0 1-1.06 1.06L.97 12.53a.75.75 0 0 1 0-1.06l5.25-5.25a.75.75 0 0 1 1.06 0Z" clip-rule="evenodd"/>',
    'chat': '<path fill-rule="evenodd" d="M12 2.25c-2.429 0-4.817.178-7.152.521C2.87 3.061 1.5 4.795 1.5 6.741v6.018c0 1.946 1.37 3.68 3.348 3.97.877.129 1.761.234 2.652.316V21a.75.75 0 0 0 1.28.53l4.184-4.183a.39.39 0 0 1 .266-.112c2.006-.05 3.982-.22 5.922-.506 1.978-.29 3.348-2.023 3.348-3.97V6.741c0-1.947-1.37-3.68-3.348-3.97A49.145 49.145 0 0 0 12 2.25ZM8.25 8.625a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Zm2.625 1.125a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Zm4.875-1.125a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Z" clip-rule="evenodd"/>',
    'map': '<path fill-rule="evenodd" d="M8.161 2.58a1.875 1.875 0 0 1 1.678 0l4.993 2.498c.106.052.23.052.336 0l3.869-1.935A1.875 1.875 0 0 1 21.75 4.82v12.485c0 .71-.401 1.36-1.037 1.677l-4.875 2.437a1.875 1.875 0 0 1-1.676 0l-4.994-2.497a.375.375 0 0 0-.336 0l-3.868 1.935A1.875 1.875 0 0 1 2.25 19.18V6.695c0-.71.401-1.36 1.036-1.677l4.875-2.437ZM9 6a.75.75 0 0 1 .75.75V15a.75.75 0 0 1-1.5 0V6.75A.75.75 0 0 1 9 6Zm6.75 3a.75.75 0 0 0-1.5 0v8.25a.75.75 0 0 0 1.5 0V9Z" clip-rule="evenodd"/>',
    'layers': '<path d="M11.644 1.59a.75.75 0 0 1 .712 0l9.75 5.25a.75.75 0 0 1 0 1.32l-9.75 5.25a.75.75 0 0 1-.712 0l-9.75-5.25a.75.75 0 0 1 0-1.32l9.75-5.25Z"/><path d="m3.265 10.602 7.668 4.129a2.25 2.25 0 0 0 2.134 0l7.668-4.13 1.37.739a.75.75 0 0 1 0 1.32l-9.75 5.25a.75.75 0 0 1-.71 0l-9.75-5.25a.75.75 0 0 1 0-1.32l1.37-.738Z"/><path d="m10.933 19.231-7.668-4.13-1.37.739a.75.75 0 0 0 0 1.32l9.75 5.25c.221.12.489.12.71 0l9.75-5.25a.75.75 0 0 0 0-1.32l-1.37-.738-7.668 4.13a2.25 2.25 0 0 1-2.134-.001Z"/>',
    'play': '<path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm14.024-.983a1.125 1.125 0 0 1 0 1.966l-5.603 3.113A1.125 1.125 0 0 1 9 15.113V8.887c0-.857.921-1.4 1.671-.983l5.603 3.113Z" clip-rule="evenodd"/>',
    'cal': '<path d="M12.75 12.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM7.5 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM8.25 17.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM9.75 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM10.5 17.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM12.75 17.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM14.25 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM15 17.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM16.5 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM15 12.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM16.5 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z"/><path fill-rule="evenodd" d="M6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75Zm13.5 9a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5Z" clip-rule="evenodd"/>',
    'compass': '<path fill-rule="evenodd" d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5Zm4.3 5.45-2.2 5.1a.9.9 0 0 1-.46.46l-5.1 2.2a.45.45 0 0 1-.6-.6l2.2-5.1a.9.9 0 0 1 .46-.46l5.1-2.2a.45.45 0 0 1 .6.6Z" clip-rule="evenodd"/>',
    'heart': '<path d="m11.645 20.91-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z"/>',
    'book': '<path d="M11.25 4.533A9.707 9.707 0 0 0 6 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.25a.75.75 0 0 0 1 .707A8.237 8.237 0 0 1 6 18.75c1.995 0 3.823.707 5.25 1.886V4.533ZM12.75 20.636A8.214 8.214 0 0 1 18 18.75c.966 0 1.89.166 2.75.47a.75.75 0 0 0 1-.708V4.262a.75.75 0 0 0-.5-.707A9.735 9.735 0 0 0 18 3a9.707 9.707 0 0 0-5.25 1.533v16.103Z"/>',
    'bolt': '<path fill-rule="evenodd" d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z" clip-rule="evenodd"/>',
    'money': '<path d="M12 7.5a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Z"/><path fill-rule="evenodd" d="M1.5 4.875C1.5 3.839 2.34 3 3.375 3h17.25c1.035 0 1.875.84 1.875 1.875v9.75c0 1.036-.84 1.875-1.875 1.875H3.375A1.875 1.875 0 0 1 1.5 14.625v-9.75ZM8.25 9.75a3.75 3.75 0 1 1 7.5 0 3.75 3.75 0 0 1-7.5 0ZM18.75 9a.75.75 0 0 0-.75.75v.008c0 .414.336.75.75.75h.008a.75.75 0 0 0 .75-.75V9.75a.75.75 0 0 0-.75-.75h-.008ZM4.5 9.75A.75.75 0 0 1 5.25 9h.008a.75.75 0 0 1 .75.75v.008a.75.75 0 0 1-.75.75H5.25a.75.75 0 0 1-.75-.75V9.75Z" clip-rule="evenodd"/><path d="M2.25 18a.75.75 0 0 0 0 1.5c5.4 0 10.63.722 15.6 2.075 1.19.324 2.4-.558 2.4-1.82V18.75a.75.75 0 0 0-.75-.75H2.25Z"/>',
    'eye': '<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path fill-rule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 0 1 0-1.113ZM17.25 12a5.25 5.25 0 1 1-10.5 0 5.25 5.25 0 0 1 10.5 0Z" clip-rule="evenodd"/>',
    'puzzle': '<path d="M11.25 5.337c0-.355-.186-.676-.401-.959a1.647 1.647 0 0 1-.349-1.003c0-1.036 1.007-1.875 2.25-1.875S15 2.34 15 3.375c0 .369-.128.713-.349 1.003-.215.283-.401.604-.401.959 0 .332.278.598.61.578 1.91-.114 3.79-.342 5.632-.676a.75.75 0 0 1 .878.645 49.17 49.17 0 0 1 .376 5.452.657.657 0 0 1-.66.664c-.354 0-.675-.186-.958-.401a1.647 1.647 0 0 0-1.003-.349c-1.035 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401.31 0 .557.262.534.571a48.774 48.774 0 0 1-.595 4.845.75.75 0 0 1-.61.61c-1.82.317-3.673.533-5.555.642a.58.58 0 0 1-.611-.581c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.035-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959a.641.641 0 0 1-.658.643 49.118 49.118 0 0 1-4.708-.36.75.75 0 0 1-.645-.878c.293-1.614.504-3.257.629-4.924A.53.53 0 0 0 5.337 15c-.355 0-.676.186-.959.401-.29.221-.634.349-1.003.349-1.036 0-1.875-1.007-1.875-2.25s.84-2.25 1.875-2.25c.369 0 .713.128 1.003.349.283.215.604.401.959.401a.656.656 0 0 0 .659-.663 47.703 47.703 0 0 0-.31-4.82.75.75 0 0 1 .83-.832c1.343.155 2.703.254 4.077.294a.64.64 0 0 0 .657-.642Z"/>',
    'mic': '<path d="M8.25 4.5a3.75 3.75 0 1 1 7.5 0v8.25a3.75 3.75 0 1 1-7.5 0V4.5Z"/><path d="M6 10.5a.75.75 0 0 1 .75.75v1.5a5.25 5.25 0 1 0 10.5 0v-1.5a.75.75 0 0 1 1.5 0v1.5a6.751 6.751 0 0 1-6 6.709v2.291h3a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1 0-1.5h3v-2.291a6.751 6.751 0 0 1-6-6.709v-1.5A.75.75 0 0 1 6 10.5Z"/>',
}


def ic(name):
    return '<span class="q-card-ic" aria-hidden="true"><svg viewBox="0 0 24 24">%s</svg></span>' % ICONS.get(name, ICONS['spark'])


def dim(text):
    """'Main *dim part*' -> Main <span class="q-dim">dim part</span>"""
    return re.sub(r'\*(.+?)\*', r'<span class="q-dim">\1</span>', E(text))


def sec(inner, cls='', id_=None):
    idattr = f'id="{id_}" ' if id_ else ''
    return f'\n  <section {idattr}class="sec q-sec pg-sec {cls}">\n    <div class="wrap">{inner}\n    </div>\n  </section>\n'


def head(title, text='', link=None):
    a = f'<a class="lnk" href="{link[1]}">{E(link[0])}</a>' if link else ''
    p = f'<p>{E(text)}</p>' if text else ''
    return f'\n      <div class="pg-head" data-q><h2 class="h2">{dim(title)}</h2>{p}{a}</div>'


def btn(label, href, cls='btn btn-dark'):
    return f'<a class="{cls}" href="{href}">{E(label)}{ARROW}</a>'


def hero(h1, lead, crumbs=(), facts=(), ctas=None, media='', kicker=''):
    cr = ''
    if crumbs:
        parts = ['<a href="index.html">Home</a>'] + [f'<a href="{h}">{E(t)}</a>' if h else f'<span>{E(t)}</span>' for t, h in crumbs]
        cr = '<nav class="pg-crumbs" aria-label="Breadcrumbs">' + '<span aria-hidden="true">/</span>'.join(parts) + '</nav>'
    # the hero shows only the title: lead text and buttons are no longer rendered (args kept for page data)
    fx = ''
    if facts:
        fx = f'<div class="pg-facts" style="--n:{len(facts)}" data-q>' + ''.join(f'<div><small>{E(a)}</small><b>{E(b)}</b></div>' for a, b in facts) + '</div>'
    k = f'<span class="pg-kicker">{E(kicker)}</span>' if kicker else ''
    return f'''
  <section class="q-sec pg-hero">
    <div class="wrap">
      {cr}
      <div class="pg-hero-title" data-q>{k}<h1 class="pg-h1">{dim(h1)}</h1></div>
      {fx}{media}
    </div>
  </section>
'''


def media_layer(bg, ui, alt=''):
    return f'<div class="pg-media" data-q><img class="hb-bg" src="{bg}" alt=""><img class="hb-ui" src="{ui}" alt="{E(alt)}"></div>'


def media_img(src, alt=''):
    return f'<div class="pg-media" data-q><img src="{src}" alt="{E(alt)}"></div>'


def pains(title, items, text=''):
    cards = ''.join(f'<article class="pg-pain" data-q style="--k:{i % 4}">{ic(icn)}<h3>{E(t)}</h3>{"<p>%s</p>" % E(d) if d else ""}</article>'
                    for i, (t, d, icn) in enumerate(items))
    return sec(head(title, text) + f'<div class="pg-pains">{cards}</div>')


def numlist(title, items, text='', cta=None):
    lis = ''.join(f'<li data-q><div><h3>{E(t)}</h3>{"<p>%s</p>" % E(d) if d else ""}</div></li>' for t, d in items)
    c = f'<div class="pg-ctas">{btn(*cta)}</div>' if cta else ''
    return sec(f'<div class="pg-list"><div data-q><h2 class="h2">{dim(title)}</h2>{"<p>%s</p>" % E(text) if text else ""}{c}</div><ol>{lis}</ol></div>')


def steps(title, items, text=''):
    n = min(len(items), 4)
    cards = ''.join(f'<article class="pg-step" data-q style="--k:{i % 4}"><h3>{E(t)}</h3><p>{E(d)}</p></article>' for i, (t, d) in enumerate(items))
    return sec(head(title, text) + f'<div class="pg-steps" style="--n:{n}">{cards}</div>')


def cards(title, items, text='', link=None):
    out = ''
    for i, it in enumerate(items):
        t, d, icn = it[0], it[1], it[2] if len(it) > 2 else 'spark'
        a = f'<a class="lnk" href="{it[3][1]}">{E(it[3][0])}</a>' if len(it) > 3 else ''
        out += f'<article class="pg-card" data-q style="--k:{i % 3}">{ic(icn)}<h3>{E(t)}</h3><p>{E(d)}</p>{a}</article>'
    return sec(head(title, text, link) + f'<div class="pg-cards{" c4" if len(items) == 4 else ""}">{out}</div>')


def plans(title, items, text='', hot=1):
    out = ''
    for i, p in enumerate(items):
        lis = ''.join(f'<li>{E(x[0].upper() + x[1:])}</li>' for x in p['items'])
        notes = ' · '.join(p.get('notes', []))
        tag = f'<span class="pg-tag">Most chosen</span>' if i == hot else ''
        out += (f'<article class="pg-plan{" hot" if i == hot else ""}" data-q style="--k:{i}">{tag}<h3>{E(p["name"])}</h3><p>{E(p["desc"])}</p>'
                f'<div class="pg-price"><small>{E(p.get("label", ""))}</small><b>{E(p["price"])}</b>{"<span>%s</span>" % E(notes) if notes else ""}</div>'
                f'<ul>{lis}</ul>{btn(p.get("cta", "Discuss this plan"), "#contact", "btn btn-dark")}</article>')
    return sec(head(title, text) + f'<div class="pg-plans" style="--n:{len(items)}">{out}</div>')


def stats(items, title=None):
    out = ''.join(f'<div class="pg-stat" data-q style="--k:{i}"><b>{E(a)}</b><span>{E(b)}</span></div>' for i, (a, b) in enumerate(items))
    return sec((head(title) if title else '') + f'<div class="pg-stats" style="--n:{len(items)}">{out}</div>')


def quote(q, name, role, img=''):
    av = f'<img src="{img}" alt="" width="52" height="52" loading="lazy">' if img else f'<i>{E(name[:1])}</i>'
    return sec(f'<figure class="pg-quote" data-q><blockquote>{E(q)}</blockquote><figcaption class="pg-who">{av}<div><b>{E(name)}</b><span>{E(role)}</span></div></figcaption></figure>')


def band(title, text, cta=('Book a call', '#contact')):
    return sec(f'<div class="pg-band" data-q><h2 class="h2">{dim(title)}</h2><div><p>{E(text)}</p>{btn(*cta, cls="btn")}</div></div>')


def faq(title, items):
    det = ''.join(f'<details><summary>{E(q)}</summary>{"".join("<p>%s</p>" % E(p) for p in a)}</details>' for q, a in items)
    return f'''
  <section id="faq" class="sec q-sec pg-sec">
    <div class="wrap g2">
      <div class="g2-head" data-q><h2 class="h2">{dim(title)}</h2></div>
      <div class="faq">{det}</div>
    </div>
  </section>
'''


# ------------------------------------------------------------ case cards ----
CATALOG = json.loads((ROOT / 'content' / 'catalog.json').read_text())


def case_href(c):
    local = ROOT / 'content' / 'cases' / f'{c["id"]}.json'
    return (f'case-{c["id"]}.html', '') if local.exists() else (c['url'], ' target="_blank" rel="noopener"')


def case_card(c, k=0):
    href, ext = case_href(c)
    if c.get('layers'):
        ux = f' style="{c["ui_style"]}"' if c.get('ui_style') else ''
        img = (f'<span class="hb-pl-img hb-pl-lay"><img class="hb-bg" src="assets/home-b/work/layers/{c["id"]}-bg.webp" alt="" loading="lazy" decoding="async">'
               f'<img class="hb-ui"{ux} src="assets/home-b/work/layers/{c["id"]}-ui.webp" alt="{E(c["name"])}" loading="lazy" decoding="async"></span>')
    else:
        img = f'<span class="hb-pl-img"><img src="{c["img"]}" alt="{E(c["name"])}" loading="lazy" decoding="async"></span>'
    return (f'<a data-q style="--k:{k}" class="hb-pl-card pg-item" data-tags="{",".join(c["tags"])}" href="{href}"{ext}>{img}'
            f'<span class="hb-pl-meta"><b>{E(c["name"])}</b><span>{E(c["result"])}</span><span class="hb-pl-desc">{E(c["desc"])}</span></span></a>')


def cases(ids, title='Projects *like yours*'):
    by = {c['id']: c for c in CATALOG['cases']}
    cards_ = ''.join(case_card(by[i], n % 2) for n, i in enumerate(ids))
    return f'''
  <section id="work" class="sec q-sec hb-pl pg-sec">
    <div class="wrap">
      <div class="hb-pl-head" data-q><h2 class="h2">{dim(title)}</h2><a class="lnk" href="case-studies.html">All case studies</a></div>
      <div class="hb-pl-grid">{cards_}</div>
    </div>
  </section>
'''


# --------------------------------------------------------- page renderers ----
def render_page(p):
    body = p['hero'] + ''.join(p['body'])
    return page(p['slug'], p['title'], p['desc'], body, active=p.get('active', p['slug'] + '.html'))


def render_case(c, nxt):
    facts = ''.join(f'<div data-q style="--k:{i}"><small>{E(a)}</small><p>{E(b)}</p></div>' for i, (a, b) in enumerate(c['meta']))
    body = f'''
  <section class="q-sec pg-hero">
    <div class="wrap">
      <nav class="pg-crumbs" aria-label="Breadcrumbs"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="case-studies.html">Case studies</a><span aria-hidden="true">/</span><span>{E(c["client"])}</span></nav>
      <div data-q><span class="pg-kicker">{E(" · ".join(c["tags"]))}</span><h1 class="pg-h1">{dim(c["h1"])}</h1></div>
      <div class="cs-meta">{facts}</div>
      <div class="cs-cover" data-q><img src="{c["cover"]}" alt="{E(c["client"])} app screens"></div>
    </div>
  </section>
'''
    body += sec('<div class="cs-res">' + ''.join(f'<div data-q style="--k:{i}"><b>{E(a)}</b><span>{E(b)}</span></div>' for i, (a, b) in enumerate(c['results'])) + '</div>')
    for s in c['sections']:
        prose = ''.join(f'<p>{E(x)}</p>' if isinstance(x, str) else '<ul>' + ''.join(f'<li>{E(li)}</li>' for li in x) + '</ul>' for x in s['text'])
        body += sec(f'<div class="cs-sec"><h2 data-q>{E(s["h"])}</h2><div class="pg-prose" data-q>{prose}</div></div>')
        imgs = s.get('images', [])
        if len(imgs) == 1:
            body += sec(f'<figure class="cs-img" data-q><img src="{imgs[0]}" alt="{E(s["h"])}" loading="lazy"></figure>', 'cs-fig')
        elif len(imgs) == 2:
            body += sec('<div class="cs-duo">' + ''.join(f'<figure class="cs-img" data-q><img src="{x}" alt="{E(s["h"])}" loading="lazy"></figure>' for x in imgs) + '</div>', 'cs-fig')
    for q in c.get('quotes', []):
        body += quote(q['q'], q['name'], q['role'], q.get('img', ''))
    body += sec(f'''<a class="cs-next" href="{case_href(nxt)[0]}" data-q><div><small>Next case</small><h3>{E(nxt["name"])}: {E(nxt["result"])}</h3><span class="lnk">Read the case</span></div><span class="pg-thumb"><img src="{nxt.get("img") or "assets/home-b/work/layers/%s-bg.webp" % nxt["id"]}" alt="" loading="lazy"></span></a>''')
    return page('case-' + c['id'], c['title'], c['desc'], body, active='case-studies.html')


def render_post(b):
    toc, prose, n = [], '', 0
    for blk in b['blocks']:
        k, v = next(iter(blk.items()))
        if k == 'h2':
            n += 1
            toc.append((f's{n}', v))
            prose += f'<h2 id="s{n}">{E(v)}</h2>'
        elif k == 'h3':
            prose += f'<h3>{E(v)}</h3>'
        elif k == 'p':
            prose += f'<p>{v}</p>'  # already safe inline html (<b>, <em>)
        elif k in ('ul', 'ol'):
            prose += f'<{k}>' + ''.join(f'<li>{x}</li>' for x in v) + f'</{k}>'
        elif k == 'img':
            prose += f'<figure><img src="{v}" alt="{E(blk.get("alt", ""))}" loading="lazy"></figure>'
        elif k == 'quote':
            prose += f'<blockquote>{E(v)}</blockquote>'
    tocs = '<nav class="pg-toc" aria-label="On this page"><b>On this page</b>' + ''.join(f'<a href="#{i}">{E(t)}</a>' for i, t in toc) + '</nav>'
    body = f'''
  <section class="q-sec pg-hero">
    <div class="wrap">
      <nav class="pg-crumbs" aria-label="Breadcrumbs"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="blog.html">Blog</a><span aria-hidden="true">/</span><span>{E(b["tag"])}</span></nav>
      <div class="pg-hero-grid">
        <div data-q><h1 class="pg-h1 pg-h1-article">{E(b["h1"])}</h1></div>
        <div data-q style="--k:1"><p class="lead">{E(b["lead"])}</p>
          <div class="pg-byline"><span class="pg-who"><img src="{b["author_img"]}" alt="" width="40" height="40"><span><b>{E(b["author"])}</b><span class="pg-role">{E(b["author_role"])}</span></span></span><span class="pg-when"><span>{E(b["read"])}</span><span>{E(b["date"])}</span></span></div>
        </div>
      </div>
      {'<div class="cs-cover" data-q><img src="%s" alt=""></div>' % b['cover'] if b.get('cover') else ''}
    </div>
  </section>
'''
    body += sec(f'<div class="pg-art">{tocs}<article class="pg-prose">{prose}</article></div>')
    body += band('Need this *in your product?*', b.get('cta', 'We design and build AI features for B2B products. Tell us about yours and we will suggest a first phase.'))
    return page(b['slug'], b['title'], b['desc'], body, active='blog.html')


def main():
    built = []
    for p in P.pages(sys.modules[__name__]):
        built.append(render_page(p))
    case_files = sorted((ROOT / 'content' / 'cases').glob('*.json'))
    order = [c['id'] for c in CATALOG['cases']]
    for f in case_files:
        c = json.loads(f.read_text())
        i = order.index(c['id'])
        built.append(render_case(c, CATALOG['cases'][(i + 1) % len(order)]))
    for f in sorted((ROOT / 'content' / 'blog').glob('*.json')):
        built.append(render_post(json.loads(f.read_text())))
    print(f'built {len(built)} pages:', ', '.join(built))


if __name__ == '__main__':
    main()
