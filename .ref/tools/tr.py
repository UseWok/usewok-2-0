import re,json,html,os
def norm(s):return re.sub(r'\s+',' ',s.replace('\u00a0',' ').replace('\u202f',' ').replace('’',"'")).strip()
FR=json.load(open('/app/public/i18n/fr.json'))
REV={}
for en,fr in FR.items():REV.setdefault(norm(fr),en)
MP='/tmp/t/tr_manual.json'
MAN=json.load(open(MP)) if os.path.exists(MP) else {}
MANN={norm(k):v for k,v in MAN.items()}
BRAND=[('Trendtrack','UseWok'),('trendtrack','usewok')]
def en(s):
    k=norm(s)
    if not k:return s,True
    if k in MANN:v=MANN[k]
    elif k in REV:v=REV[k]
    elif re.fullmatch(r'[\d\s%/.,:·+\-–—×$€()]*',k):v=k
    else:return s,False
    for a,b in BRAND:v=v.replace(a,b)
    lead=re.match(r'^\s*',s).group(0);trail=re.search(r'\s*$',s).group(0)
    return lead+v+trail,True
TAG=re.compile(r'<(?:"[^"]*"|\'[^\']*\'|[^>"\'])*>')
ATTR=re.compile(r'\s(aria-label|placeholder|title|alt|aria-description|data-tooltip)="([^"]*)"')
def translate(src,missing):
    out=[];pos=0;skip=None
    def tx(raw):
        r=html.unescape(raw)
        if not r.strip():return raw
        v,ok=en(r)
        if not ok:missing.add(norm(r))
        return html.escape(v,quote=False)
    def at(m):
        r=html.unescape(m.group(2))
        if not r.strip():return m.group(0)
        v,ok=en(r)
        if not ok:missing.add(norm(r))
        return ' %s="%s"'%(m.group(1),html.escape(v,quote=True))
    for m in TAG.finditer(src):
        txt=src[pos:m.start()];tag=m.group(0)
        out.append(txt if skip else tx(txt))
        low=tag[:8].lower()
        if skip:
            if low.startswith('</'+skip):skip=None
            out.append(tag)
        else:
            if low.startswith('<style') or low.startswith('<script'):skip=low[1:7]
            out.append(ATTR.sub(at,tag))
        pos=m.end()
    out.append(tx(src[pos:]))
    return ''.join(out)
