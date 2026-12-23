import re,sys,glob
def parse(css):
    # returns list of (atprefix tuple, selector, body)
    out=[];i=0;n=len(css)
    def block(i,prefix):
        while i<n:
            # skip whitespace/comments
            m=re.compile(r'\s*(/\*[\s\S]*?\*/\s*)*').match(css,i);i=m.end()
            if i>=n:return i
            if css[i]=='}':return i+1
            j=i;depth=0
            # read prelude up to { or ;
            while j<n and css[j] not in '{;':j+=1
            pre=css[i:j].strip()
            if j>=n:return n
            if css[j]==';':out.append((prefix,pre,None));i=j+1;continue
            if pre.startswith('@') and not pre.startswith('@font-face') and not pre.startswith('@keyframes') and not pre.startswith('@property') and not pre.startswith('@-webkit-keyframes') and not pre.startswith('@page'):
                i=block(j+1,prefix+(pre,));continue
            # body: match braces
            k=j+1;d=1
            while k<n and d:
                if css[k]=='{':d+=1
                elif css[k]=='}':d-=1
                k+=1
            out.append((prefix,pre,css[j+1:k-1]));i=k
        return i
    block(0,());return out
def allcss_ws():
    w=open('public/workspace.html').read()
    s=''.join(re.findall(r'<style[^>]*>([\s\S]*?)</style>',w))
    for f in ['public/tt-img/fdc10af2f55f7b6b.css','public/tt-img/d56001424cd7c7e3.css','public/tt-img/8a0fc0a2def3bf08.css']:
        s+=open(f).read()
    return s
if __name__=='__main__':
    ws=allcss_ws()
    wsel=set(p[1] for p in parse(ws))
    wkey=set((p[0],p[1]) for p in parse(ws))
    rules=[]
    seen=set()
    for fn in sys.argv[1:]:
        f=open(fn).read()
        for s in re.findall(r'<style[^>]*>([\s\S]*?)</style>',f):
            for pre,sel,body in parse(s):
                if body is None:continue
                if sel in wsel and (pre,sel) in wkey:continue
                if sel in wsel and not pre: continue
                if sel.startswith(':root') or sel.startswith('html') or sel.startswith('body') or sel=='*' or sel.startswith('.dark') or sel.startswith(':where(html') or sel.startswith('@property'): continue
                key=(pre,sel,body)
                if key in seen:continue
                seen.add(key);rules.append(key)
    out=[]
    for pre,sel,body in rules:
        r=sel+'{'+body+'}'
        for p in reversed(pre):r=p+'{'+r+'}'
        out.append(r)
    sys.stdout.write('\n'.join(out))
