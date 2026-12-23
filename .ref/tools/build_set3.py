import re,json,sys
sys.path.insert(0,'/app/.ref/tools')
import tr
tr.MP='/app/.ref/tools/tr_manual.json'
PANES={'profile':'profile.1','appearance':'appearance.1','security':'security.1','general':'general.1','usage':'usage.1','billing':'billing.1'}
GIF='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
def prep(name,h):
    i=h.find('data-slot="dialog-content"');a=h.rfind('<div',0,i)
    h=h[a:]
    h=re.sub(r'_r_([0-9a-z]+)_',lambda m:'_r_'+name[:2]+m.group(1)+'_',h)
    h=re.sub(r'var\(--sf-img-\d+\)','none',h)
    h=re.sub(r'(<img\b[^>]*?\bsrc=")data:image/(?:png|jpe?g|webp|gif)[^"]{200,}"',r'\1'+GIF+'"',h)
    h=h.replace('data-open=""','').replace(' data-nested=""','')
    return h
missing=set();out={}
for k,f in PANES.items():
    h=prep(k,open('.ref/set3/%s.html'%f).read())
    # cut trailing content after the dialog element: balance divs
    depth=0;end=None
    for m in re.finditer(r'<(/?)div\b',h):
        depth+=-1 if m.group(1) else 1
        if depth==0:end=h.find('>',m.end())+1;break
    h=h[:end]
    out[k]=tr.translate(h,missing)
json.dump(out,open('/tmp/t/dialogs.json','w'))
print(len(missing));print('\n'.join(sorted(missing)))
