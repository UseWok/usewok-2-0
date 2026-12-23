import re
def parse(css,ctx=()):
    """yields (ctx, selector, body) for every style rule; ctx = tuple of enclosing at-rule preludes"""
    i=0;n=len(css);out=[]
    while i<n:
        j=css.find('{',i)
        if j<0:break
        pre=css[i:j].strip()
        # handle ';'-terminated at-rules before
        while pre.startswith('@') and ';' in pre and pre.find(';')<len(pre)-0:
            k=pre.find(';');pre=pre[k+1:].strip()
        depth=1;k=j+1
        while k<n and depth:
            c=css[k]
            if c=='{':depth+=1
            elif c=='}':depth-=1
            elif c=='"' or c=="'":
                e=css.find(c,k+1);k=e if e>0 else k
            k+=1
        body=css[j+1:k-1]
        if pre.startswith('@') and not pre.startswith('@font-face') and not pre.startswith('@property') and not pre.startswith('@keyframes') and not pre.startswith('@-webkit-keyframes') and not pre.startswith('@page'):
            out+=parse(body,ctx+(pre,))
        else:
            out.append((ctx,pre,body))
        i=k
    return out
def load(paths_or_text):
    return parse(paths_or_text)
