"""Builds the website. Run:  python build.py
Reads site.json, content/ and assets/. Writes site/ (upload this) and preview/index.html (one-file preview)."""
import html, json, re, shutil, datetime, pathlib
R = pathlib.Path(__file__).parent
C = json.loads((R/'site.json').read_text('utf8'))
OUT = R/'site'; OUT.mkdir(exist_ok=True); (R/'preview').mkdir(exist_ok=True)
read = lambda p: (R/p).read_text('utf8')
esc = html.escape
TOPICS = ['Macroeconomics', 'Trade analysis', 'Cost of production', 'Price forecasting', 'Negotiation']

def inline(s):
    s = esc(s, quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    return re.sub(r'\[(.+?)\]\((.+?)\)', r'<a href="\2">\1</a>', s)

def markdown(t):
    """Headings, paragraphs, lists, tables, bold, links and {{chart:name|title}}."""
    out = []
    for b in re.split(r'\n\s*\n', t.strip()):
        L = b.strip().split('\n')
        if m := re.fullmatch(r'\{\{chart:([\w-]+)\|(.+)\}\}', b.strip()):
            out.append(f'<figure><figcaption>{inline(m[2])}</figcaption><div data-chart="{m[1]}"></div></figure>')
        elif b.startswith('## '):
            h = b[3:].strip(); out.append(f'<h2{" class=src" if h == "Sources" else ""}>{inline(h)}</h2>')
        elif L[0].startswith('- '):
            out.append('<ul>' + ''.join(f'<li>{inline(x[2:])}</li>' for x in L) + '</ul>')
        elif L[0].startswith('|'):
            rows = [[inline(c.strip()) for c in x.strip('|').split('|')] for x in L if not set(x) <= set('|- ')]
            tr = lambda r, t: '<tr>' + ''.join(f'<{t}>{c}</{t}>' for c in r) + '</tr>'
            out.append('<div class="scroll"><table><thead>' + tr(rows[0], 'th') + '</thead><tbody>' + ''.join(tr(r, 'td') for r in rows[1:]) + '</tbody></table></div>')
        else: out.append(f'<p>{inline(" ".join(L))}</p>')
    return '\n'.join(out)

arts = []
for f in (R/'content/articles').glob('*.md'):
    head, body = f.read_text('utf8').split('\n\n', 1)
    a = dict(l.split(': ', 1) for l in head.split('\n')); a['slug'] = f.stem; a['body'] = markdown(body)
    assert a['topic'] in TOPICS, f'{f.name}: unknown topic {a["topic"]}'
    d = datetime.date.fromisoformat(a['date']); a['when'] = f'{d.day} {d:%B %Y}'
    a['mins'] = max(2, round(len(body.split())/220)); arts.append(a)
arts.sort(key=lambda a: a['date'], reverse=True)

def item(a, lead=False):
    return (f'<a class="item{" lead" if lead else ""}" data-t="{a["topic"]}" href="{a["slug"]}.html"><span class="topic">{a["topic"]}</span>'
            f'<span><h3>{esc(a["title"])}</h3><p>{esc(a["summary"])}</p></span><small>{a["when"]}<br>{a["mins"]} min read</small></a>')

links = []
if C['email']: links.append(f'<p>Email: <a href="mailto:{C["email"]}">{C["email"]}</a></p>')
if C['linkedin']: links.append(f'<p><a href="{C["linkedin"]}">LinkedIn profile</a></p>')
fill = {'latest': ''.join(item(a, i == 0) for i, a in enumerate(arts)), 'all': ''.join(map(item, arts)),
        'topics': ''.join(f'<button aria-pressed="{str(t == "All").lower()}">{t}</button>' for t in ['All']+TOPICS),
        'contact': ''.join(links) or '<p>Contact details will appear here at launch.</p>'}

META = {'index': (f'{C["name"]}: {C["tagline"]}', 'Commodity prices, trade and cost-of-production analysis that helps buyers negotiate with evidence.'),
 'insights': ('Analysis', 'Articles on macroeconomics, trade, cost of production, price forecasting and negotiation for procurement teams.'),
 'prices': ('Input prices and forecasts', 'Prices for 19 commodities with World Bank forecasts to 2028.'),
 'tools': ('Negotiation tools', 'Price-rise checker, index clause calculator and landed cost comparison.'),
 'login': ('Log in', 'Log in or browse as a guest.'),
 'about': (f'About {C["name"]}', 'Procurement and supply chain specialist, formerly Vice President at Aranca.'),
 'contact': ('Contact', 'Get in touch.'), 'methodology': ('How the analysis is done', 'Data sources, cost models, forecasts and corrections.'),
 'privacy': ('Privacy', 'What this site does and does not collect.'), 'terms': ('Terms and disclaimer', 'Terms of use and disclaimer.')}
pages = {}
for k, (t, d) in META.items():
    b = read(f'content/pages/{k}.html')
    for x, v in fill.items(): b = b.replace('{{'+x+'}}', v)
    pages[k] = (t, d, b)
for a in arts:
    more = ''.join(item(x) for x in arts if x is not a and x['topic'] != a['topic'])
    draft = '' if a['status'] == 'published' else f'<div><span class="draft">Draft, awaiting {esc(C["name"])}’s review</span></div>'
    pages[a['slug']] = (a['title'], a['summary'], f'<article><section class="band field"><div class="in"><span class="topic">{a["topic"]}</span><h1 style="margin-top:12px">{esc(a["title"])}</h1>'
      f'<p class="stand">{esc(a["summary"])}</p><p class="meta">By {esc(C["name"])}, {a["when"]}. {a["mins"]} min read</p>{draft}</div></section>'
      f'<section class="band"><div class="in body">{a["body"]}<p class="note">General information, not investment, legal or customs advice. <a href="terms.html">Terms</a></p></div></section></article>'
      f'<section class="band" style="padding-top:0"><div class="in"><h2 style="margin-bottom:20px">Read next</h2><div class="list">{more}</div></div></section>')

NAV = [('insights', 'Analysis'), ('prices', 'Prices'), ('tools', 'Tools'), ('about', 'About'), ('contact', 'Contact')]
def header(cur=''):
    return (f'<a class="skip" href="#main">Skip to content</a><header class="top"><div class="in"><a class="brand" href="index.html">{esc(C["name"])}<span>{esc(C["tagline"])}</span></a><nav aria-label="Main">'
            + ''.join(f'<a href="{k}.html"{" aria-current=page" if k == cur else ""}>{t}</a>' for k, t in NAV) + '</nav><div id="who"><a href="login.html">Log in</a></div></div></header>'
            '<div class="welcome" hidden><div class="in"><span>Welcome. How would you like to continue?</span><a class="btn" href="login.html">Log in</a><button class="plain" data-guest>Browse as guest</button></div></div>')
FOOT = (f'<footer class="band"><div class="in"><div class="cols"><div><h3>{esc(C["name"])}</h3><p>{esc(C["tagline"])}</p></div>'
  '<div><h3>Read</h3><a href="insights.html">Analysis</a><a href="prices.html">Prices and forecasts</a><a href="tools.html">Negotiation tools</a></div>'
  '<div><h3>About</h3><a href="about.html">About Vipul</a><a href="methodology.html">Methodology</a><a href="contact.html">Contact</a></div>'
  '<div><h3>Legal</h3><a href="privacy.html">Privacy</a><a href="terms.html">Terms and disclaimer</a></div></div>'
  f'<p>© {C["year"]} {esc(C["name"])}. Independent views, not affiliated with any past employer. General information only, not investment advice.</p></div></footer>')
FONTS = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,700&display=swap">'
BASE = '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
ICON = '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 32 32\'%3E%3Crect width=\'32\' height=\'32\' fill=\'%23f4c4ae\'/%3E%3Cpath d=\'M6 8h20v5H6zM6 15h13v5H6zM6 22h7v4H6z\' fill=\'%231d3fcf\'/%3E%3C/svg%3E">'

for old in OUT.glob('*.html'): old.unlink()
for f in (R/'assets').iterdir(): shutil.copy(f, OUT/f.name)
dom = C['domain'].rstrip('/')
for k, (t, d, b) in pages.items():
    a = next((a for a in arts if a['slug'] == k), None)
    head = f'<title>{esc(t)}{"" if k == "index" else " | "+esc(C["name"])}</title><meta name="description" content="{esc(d)}"><meta property="og:title" content="{esc(t)}"><meta property="og:description" content="{esc(d)}"><meta property="og:type" content="{"article" if a else "website"}">'
    if dom: head += f'<link rel="canonical" href="{dom}/{"" if k == "index" else k+".html"}">'
    if k == 'login' or (a and a['status'] != 'published'): head += '<meta name="robots" content="noindex">'
    if a: head += '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'Article', 'headline': t, 'description': d, 'datePublished': a['date'], 'author': {'@type': 'Person', 'name': C['name']}}).replace('<', '\\u003c') + '</script>'
    (OUT/f'{k}.html').write_text(f'{BASE}{head}{ICON}{FONTS}<link rel="stylesheet" href="style.css"></head><body>{header("insights" if a else k)}<main id="main">{b}</main>{FOOT}<script src="data.js"></script><script src="site.js"></script><script src="auth.js"></script></body></html>', 'utf8')
if dom:
    live = [k for k in pages if k != 'login' and not any(a['slug'] == k and a['status'] != 'published' for a in arts)]
    (OUT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join(f'<url><loc>{dom}/{"" if k == "index" else k+".html"}</loc></url>' for k in live) + '</urlset>', 'utf8')
    (OUT/'feed.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>{esc(C["name"])}</title><link>{dom}</link><description>{esc(C["tagline"])}</description>' + ''.join(f'<item><title>{esc(a["title"])}</title><link>{dom}/{a["slug"]}.html</link><guid>{dom}/{a["slug"]}.html</guid><description>{esc(a["summary"])}</description></item>' for a in arts if a['status'] == 'published') + '</channel></rss>', 'utf8')

# One-file preview: every page is a view, chosen by the #name in the address
views = ''.join(f'<div class="view" id="v-{k}" data-n="{k}"{"" if k == "index" else " hidden"}>{b}</div>' for k, (t, d, b) in pages.items())
doc = header() + f'<main id="main">{views}</main>' + FOOT
doc = re.sub(r'href="([\w-]+)\.html"', lambda m: f'href="#{m[1]}"', doc)
route = """<script>{const go=()=>{const n=location.hash.slice(1);if(n=='main')return;const v=document.getElementById('v-'+n)||document.getElementById('v-index');document.querySelectorAll('.view').forEach(x=>x.hidden=x!=v);document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')=='#'+v.dataset.n?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};addEventListener('hashchange',go);go()}</script>"""
search = '<meta name="claude:search" content="A personal website for a procurement and supply chain specialist. Visitors read analysis on commodity prices, trade, cost of production, forecasting and negotiation, browse a price table, and use calculators for price rises, index clauses and landed cost. A demo login shows a greeting; guests can read everything. Copper-pink and white with blue charts; a blog and portfolio site.">'
(R/'preview/index.html').write_text(f'{BASE}<title>{esc(C["name"])} website</title>{search}{FONTS}<style>{read("assets/style.css")}</style></head><body>{doc}<script>{read("assets/data.js")}</script><script>{read("assets/site.js")}</script><script>{read("assets/auth.js")}</script>{route}</body></html>', 'utf8')
print(len(pages), 'pages built;', sum(a['status'] != 'published' for a in arts), 'articles still marked draft')
