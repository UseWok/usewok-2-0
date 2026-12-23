import re,subprocess
# Builds public/tt-parts/st-pop.html (header popovers of the Brandtracker reference) and public/tt-st-pop.css.
R='/app/.ref/pop/'
exec(open('/tmp/ref/x.py').read()) if False else None
def tag_end(s,i):
    m=re.match(r'<([a-zA-Z0-9-]+)',s[i:]);t=m.group(1)
    op=re.compile(r'<'+t+r'(?=[\s>/])');cl='</'+t+'>'
    d=0;j=i
    while True:
        a=op.search(s,j);b=s.find(cl,j)
        if a and a.start()<b:d+=1;j=a.end()
        else:
            d-=1;j=b+len(cl)
            if d==0:return j
GIF='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
def clean(s):
    s=re.sub(r'data:image/[a-z+]+;base64,[A-Za-z0-9+/=]+',GIF,s)
    s=re.sub(r'\s(id|aria-controls|aria-labelledby|aria-describedby|for|data-flip-root)=("[^"]*"|\'[^\']*\'|[^\s>]+)','',s)
    s=re.sub(r'var\(--sf-img-\d+\)','none',s)
    return s
def grab(f,pat):
    h=open(R+f).read();m=re.search(pat,h);st=h.rfind('<',0,m.start());return clean(h[st:tag_end(h,st)])
out={'pop-cols':grab('b1ecc.html',r'role=dialog'),'pop-disp':grab('a.html',r'role=dialog'),
 'pop-period':grab('h97a0.html',r'role=dialog'),'pop-sort':grab('h4842.html',r'role=dialog'),
 'pop-eu':grab('h4144.html',r'role=dialog'),'pop-search':grab('b0fb5.html',r'role=listbox')}
# the tooltip look of the source (Cards / List)
open('/app/public/tt-parts/st-pop.html','w').write(''.join('<template data-st="%s">%s</template>'%(k,v) for k,v in out.items()))
for k,v in out.items():print(k,len(v))
css=subprocess.run(['python3','/app/.ref/tools/cssdiff.py']+[R+f for f in ['a.html','b1ecc.html','h97a0.html','h4842.html','h4144.html','b0fb5.html']],capture_output=True,text=True,cwd='/app').stdout
have=set(open('/app/public/tt-st.css').read().split('\n'))
css='\n'.join(x for x in css.split('\n') if x not in have and not x.startswith('@layer base{h1{'))
open('/app/public/tt-st-pop.css','w').write('/* Strategist header popovers: rules of the provided Brandtracker popovers missing from the workspace and Strategist sheets. */\n'+css)
print('css',len(css))
