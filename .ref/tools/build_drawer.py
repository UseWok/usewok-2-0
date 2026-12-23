import re,sys,html as H
# Builds public/tt-parts/st-drawer.html (content drawer templates) and public/tt-st-drawer.css
# from the saved reference pages in /tmp/ref (f1: drawer, f5: folders panel and folder picker).
sys.path.insert(0,'/app/.ref/tools');from cssdiff import parse
sys.path.insert(0,'/tmp/ref');from lib import elem
GIF='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
f1=open('/tmp/ref/f1.html',encoding='utf8',errors='ignore').read()
f5=open('/tmp/ref/f5.html',encoding='utf8',errors='ignore').read()

def clean(s):
    s=re.sub(r'\s(srcset|sizes)=("[^"]*"|[^\s>]+)','',s)
    s=re.sub(r'\ssrc=("[^"]*"|\'[^\']*\'|[^\s>]+)',' src="'+GIF+'"',s)
    s=re.sub(r'\sstyle="[^"]*--sf-img[^"]*"','',s)
    s=re.sub(r'\s(id|aria-controls|aria-labelledby|aria-describedby|for|data-id|data-board-id|data-reveal|data-card-media-url|data-base-ui-[\w-]+)=("[^"]*"|\'[^\']*\'|[^\s>]+)','',s)
    s=re.sub(r'\s(data-base-ui-[\w-]+|data-base-ui-inert)(?=[\s>])','',s)
    s=re.sub(r'\shref=("[^"]*"|[^\s>]+)',' href="#"',s)
    s=s.replace(' sf-hidden','').replace('sf-hidden ','')
    return s

def drop(s,marker):
    i=s.find(marker)
    if i<0:return s
    st=s.rfind('<',0,i);e=elem(s,st);return s.replace(e,'',1)

TR=[('Précédent, Premier de la liste','Previous'),('Fermer le sélecteur de dossier','Close folder picker'),('Enregistrer dans un dossier','Save to folder'),
    ('Onglets de la fiche TikTok','Content tabs'),('Donnée non disponible','Not available'),('Copier le lien','Copy link'),('Plus de détails','More details'),
    ('Analyse TikTok','Open page'),('Télécharger','Download'),('Rechercher…','Search folders…'),('Enregistrer','Save'),('Suivant','Next'),('Fermer','Close'),
    ('Copier','Copy'),('Nouveau','New'),('Récents','Folders'),('aria-label=Détails','aria-label=Details')]
def tr(s):
    for a,b in TR:s=s.replace(a,b)
    return s

# backdrop + drawer
B1=f1.find('<body');B5=f5.find('<body')
i=f1.find('data-slot=dialog-backdrop',B1);back=elem(f1,f1.rfind('<',0,i))
i=f1.find('data-testid="tiktok drawer"',B1);drawer=elem(f1,f1.rfind('<',0,i))
for m in ['data-slot=video-duration-tag','data-testid="unified card media watched"','data-testid="unified card play control"']:drawer=drop(drawer,m)
# the rail keeps the avatar only
rail=elem(drawer,drawer.rfind('<',0,drawer.find('data-testid="unified card tiktok rail"')))
av=elem(rail,rail.find('<span class="relative mb-1">'))
av2=drop(av,'bg-brand-tiktok-red')
open_tag=rail[:rail.find('>')+1]
drawer=drawer.replace(rail,open_tag+av2+'</div>')
# the facts list keeps one row: rows are built from it
drawer=clean(drawer);back=clean(back)
# folders panel and picker
i=f5.find('data-testid="drawer boards panel"',B5);boards=clean(elem(f5,f5.rfind('<',0,i)))
i=f5.find('data-testid="bookmark board picker"',B5);picker=elem(f5,f5.rfind('<',0,i))
picker=drop(picker,'data-testid="bookmark board picker tags toggle"')
picker=drop(picker,'aria-label="Nouveau sous-dossier"')
picker=drop(picker,'data-testid="bookmark board picker comment"')
picker=clean(picker)
# the empty footer strip left after the tags / comment buttons
picker=re.sub(r'<div class="relative mt-1 flex shrink-0 flex-col gap-1\.5 border-t[^"]*"><div[^>]*>\s*</div></div>','',picker)

out=''.join('<template data-sd="%s">%s</template>\n'%(k,tr(v)) for k,v in [('backdrop',back),('drawer',drawer),('boards',boards),('picker',picker)])
open('/app/public/tt-parts/st-drawer.html','w').write(out)

# styles the workspace does not have yet
def esc(c):return re.sub(r'([^a-zA-Z0-9_-])',r'\\\1',c)
w=open('/app/public/static-pages/workspace.html').read()
ws=''.join(re.findall(r'<style[^>]*>([\s\S]*?)</style>',w))
for f in ['/tt-img/fdc10af2f55f7b6b.css','/tt-img/d56001424cd7c7e3.css','/tt-img/8a0fc0a2def3bf08.css','/tt-st.css','/tt-st-theme.css','/tt-st2.css','/tt-st-pop.css']:ws+=open('/app/public'+f).read()
ref='\n'.join(re.findall(r'<style[^>]*>([\s\S]*?)</style>',f1+f5))
cls=set()
for m in re.finditer(r'class=("([^"]*)"|([^\s>"]+))',out):cls.update(H.unescape(m.group(2) or m.group(3)).split())
toks=set('.'+esc(c) for c in cls if ('.'+esc(c)) not in ws)
tokre=re.compile(r'\.(?:\\.|[a-zA-Z0-9_-])+')
rules=[];seen=set();frames=set()
for pre,sel,body in parse(ref):
    if body is None:continue
    if pre and pre[-1].startswith('@keyframes'):continue
    if not (set(tokre.findall(sel))&toks) and '.drawer-mobile' not in sel:continue
    k=(pre,sel,body)
    if k in seen:continue
    seen.add(k);r=sel+'{'+body+'}'
    for p in reversed(pre):r=p+'{'+r+'}'
    rules.append(r);frames.update(re.findall(r'animation(?:-name)?:[^;}]*?([a-z][\w-]*-in|t-download-arrow)',body))
kf=''.join(m.group(0) for m in re.finditer(r'@keyframes ([\w-]+)\{(?:[^{}]*\{[^}]*\})*\}',ref) if m.group(1) in frames)
root=(':root{--fb-line:color-mix(in oklch,var(--foreground) 10%,transparent);--fb-post:var(--card);--surface-floating-strong:var(--surface-floating-opaque,var(--popover));'
      '--z-index-overlay-raised:90;--ds-leading-body:1.25rem;--brand-tiktok-red:var(--brand,#7c5cff);--color-neutral-900:oklch(20.5% 0 0);'
      '--drawer-scene-height:calc(min(900px,var(--app-dvh,100dvh) - 48px) - 264px)}\n')
open('/app/public/tt-st-drawer.css','w').write('/* Content drawer: utilities of the provided drawer the workspace stylesheet does not carry (generated by .ref/tools/build_drawer.py) */\n'+root+'\n'.join(rules)+'\n'+kf+'\n')
print(len(out),len(rules),sorted(frames))