# Replaces the workspace "Choose a plan" window with the updated reference capture (.ref/up2/up_dark.html),
# keeping the workspace's own content: the promotion hero and the Enterprise offer.
# usage: python3 .ref/tools/build_up2.py
import re
PAGE = '/app/public/static-pages/workspace.html'
REF = '/app/.ref/up2/up_dark.html'
src = open(PAGE, encoding='utf-8').read()
ref = open(REF, encoding='utf-8').read()

i = src.find('data-testid="workspace upgrade dialog"')
s = src.rfind('<', 0, i)
END = 'Close</span></button></div>'
e = src.find(END, s) + len(END)
old = src[s:e]

# the promotion hero shown while an admin promotion runs
h0 = old.find('<section class="bf-poster')
hero = ''
if h0 != -1:
    h1 = old.find('</section>', h0) + len('</section>')
    hero = old[h0:h1]

new = ref.replace('<div data-open id=', '<div data-open data-tt-ref2 id=', 1)
if 'data-tt-ref2' not in new:
    new = new.replace('role="dialog"', 'data-tt-ref2 role="dialog"', 1)
new = new.replace('data-testid="workspace upgrade">', 'data-testid="workspace upgrade">' + hero, 1)

# Enterprise offer, as the workspace sells it
a = new.find('data-testid="billing plan agency"')
card = new[a:]
card = card.replace('>Agency</span>', '>Enterprise</span>', 1)
card = re.sub(r'<a href="[^"]*"( data-slot="button")', r'<a href="#" data-tt-contact\1', card, count=1)
for was, now in [
    ('Unlimited seats and product usage', 'Unlimited seats'),
    ('Custom API contract for high-volume data needs', 'Multiple brands &amp; projects'),
    ('A Slack channel with your account manager', 'Dedicated Slack channel with the founder'),
    ('Built around your needs. If you need it, we build it', 'Custom agents &amp; workflows'),
]:
    card = card.replace(was, now, 1)
new = new[:a] + card

out = src[:s] + new + src[e:]
open(PAGE, 'w', encoding='utf-8').write(out)
print('replaced', len(old), '->', len(new), 'hero', len(hero))