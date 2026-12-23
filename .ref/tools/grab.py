import sys,re
from html.parser import HTMLParser
VOID={'area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr'}
# usage: grab.py file.html "regex in start tag" [index] -> outerHTML of the element whose start tag matches
src=open(sys.argv[1]).read()
pat=re.compile(sys.argv[2]);idx=int(sys.argv[3]) if len(sys.argv)>3 else 0
lines=src.split('\n');offs=[0]
for l in lines:offs.append(offs[-1]+len(l)+1)
class P(HTMLParser):
    def __init__(s):super().__init__(convert_charrefs=False);s.hits=0;s.start=None;s.depth=0;s.end=None
    def pos(s):l,c=s.getpos();return offs[l-1]+c
    def handle_starttag(s,t,a):
        if s.end is not None:return
        raw=s.get_starttag_text()
        if s.start is None:
            if pat.search(raw):
                if s.hits==idx:
                    s.start=s.pos();s.tag=t
                    if t in VOID:s.end=s.pos()+len(raw)
                    else:s.depth=1
                s.hits+=1
            return
        if t not in VOID and not raw.endswith('/>'):s.depth+=1
    def handle_endtag(s,t):
        if s.start is None or s.end is not None:return
        if t in VOID:return
        s.depth-=1
        if s.depth==0:
            p=s.pos();s.end=src.index('>',p)+1
p=P();p.feed(src)
if p.start is None:print('NOT FOUND',p.hits);sys.exit(1)
out=src[p.start:p.end]
if len(sys.argv)>4 and sys.argv[4]=='lite':
    out=re.sub(r'<svg\b.*?</svg>','<svg/>',out,flags=re.S)
    out=re.sub(r'<style\b.*?</style>','',out,flags=re.S)
print(out)