import re,sys,os
# Builds public/tt-parts/st.html (the Strategist templates) and public/tt-st.css from the saved Brandtracker pages.
R='/app/.ref/st/'
GIF='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

def tag_end(s,i):
    m=re.match(r'<([a-zA-Z0-9-]+)',s[i:]);t=m.group(1)
    op=re.compile(r'<'+t+r'(?=[\s>/])');cl='</'+t+'>'
    d=0;j=i
    while True:
        a=op.search(s,j);b=s.find(cl,j)
        if b<0:raise Exception('no end '+t)
        if a and a.start()<b:d+=1;j=a.end()
        else:
            d-=1;j=b+len(cl)
            if d==0:return j

def start_of(s,marker,frm=0):
    i=s.find(marker,frm)
    if i<0:return -1
    return s.rfind('<',0,i)

def keep_first(s,marker,n=1,container_end=None):
    # keeps the first n siblings found by marker, drops the following ones (siblings are contiguous)
    starts=[];j=0
    while True:
        k=start_of(s,marker,j)
        if k<0:break
        starts.append(k);j=s.find(marker,k)+len(marker)
    if len(starts)<=n:return s
    cut=starts[n];last=starts[-1];end=tag_end(s,last)
    return s[:cut]+s[end:]

def clean(s):
    s=re.sub(r'data:image/[a-z+]+;base64,[A-Za-z0-9+/=]+',GIF,s)
    s=s.replace('DATAIMG',GIF)
    s=re.sub(r'url\("?data:image/svg\+xml[^)]*\)','none',s)
    s=re.sub(r'\s(id|aria-controls|aria-labelledby|aria-describedby|for|data-hover-prefetch-id|data-card-slot)=("[^"]*"|\'[^\']*\'|[^\s>]+)','',s)
    s=re.sub(r'\shref=("https://app\.trendtrack[^"]*"|https://app\.trendtrack[^\s>]+)',' href="#"',s)
    s=re.sub(r'var\(--sf-img-\d+\)','none',s)
    return s

def main(f):
    s=open(R+'main-'+f+'.html').read()
    return s

def tabs_block(s):
    i=start_of(s,'data-slot=tabs ')
    return s[i:tag_end(s,i)]

def active_panel(tb):
    # inner html of the tabpanel that has content, and tb with that panel emptied
    for m in re.finditer(r'<div[^>]*role=tabpanel[^>]*>',tb):
        st=m.start();en=tag_end(tb,st);inner=tb[m.end():en-6]
        if len(inner)>500:return inner,tb[:m.end()]+'<!--panel-->'+tb[en-6:]
    raise Exception('no panel')

def cells_keep(seg,labels):
    days=[m.start() for m in re.finditer(r'<button type=button (?:disabled )?aria-label="\d+, \d+ events"',seg)]
    keep=''.join(seg[d:tag_end(seg,d)] for d in days if any(seg[d:d+80].find('aria-label="'+l)>=0 for l in labels))
    return seg[:days[0]]+keep+seg[tag_end(seg,days[-1]):]

out={}
h=main('home')
tb=tabs_block(h)
out['shell']=h.replace(tb,'<!--tabs-->')
panel,header=active_panel(tb)
out['header']=header
out['p-strategy']=panel
for key,f in [('p-activity','activity'),('p-library','library'),('p-compare','compare1'),('p-calendar','calendar')]:
    out[key]=active_panel(tabs_block(main(f)))[0]
# strategy: a single row
rows=[m.start() for m in re.finditer(r'<tr data-slot=context-menu-trigger',out['p-strategy'])]
p=out['p-strategy'];out['p-strategy']=p[:rows[1]]+p[p.find('</tbody>',rows[-1]):]
# activity: first day section
a=out['p-activity'];secs=[m.start() for m in re.finditer(r'<section style="content-visibility:auto',a)]
out['p-activity']=a[:secs[1]]+a[tag_end(a,secs[-1]):]
# library: one card, the filter card keeps its first column and first pill
l=out['p-library'];cards=[m.start() for m in re.finditer(r'<div class="flex min-w-0 flex-col \*:min-h-0',l)]
l=l[:cards[1]]+l[tag_end(l,cards[-1]):]
cols=[l.rfind('<div',0,m.start()) for m in re.finditer(r'data-testid="shop google ad filters column',l)]
l=l[:cols[1]]+l[tag_end(l,cols[-1]):]
pills=[m.start() for m in re.finditer(r'<span class="relative inline-flex shrink-0">',l)]
l=l[:pills[1]]+l[tag_end(l,pills[-1]):]
dr=start_of(l,'<div style="display:none">')
l=re.sub(r'<div style="display:none">[\s\S]*?</div><div role=status[^>]*>[\s\S]*?</div>','',l)
out['p-library']=l
# compare: ranking keeps a coloured row and a plain row
c=out['p-compare'];lis=[m.start() for m in re.finditer(r'<li class="relative grid grid-cols-\[1\.5rem_auto',c)]
ole=c.find('</ol>',lis[-1]);out['p-compare']=c[:lis[0]]+c[lis[0]:lis[1]]+c[lis[5]:lis[6]]+c[ole:]
# calendar: an empty day, a day with rows, today
out['p-calendar']=cells_keep(out['p-calendar'],['30,','1,','10,'])
for key in out:out[key]=clean(out[key])
html=''.join('<template data-st="%s">%s</template>'%(k,v) for k,v in out.items())
open('/app/public/tt-parts/st.html','w').write(html)
for k,v in out.items():print(k,len(v))

# ---------- styles: rules the workspace lacks, plus the theme values they read ----------
import subprocess
css=subprocess.run(['python3','/app/.ref/tools/cssdiff.py']+[R+f+'.html' for f in ['home','activity','library','compare1','calendar']],capture_output=True,text=True,cwd='/app').stdout
css='\n'.join(x for x in css.split('\n') if not x.startswith('@layer base{h1{'))
ws=open('/app/public/workspace.html').read()
for f in ['fdc10af2f55f7b6b','d56001424cd7c7e3','8a0fc0a2def3bf08']:ws+=open('/app/public/tt-img/'+f+'.css').read()
have=set(re.findall(r'(--[\w-]+)\s*:',ws))
src=''.join(''.join(re.findall(r'<style[^>]*>([\s\S]*?)</style>',open(R+f+'.html').read())) for f in ['library','home','compare1','calendar','activity'])
need=set(re.findall(r'var\((--[\w-]+)',css+''.join(out.values())))-have
need={v for v in need if not v.startswith('--tw-') and not v.startswith('--sf-')}
decl={}
for m in re.finditer(r'([^{}]+)\{([^{}]*)\}',src):
    sel=m.group(1).strip()
    if sel not in (':root',':root,:host','.dark',':root.dark','html.dark',':where(.dark)',':root:where(.dark)'):continue
    key='dark' if 'dark' in sel else 'root'
    for dd in m.group(2).split(';'):
        if ':' in dd:
            k,v=dd.split(':',1);k=k.strip()
            if k in need:decl.setdefault(key,{})[k]=v.strip()
vc=':root{'+';'.join(k+':'+v for k,v in decl.get('root',{}).items())+'}.dark{'+';'.join(k+':'+v for k,v in decl.get('dark',{}).items())+'}'
open('/app/public/tt-st.css','w').write('/* Strategist: styles of the provided Brandtracker components missing from the workspace sheet. */\n'+vc+'\n'+css)
print('css',len(css),'vars',decl,'unresolved',sorted(need-set(decl.get('root',{}))))