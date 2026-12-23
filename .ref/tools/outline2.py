import sys,re
from html.parser import HTMLParser
VOID={'area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr'}
SVGK={'path','rect','circle','line','polyline','polygon','stop','use','ellipse','g','defs','clippath','lineargradient','mask','text','tspan','filter','fegaussianblur'}
PCLOSE={'div','p','ul','ol','table','section','header','footer','h1','h2','h3','h4','nav','form','article','aside','main','figure'}
KEEP=('data-testid','role','data-slot','aria-label','data-variant','data-size','data-active','aria-selected','aria-checked','data-state','href','src','title','type','style')
class P(HTMLParser):
    def __init__(s,maxd,cls):super().__init__(convert_charrefs=True);s.st=[];s.out=[];s.maxd=maxd;s.svg=0;s.cls=cls
    def close_to(s,names):
        for k in range(len(s.st)-1,-1,-1):
            if s.st[k] in names:
                del s.st[k:];return
    def implied(s,t):
        if s.st and s.st[-1]=='p' and t in PCLOSE:s.st.pop()
        if t in('td','th'):
            while s.st and s.st[-1] in('td','th','p'):s.st.pop()
        if t=='tr':
            while s.st and s.st[-1] in('td','th','tr','p'):s.st.pop()
        if t in('tbody','thead','tfoot'):
            while s.st and s.st[-1] in('td','th','tr','tbody','thead','caption','p'):s.st.pop()
        if t=='li':
            while s.st and s.st[-1] in('li','p'):s.st.pop()
        if t=='option':
            while s.st and s.st[-1]=='option':s.st.pop()
    def handle_starttag(s,t,a):
        if s.svg:
            if t not in VOID:s.svg+=1
            return
        s.implied(t)
        a=dict(a);d=len(s.st)
        if t=='svg':
            if d<=s.maxd:s.out.append('  '*d+'<svg %s>'%(a.get('class') or '')[:60] if s.cls else '  '*d+'<svg>')
            s.svg=1;return
        info=t
        for k in KEEP:
            if a.get(k) is not None:info+=' %s="%s"'%(k,(a[k] or '')[:70])
        if s.cls and a.get('class'):info+=' .'+a['class'][:s.cls]
        if d<=s.maxd:s.out.append('  '*d+'<'+info+'>')
        if t not in VOID:s.st.append(t)
    def handle_startendtag(s,t,a):
        s.handle_starttag(t,a)
        if t not in VOID and not s.svg and s.st and s.st[-1]==t:s.st.pop()
        elif s.svg and t not in VOID: s.svg-=1
    def handle_endtag(s,t):
        if s.svg:
            s.svg-=1;return
        if t in VOID:return
        if t in s.st:s.close_to({t})
    def handle_data(s,x):
        if s.svg:return
        x=x.strip()
        if x and len(s.st)<=s.maxd+1:s.out.append('  '*len(s.st)+'"'+x[:90]+'"')
src=open(sys.argv[1]).read()
a=int(sys.argv[2]) if len(sys.argv)>2 else 0
b=int(sys.argv[3]) if len(sys.argv)>3 and int(sys.argv[3])>0 else len(src)
p=P(int(sys.argv[4]) if len(sys.argv)>4 else 99,int(sys.argv[5]) if len(sys.argv)>5 else 0);p.feed(src[a:b]);print('\n'.join(p.out))