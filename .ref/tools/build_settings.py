import re,sys,difflib
# Brings the saved settings windows (public/static-pages/workspace.html) to the reference captures in .ref/set/:
# every element keeps its content, ids and wiring; only its class list is replaced by the reference's.
TAG=re.compile(r'<([a-zA-Z][\w-]*)((?:[^>"\']|"[^"]*"|\'[^\']*\')*)>')
CLS=re.compile(r'(\sclass=)("([^"]*)"|\'([^\']*)\'|([^\s>"\']+))')
SLOT=re.compile(r'\sdata-slot=("([^"]*)"|([^\s>]+))')
SVGIN={'path','rect','circle','line','polyline','polygon','stop','use','ellipse','g','defs','clippath','clipPath','lineargradient','linearGradient','mask','text','tspan','filter','symbol'}

def elems(src,a,b):
    out=[];insvg=0
    for m in TAG.finditer(src,a,b):
        t=m.group(1).lower()
        if t in SVGIN:continue
        attrs=m.group(2);c=CLS.search(attrs);sl=SLOT.search(attrs)
        key=t+'|'+((sl.group(2) or sl.group(3)) if sl else '')
        if c:
            val=c.group(3) if c.group(3) is not None else (c.group(4) if c.group(4) is not None else c.group(5))
            s=m.start(2)+c.start(2);e=m.start(2)+c.end(2)
            out.append((key,val,s,e,None))
        else:
            out.append((key,None,None,None,m.start(1)+len(m.group(1))))
    return out

# the minified captures omit optional end tags, so a window ends where the next portal begins
def span(src,pat,start=0,stop='data-base-ui-portal'):
    i=src.find(pat,start)
    if i<0:return None
    a=src.rfind('<',0,i);e=src.find(stop,i)
    return a,(e if e>0 else len(src))

def patch(cur,ca,cb,ref,ra,rb):
    E1=elems(ref,ra,rb);E2=elems(cur,ca,cb)
    sm=difflib.SequenceMatcher(None,[e[0] for e in E1],[e[0] for e in E2],autojunk=False)
    edits=[];n=0
    for op,i1,i2,j1,j2 in sm.get_opcodes():
        if op!='equal':continue
        for k in range(i2-i1):
            r=E1[i1+k];c=E2[j1+k]
            if r[1]==c[1]:continue
            n+=1
            if c[1] is not None:edits.append((c[2],c[3],'"'+(r[1] or '')+'"'))
            elif r[1]:edits.append((c[4],c[4],' class="'+r[1]+'"'))
    for s,e,v in sorted(edits,reverse=True):cur=cur[:s]+v+cur[e:]
    return cur,n,sm.ratio()

W='public/static-pages/workspace.html'
cur=open(W).read()
for p in ['profile','appearance','security','general','usage','billing']:
    ref=open('.ref/set/%s.html'%p).read()
    r=span(ref,'data-testid="workspace settings dialog"')
    pi=cur.find('id="tt-portal-settings-%s"'%p)
    c=span(cur,'data-testid="workspace settings dialog"',pi,'id="tt-portal-')
    if not r or not c:print(p,'missing');continue
    cur,n,ratio=patch(cur,c[0],c[1],ref,r[0],r[1])
    print(p,'classes updated:',n,'match %.2f'%ratio)
open(W,'w').write(cur)