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
    new = re.sub(r'(<div class="hb-pl-head".*?<a class="lnk") href="[^"]*" target="_blank" rel="noopener"', r'\1 href="case-studies.html"', new, flags=re.S)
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
  <meta name="theme-color" content="#fafafa">
  <link rel="preload" href="assets/fonts/gilroy-400.woff2" as="font" type="font/woff2" crossorigin>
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
    'flow': '<path d="M6.67 8.34a2.67 2.67 0 1 0 0-5.34 2.67 2.67 0 0 0 0 5.34Zm0 0v11.73M17.33 14.72a2.67 2.67 0 1 1 0 5.35 2.67 2.67 0 0 1 0-5.35Zm0 0V8.38c0-1.47-1.19-2.67-2.66-2.67h-1.6"/>',
    'search': '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    'users': '<circle cx="9" cy="8" r="3.2"/><path d="M3.2 19.5c.7-3.3 3-5 5.8-5s5.1 1.7 5.8 5M15.5 4.9a3.2 3.2 0 0 1 0 6.2M17.6 14.6c1.7.6 2.8 2.3 3.2 4.9"/>',
    'layout': '<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M3.5 9h17M9.5 9v11"/>',
    'cursor': '<path stroke-linejoin="round" d="m5 4 13 6-5.6 1.6L10.8 17 5 4Z"/><path d="m13 13 5 5"/>',
    'grid': '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    'doc': '<path stroke-linejoin="round" d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M10 12h5M10 15.5h5"/>',
    'spark': '<path stroke-linejoin="round" d="M12 3.5 13.8 10l6.7 2-6.7 2L12 20.5 10.2 14l-6.7-2 6.7-2z"/>',
    'chart': '<path d="M4 20h16M7 16v-4M12 16V8M17 16v-7"/>',
    'target': '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>',
    'check': '<circle cx="12" cy="12" r="8.5"/><path stroke-linejoin="round" d="m8.5 12.2 2.4 2.4 4.6-4.8"/>',
    'clock': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    'shield': '<path stroke-linejoin="round" d="M12 3.5 19 6v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6z"/><path stroke-linejoin="round" d="m9 12 2.2 2.2L15.5 10"/>',
    'code': '<path stroke-linejoin="round" d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13"/>',
    'chat': '<path stroke-linejoin="round" d="M5 5.5h14v10H10l-4 3.5v-3.5H5z"/><path d="M8.5 10h7M8.5 12.8h4"/>',
    'map': '<path stroke-linejoin="round" d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5z"/><path d="M9 4.5v13M15 6.5v13"/>',
    'layers': '<path stroke-linejoin="round" d="M12 4 20.5 8.5 12 13 3.5 8.5z"/><path stroke-linejoin="round" d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>',
    'play': '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path stroke-linejoin="round" d="m10.5 9.5 4 2.5-4 2.5z"/>',
    'cal': '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path stroke-linejoin="round" d="m8.8 15 2.2 2.2 4.2-4.4"/>',
    'compass': '<circle cx="12" cy="12" r="8.5"/><path stroke-linejoin="round" d="m14.8 9.2-1.7 3.9-3.9 1.7 1.7-3.9z"/>',
    'heart': '<path stroke-linejoin="round" d="M12 19.5s-7.5-4.4-7.5-9.6A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.5c0 5.2-7.5 9.6-7.5 9.6Z"/>',
    'book': '<path stroke-linejoin="round" d="M4.5 5.5c2.8-.8 5.3-.5 7.5 1 2.2-1.5 4.7-1.8 7.5-1v13c-2.8-.8-5.3-.5-7.5 1-2.2-1.5-4.7-1.8-7.5-1z"/><path d="M12 6.5v13"/>',
    'bolt': '<path stroke-linejoin="round" d="M13 3.5 5.5 13.5H12l-1 7 7.5-10H12z"/>',
    'money': '<rect x="3" y="6.5" width="18" height="11" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/>',
    'eye': '<path stroke-linejoin="round" d="M2.8 12S6 6 12 6s9.2 6 9.2 6-3.2 6-9.2 6-9.2-6-9.2-6Z"/><circle cx="12" cy="12" r="2.6"/>',
    'puzzle': '<path stroke-linejoin="round" d="M5 8.5h3.2a2 2 0 1 1 3.6 0H15v3.2a2 2 0 1 1 0 3.6V19H5z"/>',
    'mic': '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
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
    ctas = ctas if ctas is not None else [('Book a call', '#contact', 'btn btn-dark'), ('See case studies', 'case-studies.html', 'lnk')]
    cta = ''.join(f'<a class="lnk" href="{h}">{E(t)}</a>' if c == 'lnk' else btn(t, h, c) for t, h, c in ctas)
    fx = ''
    if facts:
        fx = f'<div class="pg-facts" style="--n:{len(facts)}" data-q>' + ''.join(f'<div><small>{E(a)}</small><b>{E(b)}</b></div>' for a, b in facts) + '</div>'
    k = f'<span class="pg-kicker">{E(kicker)}</span>' if kicker else ''
    return f'''
  <section class="q-sec pg-hero">
    <div class="wrap">
      {cr}
      <div class="pg-hero-grid">
        <div data-q>{k}<h1 class="pg-h1">{dim(h1)}</h1></div>
        <div data-q style="--k:1"><p class="lead">{E(lead)}</p><div class="pg-ctas">{cta}</div></div>
      </div>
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
        <div data-q><span class="pg-kicker">{E(b["tag"])}</span><h1 class="pg-h1" style="font-size:clamp(38px,4.8vw,68px)">{E(b["h1"])}</h1></div>
        <div data-q style="--k:1"><p class="lead">{E(b["lead"])}</p>
          <div class="pg-byline"><span class="pg-who"><img src="{b["author_img"]}" alt="" width="40" height="40"><span><b>{E(b["author"])}</b><br>{E(b["author_role"])}</span></span><span>{E(b["date"])}</span><span>{E(b["read"])}</span></div>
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
