import re,sys
from html.parser import HTMLParser
def extract(src, pat):
    i=src.find(pat)
    if i<0: return None
    s=src.rfind('<',0,i)
    tag=re.match(r'<([a-zA-Z0-9-]+)',src[s:]).group(1)
    # walk to balanced close
    depth=0;pos=s
    voids={'img','input','br','hr','meta','link','source','col','area','base','wbr','path','circle','rect','stop','line','polyline','polygon','use','ellipse'}
    tok=re.compile(r'<(/?)([a-zA-Z0-9-]+)([^>]*?)(/?)>',re.S)
    for m in tok.finditer(src,s):
        close,name,attrs,selfc=m.groups()
        name=name.lower()
        if close:
            depth-=1
            if depth==0: return src[s:m.end()]
        else:
            if selfc or name in voids and name not in ('path',) : 
                if name in voids or selfc: continue
            depth+=1
    return None
src=open(sys.argv[1]).read()
out=extract(src,sys.argv[2])
open(sys.argv[3],'w').write(out or '')
print(len(out or ''))
