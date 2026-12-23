import re,sys,glob
sys.path.insert(0,'/app/.ref/tools')
# Every class used by the rebuilt settings windows (.ref/set3/out) that the workspace does not style yet:
# its rules from the full reference stylesheet (.ref/set captures), plus custom properties and keyframes,
# written to .ref/set3/out/settings.css (inlined into the workspace page).
from cssdiff import parse
def styles(html):return '\n'.join(re.findall(r'<style\b[^>]*>(.*?)</style>',html,flags=re.S))
def esc(t):return re.sub(r'([^a-zA-Z0-9_-])',r'\\\1',t)
toks=set()
for f in glob.glob('/app/.ref/set3/out/*.html'):
    for m in re.finditer(r'\sclass="([^"]*)"',open(f).read()):toks.update(m.group(1).replace('&amp;','&').split())
cur=styles(open('/app/public/static-pages/workspace.html').read())
for f in glob.glob('/app/public/tt-img/*.css')+glob.glob('/app/public/static-assets/*.css')+['/app/public/tt-workspace-settings.css']:
    try:cur+=open(f).read()
    except Exception:pass
def has(css,t):return re.search(r'\.'+re.escape(esc(t))+r'(?![\w\\-])',css) is not None
missing=[t for t in toks if not has(cur,t)]
refcss=''.join(styles(open(f).read()) for f in glob.glob('/app/.ref/set/*.html'))
rules=parse(refcss)
pats=[re.compile(r'\.'+re.escape(esc(t))+r'(?![\w\\-])') for t in missing]
pick=[];seen=set()
for pre,sel,body in rules:
    if body is None or sel.startswith('@'):continue
    if any(p.search(sel) for p in pats):
        k=(tuple(pre),sel,body)
        if k not in seen:seen.add(k);pick.append((pre,sel,body))
defined=set(re.findall(r'(--[\w-]+)\s*:',cur))
need=[];todo=[]
for _,_,b in pick:
    for v in re.findall(r'var\((--[\w-]+)',b):
        if v not in defined and v not in need:need.append(v);todo.append(v)
vars_out={}
while todo:
    v=todo.pop()
    for pre,sel,body in rules:
        if not body or sel.startswith('@'):continue
        for m in re.finditer(r'(?:^|;)\s*('+re.escape(v)+r')\s*:([^;]*)',body):
            vars_out.setdefault((tuple(pre),sel),{})[v]=m.group(2).strip()
            for w in re.findall(r'var\((--[\w-]+)',m.group(2)):
                if w not in defined and w not in need:need.append(w);todo.append(w)
frames=set()
for _,_,b in pick:frames.update(re.findall(r'animation(?:-name)?\s*:\s*([\w-]+)',b))
kf=[];kseen=set()
for pre,sel,body in rules:
    m=re.match(r'@(?:-webkit-)?keyframes\s+([\w-]+)',sel)
    if m and m.group(1) in frames and ('keyframes '+m.group(1)) not in cur and sel not in kseen:kseen.add(sel);kf.append((pre,sel,body))
def wrap(pre,inner):
    for p in reversed(pre):inner=p+'{'+inner+'}'
    return inner
out=[]
for (pre,sel),d in vars_out.items():out.append(wrap(pre,sel+'{'+';'.join(k+':'+v for k,v in d.items())+'}'))
for pre,sel,body in kf:out.append(wrap(pre,sel+'{'+body+'}'))
for pre,sel,body in pick:out.append(wrap(pre,sel+'{'+body+'}'))
open('/app/.ref/set3/out/settings.css','w').write('\n'.join(out)+'\n')
print('classes',len(toks),'missing',len(missing),'rules',len(pick),'vars',len(need),'kf',len(kf))
print(' '.join(sorted(t for t in missing if not any(p.search(s) for p in [re.compile(r'\.'+re.escape(esc(t))+r'(?![\w\\-])')] for _,s,_ in pick)))[:1500])