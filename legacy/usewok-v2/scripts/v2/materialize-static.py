#!/usr/bin/env python3
"""Make the V2 public pages self-contained (no local Python server).
Reproduces, as static files, what docs/v2/local-preview-reference.py injected
at request time: site-config script, head guard, blog editorial data and blur.
Idempotent: originals are kept once in docs/v2/original-html/ and re-derived."""
import ast, json, re, shutil
from pathlib import Path
root = Path(__file__).resolve().parents[2]
public = root / 'public'
ref = (root / 'docs/v2/local-preview-reference.py').read_text(encoding='utf-8')
tree = ast.parse(ref)
WANT = {'EDITORIAL_JS', 'GUARD', 'BLUR_CSS', 'BLUR_JS', 'DEFAULT_CONFIG', 'landing', 'css_rule'}
ns = {'json': json, 're': re, 'public': public}
for node in tree.body:
    names = set()
    if isinstance(node, ast.Assign):
        names = {t.id for t in node.targets if isinstance(t, ast.Name)}
    elif isinstance(node, ast.FunctionDef):
        names = {node.name}
    elif isinstance(node, ast.Try) and 'css_rule(landing' in ast.get_source_segment(ref, node):
        names = {'landing'}
    if names & WANT:
        exec(compile(ast.Module([node], []), 'ref', 'exec'), ns)
orig = root / 'docs/v2/original-html'
orig.mkdir(parents=True, exist_ok=True)
DEFAULT = json.dumps(ns['DEFAULT_CONFIG'], ensure_ascii=True).replace('<', '\\u003c')
(public / 'uw-site-config.js').write_text(
    '(function(){var k="uw.v2.site-config.snapshot",c=null,fallback=' + DEFAULT + ';'
    'try{var s=JSON.parse(sessionStorage.getItem(k)||"null");if(s&&s.config)c=s.config;}catch(e){}'
    'c=c||fallback;if(c.promo&&Date.parse(c.promo.ends_at)<=Date.now())c.promo=null;window.ttConfig=c;})();\n', encoding='utf-8')
cat = json.loads((root / 'src/v2/editorial/catalog.json').read_text(encoding='utf-8'))
media = public / 'uw-blog-media'
def optimized(p):
    p = dict(p)
    for suffix, key in (('thumb', 'thumb'), ('full', 'cover')):
        hits = sorted(media.glob(p['slug'] + '-' + '[0-9a-f]' * 12 + '-' + suffix + '.webp'))
        if hits: p[key] = '/uw-blog-media/' + hits[-1].name
    return p
records = [optimized(p) for p in cat]
PICK = ("<script>(function(){var e=document.getElementById('uw-editorial-data'),d=JSON.parse(e.textContent),"
        "s=new URLSearchParams(location.search).get('article')||((location.pathname.match(/^\\/blog\\/([a-z0-9][a-z0-9-]{0,220})$/)||[])[1]||'');e.textContent=JSON.stringify(d.filter(function(p){return !s||p.slug===s;}));})();</script>")
for f in sorted(public.glob('*.html')):
    keep = orig / f.name
    if not keep.exists(): shutil.copy2(f, keep)
    html = keep.read_text(encoding='utf-8')
    html = html.replace('src="/api/site-config"', 'src="/uw-site-config.js"')
    if f.name in ('blog.html', 'blog-post.html'):
        html = re.sub(r'<script[^>]*src=[^>]*tt-blogtr[.]js[^>]*>.*?</script>', '', html, flags=re.I | re.S)
        data = records if f.name == 'blog-post.html' else [{k: v for k, v in p.items() if k not in ('body', 'scope')} for p in records]
        payload = json.dumps(data, ensure_ascii=True).replace('<', '\\u003c')
        ins = '<script type="application/json" id="uw-editorial-data">' + payload + '</script>' + (PICK if f.name == 'blog-post.html' else '') + '<script>' + ns['EDITORIAL_JS'] + '</script><script>' + ns['BLUR_JS'] + '</script>'
        html, n = re.subn(r'</body\s*>', lambda m: ins + m.group(0), html, count=1, flags=re.I)
        if not n: html += ins
    html, n = re.subn(r'(<head\b[^>]*>)', lambda m: m.group(0) + ns['GUARD'], html, count=1, flags=re.I)
    f.write_text(html, encoding='utf-8')
    print('ok', f.name)
print('articles', len(records))
