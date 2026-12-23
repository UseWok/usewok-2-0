import re,json,sys
sys.path.insert(0,'/app/.ref/tools')
import tr
tr.MP='/app/.ref/tools/tr_manual.json'
man=json.load(open(tr.MP)) if __import__('os').path.exists(tr.MP) else {}
tr.MANN={tr.norm(k):v for k,v in man.items()}
GIF='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
# The Integrations window of the reference, with UseWok's own content.
COPY={
 "Connectées":"Connected",
 "Ce qui est connecté à votre espace aujourd’hui.":"What is connected to your workspace today.",
 "Instagram":"Publishing platforms",
 "Enregistrez des publications en envoyant un message à @trendtrack_io_bot. Elles arrivent dans le dossier choisi ici.":"Where your AI team publishes: your blog, Medium, Substack, LinkedIn and more. Every publication is tracked in the Strategist.",
 "Connecter":"Open",
 "Programme créateurs":"Referral program",
 "Vos liens de suivi Trendtrack et ce qu’ils rapportent, via FirstPromoter.":"Your invitation link and the discounts it earns for you and the people you invite.",
 "Tout voir":"See all",
 "Bientôt disponibles":"Coming soon",
 "Pas encore connectables. Voici ce qu’on branche ensuite.":"Not connectable yet. Here is what we connect next.",
 "Telegram":"Telegram",
 "Recevez votre radar quotidien et vos alertes de tracker en message privé, et enregistrez une ad en la transférant au bot.":"Get your daily AI visibility digest and your alerts in a private message.",
 "Slack":"Slack",
 "Publiez les alertes de tracker dans un canal : nouvelles créas, ads en forte croissance et changements de prix sur les marques que vous suivez.":"Post alerts in a channel: new AI citations, prompts won or lost and competitors overtaking you.",
 "Discord":"Discord",
 "Les mêmes alertes, pour les équipes et les communautés qui vivent sur Discord plutôt que sur Slack.":"The same alerts, for teams and communities that live on Discord rather than Slack.",
 "Notion":"Notion",
 "Envoyez les briefs concurrents et les résumés de tracker dans une base Notion que votre équipe lit déjà.":"Send content briefs and visibility reports to a Notion database your team already reads.",
 "Google Sheets":"Google Sheets",
 "Gardez une recherche d’ads ou un dossier de favoris dans une feuille qui se met à jour toute seule.":"Keep your prompts, presence and citations in a sheet that updates itself.",
 "Bientôt":"Soon",
 "Paramètres : Intégrations":"Settings: Integrations",
}
for k,v in COPY.items():tr.MANN[tr.norm(k)]=v
h=open('/app/.ref/set3/int1.1.html',encoding='utf-8').read()
i=h.find('data-slot="dialog-content"');a=h.rfind('<div',0,i);h=h[a:]
h=re.sub(r'_r_([0-9a-z]+)_',lambda m:'_r_in'+m.group(1)+'_',h)
h=re.sub(r'var\(--sf-img-\d+\)','none',h)
h=re.sub(r'(<img\b[^>]*?\bsrc=")[^"]*"',r'\1'+GIF+'"',h)
h=h.replace('data-open=""','').replace(' data-nested=""','')
depth=0;end=None
for m in re.finditer(r'<(/?)div\b',h):
    depth+=-1 if m.group(1) else 1
    if depth==0:end=h.find('>',m.end())+1;break
h=h[:end]
h=h.replace('src="'+GIF+'"','src="/favicon-usewok.png?v=1"')
for key,act in (('settings integrations instagram','publishing'),('settings integrations creator','referral')):
    i=h.find('data-testid="%s"'%key);j=h.find('<button ',i)
    print(key,i,j,len(h))
    if i<0 or j<0:continue
    h=h[:j]+'<button data-tt-int="%s" '%act+h[j+8:]
missing=set();h=tr.translate(h,missing)
open('/app/.ref/set3/out/integrations.html','w').write(h)
print(len(h));print('\n'.join(sorted(missing)))