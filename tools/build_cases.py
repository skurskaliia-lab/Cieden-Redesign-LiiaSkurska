"""Build the long reads with python3 tools/build_cases.py.

Each JSON file is a sequence of editorial blocks. Move or repeat any block.
Rich text is trusted repository HTML. A layout can supply images as
[{"src": "...", "alt": "..."}]; empty slots use decorative Aurora artwork.
The published listing supplies the current navigation, related cards and footer.
"""
import json
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SLOTS = {'wide': 1, 'pair': 2, 'split': 2, 'stack': 3}


def picture(image, tone):
    if image:
        return (f'<img src="{escape(image["src"])}" alt="{escape(image["alt"])}" '
                'loading="lazy" decoding="async">')
    return f'<span class="cs-art" data-art="{tone % 6}" aria-hidden="true"></span>'


def gallery(block, offset):
    layout = block['layout']
    images = block.get('images', [])
    if len(images) > SLOTS[layout]:
        raise ValueError(f'Too many images for {layout}')
    tiles = []
    for i in range(SLOTS[layout]):
        art = picture(images[i] if i < len(images) else None, offset + i)
        tiles.append(f'<figure class="cs-img" data-q>{art}</figure>')
    return f'<div class="cs-gallery cs-{layout}">{"".join(tiles)}</div>'


def outcomes(block):
    columns = []
    for i, (value, title, copy) in enumerate(block['cards'], 1):
        art = f'<div class="rm-t rm-img rm-ph" data-ph="{i}" aria-hidden="true" data-q></div>'
        stat = (f'<div class="rm-t rm-stat" data-tone="{i}" data-q>'
                f'<b>{value}</b><h3>{title}</h3><p>{copy}</p></div>')
        lag = ' rm-lag' if i % 2 else ''
        tiles = art + stat if lag else stat + art
        columns.append(f'<div class="rm-col{lag}">{tiles}</div>')
    return (f'<div class="rm-head" data-q><h2 class="h2">{block["label"]}</h2></div>'
            '<div class="rm-grid">\n        ' + '\n        '.join(columns) + '</div>')


def story(case):
    facts = ''.join(f'<div data-q style="--k:{i}"><small>{a}</small><p>{b}</p></div>'
                    for i, (a, b) in enumerate(case['meta']))
    tone = case.get('tone', 0)
    cover = picture(case.get('cover'), tone)
    yield f'''  <section class="q-sec pg-hero">
    <div class="wrap">
      <nav class="pg-crumbs" aria-label="Breadcrumbs"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="case-studies.html">Case studies</a><span aria-hidden="true">/</span><span>{case["client"]}</span></nav>
      <div data-q><h1 class="pg-h1">{case["h1"]}</h1></div>
      <div class="cs-meta">{facts}</div>
      <div class="cs-cover" data-q>{cover}</div>
    </div>
  </section>'''
    for block in case['blocks']:
        kind = ''
        if 'heading' in block:
            body = (f'<div class="cs-sec"><h2 data-q>{block["heading"]}</h2>'
                    f'<div class="pg-prose" data-q>{block["html"]}</div></div>')
        elif 'layout' in block:
            kind = ' cs-fig'
            body = gallery(block, tone + 1)
            tone += SLOTS[block['layout']]
        elif 'cards' in block:
            kind = ' rm'
            body = outcomes(block)
        elif 'stats' in block:
            stats = ''.join(f'<div data-q style="--k:{i}"><b>{a}</b><span>{b}</span></div>'
                            for i, (a, b) in enumerate(block['stats']))
            body = f'<div class="cs-res">{stats}</div>'
        else:
            body = block['quote']
        yield f'  <section class="sec q-sec pg-sec{kind}">\n    <div class="wrap">{body}</div>\n  </section>'


def build_cases():
    listing = (ROOT / 'case-studies.html').read_text()
    start = listing.index('<main id="main">') + len('<main id="main">')
    end = listing.index('<section id="contact"')
    cards = {slug: card for card, slug in re.findall(
        r'(<a [^>]*class="hb-pl-card pg-item"[^>]*href="case-([^"]+)\.html"[^>]*>.*?</a>)',
        listing[start:end], re.S)}
    built = []
    for path in sorted((ROOT / 'content/cases').glob('*.json')):
        case = json.loads(path.read_text())
        head = re.sub(r'<title>.*?</title>', lambda _: f'<title>{case["title"]} — Cieden</title>', listing[:start])
        head = re.sub(r'<meta name="description".*?>', lambda _: f'<meta name="description" content="{case["desc"]}">', head)
        related = ''.join(re.sub(r'--k:\d+', f'--k:{i}', cards[key])
                          for i, key in enumerate(case['related']))
        work = f'''  <section id="work" class="sec q-sec hb-pl pg-sec">
    <div class="wrap"><div class="pg-head" data-q><h2 class="h2">More projects</h2><a class="lnk" href="case-studies.html">All case studies</a></div><div class="hb-pl-grid">{related}</div></div>
  </section>'''
        doc = '\n\n'.join([head, *story(case), work, '  ' + listing[end:]])
        name = f'case-{path.stem}.html'
        (ROOT / name).write_text(doc)
        built.append(name)
    return built


if __name__ == '__main__':
    print('Built', len(build_cases()), 'case studies')
