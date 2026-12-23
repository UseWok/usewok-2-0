import sys,re
from html.parser import HTMLParser
VOID={'area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr','path','rect','circle','line','polyline','polygon','stop','use','ellipse'}
class P(HTMLParser):
    def __init__(s,maxd):super().__init__();s.d=0;s.out=[];s.maxd=maxd;s.skip=0
    def handle_starttag(s,t,a):
        a=dict(a)
        if s.skip: 
            if t not in VOID: s.skip+=1
            return
        if t=='svg':
            s.out.append('  '*s.d+'<svg>');s.skip=1;return
        info=t
        for k in ('data-testid','role','data-slot','aria-label','id','href','data-state'):
            if a.get(k):info+=f' {k}="{a[k][:60]}"'
        if s.d<=s.maxd:s.out.append('  '*s.d+'<'+info+'>')
        if t not in VOID:s.d+=1
    def handle_endtag(s,t):
        if s.skip:
            s.skip-=1;return
        if t not in VOID:s.d=max(0,s.d-1)
    def handle_data(s,d):
        if s.skip:return
        d=d.strip()
        if d and s.d<=s.maxd+1:s.out.append('  '*s.d+'"'+d[:80]+'"')
src=open(sys.argv[1]).read()
a=int(sys.argv[2]);b=int(sys.argv[3]) if len(sys.argv)>3 else len(src)
p=P(int(sys.argv[4]) if len(sys.argv)>4 else 99);p.feed(src[a:b]);print('\n'.join(p.out))
