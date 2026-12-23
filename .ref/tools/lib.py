import re
VOID={'area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr'}
TAG=re.compile(r'<(/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|\'[^\']*\'|[^\'">])*)>')
def elem(s,i):
    """returns the full element starting at index i (s[i]=='<')"""
    m=TAG.match(s,i)
    name=m.group(2).lower()
    if name in VOID or m.group(3).rstrip().endswith('/'):return m.group(0)
    depth=0;p=i
    while True:
        m=TAG.search(s,p)
        if not m:return s[i:]
        n=m.group(2).lower()
        if n==name and not (m.group(3).rstrip().endswith('/')):
            depth+=-1 if m.group(1) else 1
            if depth==0:return s[i:m.end()]
        p=m.end()
def find(s,marker,start=0):
    j=s.find(marker,start)
    if j<0:return None
    return elem(s,s.rfind('<',0,j))