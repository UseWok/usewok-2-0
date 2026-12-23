import re,subprocess
# Adds the Activity windows of the reference (type select, content picker, date range picker) to
# public/tt-parts/st-pop.html and their missing rules to public/tt-st-pop.css.
exec(open('/app/.ref/tools/build_pop.py').read().split('out={')[0])
A='/app/.ref/act/'
def grab_at(f,pos,pat):
    h=open(A+f).read();m=re.compile(pat).search(h,pos);st=h.rfind('<',0,m.start());return clean(h[st:tag_end(h,st)])
out={'act-type':grab_at('a1.html',243433,r'data-slot=select-content'),
     'act-tracker':grab_at('a2.html',243590,r'data-slot=popover-content'),
     'act-range':grab_at('a4.html',251075,r'data-slot=popover-content')}
p='/app/public/tt-parts/st-pop.html'
html=open(p).read()
html=re.sub(r'<template data-st="act-[^"]+">[\s\S]*?</template>','',html)
html+=''.join('<template data-st="%s">%s</template>'%(k,v) for k,v in out.items())
open(p,'w').write(html)
for k,v in out.items():print(k,len(v))
css=subprocess.run(['python3','/app/.ref/tools/cssdiff.py']+[A+f for f in ['a1.html','a2.html','a4.html']],capture_output=True,text=True,cwd='/app').stdout
have=set(open('/app/public/tt-st.css').read().split('\n'))|set(open('/app/public/tt-st-pop.css').read().split('\n'))
used=' '.join(out.values())
# keep only rules whose class appears in the three windows
def keep(line):
    if line.startswith('@layer base{h1{'):return False
    if line in have:return False
    cls=re.findall(r'\.((?:\\.|[A-Za-z0-9_-])+)',line.split('{')[0] if not line.startswith('@') else re.sub(r'^@[^{]*\{','',line).split('{')[0])
    if not cls:return True
    for c in cls:
        c=c.replace('\\','')
        if c in used:return True
    return False
add=[x for x in css.split('\n') if x.strip() and keep(x)]
cp='/app/public/tt-st-pop.css'
cur=open(cp).read().split('\n/* Activity windows */\n')[0]
open(cp,'w').write(cur+'\n/* Activity windows */\n'+'\n'.join(add))
print('css rules',len(add))