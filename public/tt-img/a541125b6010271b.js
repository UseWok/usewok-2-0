(function(){
  function q(s,r){return (r||document).querySelector(s);}
  function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}

  // ---------- i18n ----------
  var KEYS=`Home|Explorer|Brandtracker|Trends|Soon|Folders|Academy|More|Extension|Invite a friend|Welcome back,|Search shops…|History|Settings|Upgrade plan|Community roadmap|Referrals & deals|Help|Sign out|Usage|No Look up left|Comes back in|Free|Dark mode|Light mode|Help centre|Replay the tour|What's new|Status|New|Try asking|Competitor check|Market trends|My seed questions|Where do you want to dig?|Shops|Advertisers|Emails|Comma ( , ) or Enter to add|Black Friday|Claim deal|Ends November 30 at midnight|Up to 50% off UseWok|Find your next opportunity among millions of shops|Open Explorer|Analyse any store while you browse|Never lose a reel|Videos to get an unfair advantage|UseWok, inside your AI tools|View all →|Recent|Profile|General|Billing|Account|Workspace|Appearance|Display name|Username|Security|Notifications|Integrations|Members|Payment|Invoices|Danger zone|Close my account|Update|Remove|Close|Choose a plan|Choose plan|Monthly|3 months|Yearly|Most chosen|Contact sales|Let's talk|Included|Not included|Unlimited|New folder|All folders|All saved|No saved items yet|Nothing here yet|Sort by:|Saved date|Title|Products|Ads|Landing pages|Revenue/mo|Visits/mo|Shop|Niche|Rating|Best sellers|Latest activity|Workspace settings|Hide personal information|Demo mode|Billing email|Payment method|No cards on file|No invoices yet|View all invoices|Billing details|Explore brands|billed monthly|You can switch plans at any time.|Unlock Shop analytics|Image search|Type a keyword…|Filter folders...|Search items and comments|Search settings|Days|Hours|Min|Sec|Private|Archived|All|Activity|Image|Connections|Display preferences|Explorer search|Landing Pages`.split('|');
  var T={
fr:`Accueil|Explorer|Brandtracker|Tendances|Bientôt|Dossiers|Académie|Plus|Extension|Inviter un ami|Bon retour,|Rechercher des shops…|Historique|Paramètres|Passer à un plan supérieur|Feuille de route communautaire|Parrainages et offres|Aide|Déconnexion|Utilisation|Plus de Look up|Revient dans|Gratuit|Mode sombre|Mode clair|Centre d'aide|Revoir la visite|Nouveautés|Statut|Nouveau|Essayez de demander|Analyse concurrentielle|Tendances du marché|Mes questions de départ|Où voulez-vous creuser ?|Boutiques|Annonceurs|E-mails|Virgule ( , ) ou Entrée pour ajouter|Black Friday|Profiter de l'offre|Se termine le 30 novembre à minuit|Jusqu'à 50 % de réduction sur UseWok|Trouvez votre prochaine opportunité parmi des millions de boutiques|Ouvrir l'Explorer|Analysez n'importe quelle boutique pendant votre navigation|Ne perdez plus jamais un reel|Des vidéos pour prendre une longueur d'avance|UseWok, dans vos outils IA|Tout voir →|Récent|Profil|Général|Facturation|Compte|Espace de travail|Apparence|Nom affiché|Nom d'utilisateur|Sécurité|Notifications|Intégrations|Membres|Paiement|Factures|Zone de danger|Fermer mon compte|Mettre à jour|Supprimer|Fermer|Choisir un plan|Choisir ce plan|Mensuel|Trimestriel|Annuel|Le plus choisi|Contacter les ventes|Parlons-en|Inclus|Non inclus|Illimité|Nouveau dossier|Tous les dossiers|Tous les éléments|Aucun élément enregistré|Rien ici pour l'instant|Trier par :|Date d'enregistrement|Titre|Produits|Publicités|Pages de destination|CA/mois|Visites/mois|Boutique|Niche|Note|Meilleures ventes|Dernière activité|Paramètres de l'espace|Masquer les informations personnelles|Mode démo|E-mail de facturation|Moyen de paiement|Aucune carte enregistrée|Aucune facture pour l'instant|Voir toutes les factures|Informations de facturation|Explorer les marques|facturé mensuellement|Vous pouvez changer de plan à tout moment.|Débloquer l'analyse des boutiques|Recherche par image|Tapez un mot-clé…|Filtrer les dossiers...|Rechercher des éléments et commentaires|Rechercher dans les paramètres|Jours|Heures|Min|Sec|Privé|Archivé|Tout|Activité|Image|Connexions|Préférences d'affichage|Recherche Explorer|Pages de destination`,
es:`Inicio|Explorador|Brandtracker|Tendencias|Pronto|Carpetas|Academia|Más|Extensión|Invitar a un amigo|Bienvenido de nuevo,|Buscar tiendas…|Historial|Ajustes|Mejorar plan|Hoja de ruta de la comunidad|Referidos y ofertas|Ayuda|Cerrar sesión|Uso|Sin Look up restantes|Vuelve en|Gratis|Modo oscuro|Modo claro|Centro de ayuda|Repetir el recorrido|Novedades|Estado|Nuevo|Prueba a preguntar|Análisis de competencia|Tendencias del mercado|Mis preguntas iniciales|¿Dónde quieres investigar?|Tiendas|Anunciantes|Correos|Coma ( , ) o Intro para añadir|Black Friday|Aprovechar oferta|Termina el 30 de noviembre a medianoche|Hasta un 50 % de descuento en UseWok|Encuentra tu próxima oportunidad entre millones de tiendas|Abrir Explorador|Analiza cualquier tienda mientras navegas|No vuelvas a perder un reel|Vídeos para obtener una ventaja injusta|UseWok, dentro de tus herramientas de IA|Ver todo →|Reciente|Perfil|General|Facturación|Cuenta|Espacio de trabajo|Apariencia|Nombre visible|Nombre de usuario|Seguridad|Notificaciones|Integraciones|Miembros|Pago|Facturas|Zona de peligro|Cerrar mi cuenta|Actualizar|Eliminar|Cerrar|Elige un plan|Elegir plan|Mensual|Trimestral|Anual|El más elegido|Contactar con ventas|Hablemos|Incluido|No incluido|Ilimitado|Nueva carpeta|Todas las carpetas|Todo lo guardado|Aún no hay elementos guardados|Aún no hay nada aquí|Ordenar por:|Fecha de guardado|Título|Productos|Anuncios|Páginas de destino|Ingresos/mes|Visitas/mes|Tienda|Nicho|Valoración|Más vendidos|Última actividad|Ajustes del espacio|Ocultar información personal|Modo demo|Correo de facturación|Método de pago|No hay tarjetas registradas|Aún no hay facturas|Ver todas las facturas|Datos de facturación|Explorar marcas|facturado mensualmente|Puedes cambiar de plan en cualquier momento.|Desbloquear análisis de tiendas|Búsqueda por imagen|Escribe una palabra clave…|Filtrar carpetas...|Buscar elementos y comentarios|Buscar ajustes|Días|Horas|Min|Seg|Privado|Archivado|Todo|Actividad|Imagen|Conexiones|Preferencias de visualización|Búsqueda del Explorador|Páginas de destino`,
pt:`Início|Explorador|Brandtracker|Tendências|Em breve|Pastas|Academia|Mais|Extensão|Convidar um amigo|Bem-vindo de volta,|Pesquisar lojas…|Histórico|Definições|Atualizar plano|Roteiro da comunidade|Indicações e ofertas|Ajuda|Terminar sessão|Utilização|Sem Look up restantes|Volta em|Grátis|Modo escuro|Modo claro|Central de ajuda|Repetir o tour|Novidades|Estado|Novo|Experimente perguntar|Análise da concorrência|Tendências de mercado|As minhas perguntas iniciais|Onde quer investigar?|Lojas|Anunciantes|E-mails|Vírgula ( , ) ou Enter para adicionar|Black Friday|Aproveitar oferta|Termina a 30 de novembro à meia-noite|Até 50% de desconto no UseWok|Encontre a sua próxima oportunidade entre milhões de lojas|Abrir Explorador|Analise qualquer loja enquanto navega|Nunca perca um reel|Vídeos para ganhar uma vantagem injusta|UseWok, nas suas ferramentas de IA|Ver tudo →|Recente|Perfil|Geral|Faturação|Conta|Espaço de trabalho|Aparência|Nome de exibição|Nome de utilizador|Segurança|Notificações|Integrações|Membros|Pagamento|Faturas|Zona de perigo|Encerrar a minha conta|Atualizar|Remover|Fechar|Escolha um plano|Escolher plano|Mensal|Trimestral|Anual|O mais escolhido|Contactar vendas|Vamos conversar|Incluído|Não incluído|Ilimitado|Nova pasta|Todas as pastas|Todos os guardados|Ainda sem itens guardados|Ainda não há nada aqui|Ordenar por:|Data de gravação|Título|Produtos|Anúncios|Landing pages|Receita/mês|Visitas/mês|Loja|Nicho|Avaliação|Mais vendidos|Atividade recente|Definições do espaço|Ocultar informações pessoais|Modo demo|E-mail de faturação|Método de pagamento|Nenhum cartão registado|Ainda sem faturas|Ver todas as faturas|Dados de faturação|Explorar marcas|faturado mensalmente|Pode mudar de plano a qualquer momento.|Desbloquear análise de lojas|Pesquisa por imagem|Escreva uma palavra-chave…|Filtrar pastas...|Pesquisar itens e comentários|Pesquisar definições|Dias|Horas|Min|Seg|Privado|Arquivado|Tudo|Atividade|Imagem|Ligações|Preferências de exibição|Pesquisa do Explorador|Landing pages`,
de:`Startseite|Explorer|Brandtracker|Trends|Bald|Ordner|Akademie|Mehr|Erweiterung|Freund einladen|Willkommen zurück,|Shops suchen…|Verlauf|Einstellungen|Plan upgraden|Community-Roadmap|Empfehlungen & Angebote|Hilfe|Abmelden|Nutzung|Keine Look ups mehr|Wieder verfügbar in|Kostenlos|Dunkelmodus|Hellmodus|Hilfecenter|Tour wiederholen|Neuigkeiten|Status|Neu|Frag zum Beispiel|Wettbewerbsanalyse|Markttrends|Meine Startfragen|Wo möchtest du graben?|Shops|Werbetreibende|E-Mails|Komma ( , ) oder Enter zum Hinzufügen|Black Friday|Angebot sichern|Endet am 30. November um Mitternacht|Bis zu 50 % Rabatt auf UseWok|Finde deine nächste Chance unter Millionen von Shops|Explorer öffnen|Analysiere jeden Shop beim Surfen|Verpasse nie wieder ein Reel|Videos für einen unfairen Vorteil|UseWok in deinen KI-Tools|Alle ansehen →|Zuletzt|Profil|Allgemein|Abrechnung|Konto|Arbeitsbereich|Darstellung|Anzeigename|Benutzername|Sicherheit|Benachrichtigungen|Integrationen|Mitglieder|Zahlung|Rechnungen|Gefahrenzone|Mein Konto schließen|Aktualisieren|Entfernen|Schließen|Wähle einen Plan|Plan wählen|Monatlich|Vierteljährlich|Jährlich|Am beliebtesten|Vertrieb kontaktieren|Lass uns reden|Inklusive|Nicht enthalten|Unbegrenzt|Neuer Ordner|Alle Ordner|Alle gespeicherten|Noch keine gespeicherten Elemente|Hier ist noch nichts|Sortieren nach:|Speicherdatum|Titel|Produkte|Anzeigen|Landingpages|Umsatz/Monat|Besuche/Monat|Shop|Nische|Bewertung|Bestseller|Letzte Aktivität|Arbeitsbereich-Einstellungen|Persönliche Daten ausblenden|Demomodus|Rechnungs-E-Mail|Zahlungsmethode|Keine Karten hinterlegt|Noch keine Rechnungen|Alle Rechnungen ansehen|Rechnungsdaten|Marken entdecken|monatlich abgerechnet|Du kannst den Plan jederzeit wechseln.|Shop-Analysen freischalten|Bildsuche|Stichwort eingeben…|Ordner filtern...|Elemente und Kommentare suchen|Einstellungen suchen|Tage|Stunden|Min|Sek|Privat|Archiviert|Alle|Aktivität|Bild|Verbindungen|Anzeigeeinstellungen|Explorer-Suche|Landingpages`,
nl:`Home|Verkenner|Brandtracker|Trends|Binnenkort|Mappen|Academy|Meer|Extensie|Nodig een vriend uit|Welkom terug,|Shops zoeken…|Geschiedenis|Instellingen|Plan upgraden|Community-roadmap|Verwijzingen & deals|Help|Uitloggen|Gebruik|Geen Look ups meer|Komt terug over|Gratis|Donkere modus|Lichte modus|Helpcentrum|Rondleiding opnieuw|Wat is er nieuw|Status|Nieuw|Probeer te vragen|Concurrentiecheck|Markttrends|Mijn startvragen|Waar wil je in duiken?|Shops|Adverteerders|E-mails|Komma ( , ) of Enter om toe te voegen|Black Friday|Deal claimen|Eindigt op 30 november om middernacht|Tot 50% korting op UseWok|Vind je volgende kans tussen miljoenen shops|Verkenner openen|Analyseer elke winkel terwijl je surft|Mis nooit meer een reel|Video's voor een oneerlijk voordeel|UseWok, in je AI-tools|Alles bekijken →|Recent|Profiel|Algemeen|Facturering|Account|Werkruimte|Weergave|Weergavenaam|Gebruikersnaam|Beveiliging|Meldingen|Integraties|Leden|Betaling|Facturen|Gevarenzone|Mijn account sluiten|Bijwerken|Verwijderen|Sluiten|Kies een plan|Plan kiezen|Maandelijks|Per kwartaal|Jaarlijks|Meest gekozen|Contact met sales|Laten we praten|Inbegrepen|Niet inbegrepen|Onbeperkt|Nieuwe map|Alle mappen|Alles opgeslagen|Nog geen opgeslagen items|Hier is nog niets|Sorteren op:|Opslagdatum|Titel|Producten|Advertenties|Landingspagina's|Omzet/mnd|Bezoeken/mnd|Shop|Niche|Beoordeling|Bestsellers|Laatste activiteit|Werkruimte-instellingen|Persoonlijke gegevens verbergen|Demomodus|Factuur-e-mail|Betaalmethode|Geen kaarten opgeslagen|Nog geen facturen|Alle facturen bekijken|Factuurgegevens|Merken verkennen|maandelijks gefactureerd|Je kunt op elk moment van plan wisselen.|Shopanalyse ontgrendelen|Zoeken op afbeelding|Typ een trefwoord…|Mappen filteren...|Items en reacties zoeken|Instellingen zoeken|Dagen|Uren|Min|Sec|Privé|Gearchiveerd|Alles|Activiteit|Afbeelding|Koppelingen|Weergavevoorkeuren|Verkenner-zoekopdracht|Landingspagina's`,
it:`Home|Esplora|Brandtracker|Tendenze|Presto|Cartelle|Academy|Altro|Estensione|Invita un amico|Bentornato,|Cerca negozi…|Cronologia|Impostazioni|Passa a un piano superiore|Roadmap della community|Referral e offerte|Aiuto|Esci|Utilizzo|Nessun Look up rimasto|Torna tra|Gratis|Modalità scura|Modalità chiara|Centro assistenza|Rivedi il tour|Novità|Stato|Nuovo|Prova a chiedere|Analisi dei concorrenti|Tendenze di mercato|Le mie domande iniziali|Dove vuoi scavare?|Negozi|Inserzionisti|Email|Virgola ( , ) o Invio per aggiungere|Black Friday|Approfitta dell'offerta|Termina il 30 novembre a mezzanotte|Fino al 50% di sconto su UseWok|Trova la tua prossima opportunità tra milioni di negozi|Apri Esplora|Analizza qualsiasi negozio mentre navighi|Non perdere mai più un reel|Video per un vantaggio sleale|UseWok, nei tuoi strumenti IA|Vedi tutto →|Recenti|Profilo|Generale|Fatturazione|Account|Spazio di lavoro|Aspetto|Nome visualizzato|Nome utente|Sicurezza|Notifiche|Integrazioni|Membri|Pagamento|Fatture|Zona pericolosa|Chiudi il mio account|Aggiorna|Rimuovi|Chiudi|Scegli un piano|Scegli piano|Mensile|Trimestrale|Annuale|Il più scelto|Contatta le vendite|Parliamone|Incluso|Non incluso|Illimitato|Nuova cartella|Tutte le cartelle|Tutti i salvati|Nessun elemento salvato|Ancora niente qui|Ordina per:|Data di salvataggio|Titolo|Prodotti|Annunci|Landing page|Fatturato/mese|Visite/mese|Negozio|Nicchia|Valutazione|Più venduti|Ultima attività|Impostazioni spazio|Nascondi informazioni personali|Modalità demo|Email di fatturazione|Metodo di pagamento|Nessuna carta salvata|Ancora nessuna fattura|Vedi tutte le fatture|Dati di fatturazione|Esplora i brand|fatturato mensilmente|Puoi cambiare piano in qualsiasi momento.|Sblocca l'analisi dei negozi|Ricerca per immagine|Digita una parola chiave…|Filtra cartelle...|Cerca elementi e commenti|Cerca impostazioni|Giorni|Ore|Min|Sec|Privato|Archiviato|Tutto|Attività|Immagine|Connessioni|Preferenze di visualizzazione|Ricerca Esplora|Landing page`,
zh:`首页|探索|品牌追踪|趋势|即将推出|文件夹|学院|更多|扩展程序|邀请好友|欢迎回来，|搜索店铺…|历史记录|设置|升级套餐|社区路线图|推荐与优惠|帮助|退出登录|用量|Look up 已用完|恢复时间|免费|深色模式|浅色模式|帮助中心|重新观看导览|新功能|状态|新|试着问问|竞品分析|市场趋势|我的种子问题|你想深入哪里？|店铺|广告主|邮件|按逗号 ( , ) 或回车添加|黑色星期五|领取优惠|11月30日午夜结束|UseWok 最高享五折|在数百万家店铺中发现你的下一个机会|打开探索|浏览时分析任意店铺|再也不错过任何短视频|助你领先一步的视频|UseWok，融入你的 AI 工具|查看全部 →|最近|个人资料|通用|账单|账户|工作区|外观|显示名称|用户名|安全|通知|集成|成员|付款|发票|危险区域|注销我的账户|更新|移除|关闭|选择套餐|选择此套餐|按月|按季|按年|最受欢迎|联系销售|聊聊吧|已包含|不包含|无限|新建文件夹|所有文件夹|全部收藏|暂无收藏内容|这里还没有内容|排序方式：|收藏日期|标题|产品|广告|落地页|月收入|月访问量|店铺|细分市场|评分|畅销品|最新动态|工作区设置|隐藏个人信息|演示模式|账单邮箱|付款方式|暂无绑定的卡|暂无发票|查看所有发票|账单信息|探索品牌|按月计费|你可以随时切换套餐。|解锁店铺分析|以图搜索|输入关键词…|筛选文件夹...|搜索内容和评论|搜索设置|天|小时|分|秒|私密|已归档|全部|动态|图片|连接|显示偏好|探索搜索|落地页`};
  var D={};Object.keys(T).forEach(function(l){var a=T[l].split('|'),m={};KEYS.forEach(function(k,i){m[k]=a[i];});D[l]=m;});
  var KSET={};KEYS.forEach(function(k){KSET[k]=1;});
  window.ttI18n=function(x){for(var l in x){if(D[l])for(var k in x[l]){D[l][k]=x[l][k];KSET[k]=1;}}if(document.body)walk(document.body);};
  var LANGS=[['en','English','en-US'],['fr','Français','fr-FR'],['es','Español','es-ES'],['pt','Português','pt-PT'],['de','Deutsch','de-DE'],['nl','Nederlands','nl-NL'],['it','Italiano','it-IT'],['zh','简体中文','zh-CN']];
  var cur='en';try{var savedL=localStorage.getItem('tt-lang');if(savedL&&D[savedL])cur=savedL;}catch(e){}
  var REC=new WeakMap();
  function tx(key){return cur==='en'||!D[cur][key]?key:D[cur][key];}
  function trNode(n){
    var raw=n.nodeValue,r=REC.get(n),en=(r&&raw===r.out)?r.en:raw,key=en.trim();
    if(!key)return;if(cur!=='en'&&!(KSET[key]&&D[cur][key])&&window.ttAutoTr)ttAutoTr(key,n,cur);
    if(!KSET[key])return;var out=en.replace(key,tx(key));
    REC.set(n,{en:en,out:out});if(raw!==out)n.nodeValue=out;
  }
  window.ttEnText=function(n){var r=REC.get(n);return r&&n.nodeValue===r.out?r.en:n.nodeValue;};
  function trEl(el){
    var ph=el.getAttribute('placeholder');if(ph==null)return;
    var en=(el.__ttPh&&ph===el.__ttPh.out)?el.__ttPh.en:ph,pk=en.trim();if(pk&&cur!=='en'&&!(KSET[pk]&&D[cur][pk])&&window.ttAutoTr)ttAutoTr(pk,el,cur);if(!KSET[pk])return;
    var out=tx(en.trim());el.__ttPh={en:en,out:out};if(ph!==out)el.setAttribute('placeholder',out);
  }
  function walk(root){
    if(root.nodeType===3){trNode(root);return;}
    if(root.nodeType!==1||root.tagName==='SCRIPT'||root.tagName==='STYLE')return;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentNode&&n.parentNode.tagName;return p==='SCRIPT'||p==='STYLE'?2:1;}});var n;
    while((n=w.nextNode()))trNode(n);
    if(root.hasAttribute&&root.hasAttribute('placeholder'))trEl(root);
    qa('[placeholder]',root).forEach(trEl);
  }
  window.ttEn=function(el){var s='';var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);var n;
    while((n=w.nextNode())){var r=REC.get(n);s+=(r&&n.nodeValue===r.out)?r.en:n.nodeValue;}return s;};
  var mo=new MutationObserver(function(list){list.forEach(function(m){
    if(m.type==='characterData')trNode(m.target);
    else if(m.type==='attributes')trEl(m.target);
    else m.addedNodes.forEach(walk);});});

  function applyLang(){
    var L=LANGS.filter(function(l){return l[0]===cur;})[0];
    document.documentElement.lang=cur==='zh'?'zh-CN':cur;window.ttLangTag=L[2];window.ttLangCode=cur;
    walk(document.body);
    if(langItem){var lab=q('.flex-1.truncate',langItem);if(lab)lab.textContent=L[1];langItem.setAttribute('aria-label','Language: '+L[1]);
      var fl=q('span[aria-hidden="true"]',langItem);if(fl)fl.innerHTML=FLAG[cur];}
    if(langSub)qa('[data-tt-lang]',langSub).forEach(function(n){var active=n.getAttribute('data-tt-lang')===cur;n.toggleAttribute('data-tt-cur',active);if(active)n.setAttribute('aria-current','true');else n.removeAttribute('aria-current');});
  }

  // ---------- flags ----------
  function sv(b){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="shrink-0 absolute inset-0 size-full">'+b+'</svg>';}
  function v3(a,b,c){return sv('<rect width="8" height="24" fill="'+a+'"/><rect x="8" width="8" height="24" fill="'+b+'"/><rect x="16" width="8" height="24" fill="'+c+'"/>');}
  function h3(a,b,c,m){m=m||8;return sv('<rect width="24" height="'+(12-m/2)+'" fill="'+a+'"/><rect y="'+(12-m/2)+'" width="24" height="'+m+'" fill="'+b+'"/><rect y="'+(12+m/2)+'" width="24" height="'+(12-m/2)+'" fill="'+c+'"/>');}
  var langItem=q('[data-testid="account menu language"]');
  var FLAG={
    en:langItem?(q('span[aria-hidden="true"]',langItem)||{}).innerHTML:'',
    fr:v3('#0052B4','#F0F0F0','#D80027'),
    es:h3('#D80027','#FFDA44','#D80027',12),
    pt:sv('<rect width="24" height="24" fill="#D80027"/><rect width="9.6" height="24" fill="#6DA544"/><circle cx="9.6" cy="12" r="4.2" fill="#FFDA44"/><circle cx="9.6" cy="12" r="2.6" fill="#D80027"/><rect x="8.4" y="10.6" width="2.4" height="2.8" rx=".6" fill="#F0F0F0"/>'),
    de:h3('#000000','#D80027','#FFDA44'),
    nl:h3('#A2001D','#F0F0F0','#0052B4'),
    it:v3('#6DA544','#F0F0F0','#D80027'),
    zh:sv('<rect width="24" height="24" fill="#D80027"/><polygon fill="#FFDA44" points="7.5,3.6 8.6,6.9 12,6.9 9.3,8.9 10.3,12.2 7.5,10.2 4.7,12.2 5.7,8.9 3,6.9 6.4,6.9"/><circle cx="13.6" cy="4.2" r="1" fill="#FFDA44"/><circle cx="15.6" cy="7.2" r="1" fill="#FFDA44"/><circle cx="15.6" cy="10.6" r="1" fill="#FFDA44"/><circle cx="13.6" cy="13.4" r="1" fill="#FFDA44"/>')
  };

  // ---------- account menu: hover, language, sign out ----------
  var accP=document.getElementById('tt-portal-account');var menu=q('[data-testid="account menu"]',accP);
  var base=q('[data-testid="account menu settings"]',accP);
  var HOV='[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"]';
  document.addEventListener('mouseover',function(e){
    var it=e.target.closest&&e.target.closest(HOV);
    qa('[data-tt-hov]').forEach(function(m){if(m!==it){m.removeAttribute('data-tt-hov');if(!m.hasAttribute('data-tt-keep'))m.removeAttribute('data-highlighted');}});
    if(it&&!it.hasAttribute('data-tt-hov')){it.setAttribute('data-tt-hov','');it.setAttribute('data-highlighted','');}
  },true);
  function keep(trigger,sub){if(!trigger||!sub)return;new MutationObserver(function(){
    if(sub.hasAttribute('data-on')){trigger.setAttribute('data-tt-keep','');trigger.setAttribute('data-highlighted','');}
    else{trigger.removeAttribute('data-tt-keep');if(!trigger.hasAttribute('data-tt-hov'))trigger.removeAttribute('data-highlighted');}}).observe(sub,{attributes:true,attributeFilter:['data-on']});}
  var helpItem=q('[data-testid="account menu help"]',accP);keep(helpItem,document.getElementById('tt-help-sub'));

  var langSub=null;
  if(menu&&base&&langItem){
    langSub=document.createElement('div');langSub.id='tt-lang-sub';langSub.className='tt-sub';
    var m2=menu.cloneNode(false);m2.removeAttribute('id');m2.removeAttribute('data-testid');m2.style.width='220px';m2.style.maxHeight='none';langSub.appendChild(m2);
    var flagTpl=q('span[aria-hidden="true"]',langItem);
    LANGS.forEach(function(L){
      var n=base.cloneNode(true);n.removeAttribute('id');n.removeAttribute('data-testid');n.setAttribute('data-tt-lang',L[0]);
      var ic=q('span',n);if(ic&&flagTpl){var f=flagTpl.cloneNode(false);f.innerHTML=FLAG[L[0]];ic.innerHTML='';ic.appendChild(f);ic.classList.remove('opacity-80');}
      var lab=q('.flex-1.truncate',n);if(lab)lab.textContent=L[1];
      n.insertAdjacentHTML('beforeend','<svg data-tt-check xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 18 18" aria-hidden="true" class="size-3.5"><polyline points="2.75 9.25 6.75 14.25 15.25 3.75" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></polyline></svg>');
      n.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();hideLang(true);langItem.focus();if(cur===L[0])return;
        cur=L[0];try{localStorage.setItem('tt-lang',cur);}catch(x){}applyLang();if(window.ttLangUrl)ttLangUrl();
        if(window.ttWsLoad&&window.ttAutoTrIdle)ttWsLoad(Promise.resolve().then(function(){return ttAutoTrIdle();}));});
      m2.appendChild(n);});
    accP.appendChild(langSub);keep(langItem,langSub);
    var lt;
    m2.id='tt-language-menu';langItem.setAttribute('aria-controls',m2.id);langItem.setAttribute('aria-expanded','false');
    var showLang=function(){clearTimeout(lt);if(langSub.hasAttribute('data-on'))return;document.dispatchEvent(new CustomEvent('tt-account-submenu',{detail:langSub}));var mr=menu.getBoundingClientRect(),hr=langItem.getBoundingClientRect();langSub.setAttribute('data-on','');
      var sh=m2.offsetHeight;langSub.style.left=(mr.right-6)+'px';langSub.style.top=Math.max(8,Math.min(hr.bottom+6-sh,window.innerHeight-8-sh))+'px';langItem.setAttribute('aria-expanded','true');};
    var hideLang=function(now){clearTimeout(lt);var close=function(){langSub.removeAttribute('data-on');langItem.setAttribute('aria-expanded','false');};if(now===true)close();else lt=setTimeout(close,160);};
    document.addEventListener('tt-account-submenu',function(e){if(e.detail!==langSub)hideLang(true);});
    langItem.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')showLang();});langItem.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')hideLang();});
    langItem.addEventListener('keydown',function(e){if(!['ArrowRight','ArrowDown','Enter',' '].includes(e.key))return;e.preventDefault();e.stopPropagation();showLang();(q('[aria-current=true]',m2)||q('[data-tt-lang]',m2)).focus();});
    m2.addEventListener('keydown',function(e){var opts=qa('[data-tt-lang]',m2),i=opts.indexOf(document.activeElement);
      if(e.key==='Escape'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();hideLang(true);langItem.focus();return;}
      if(e.key==='Enter'||e.key===' '){e.preventDefault();if(i>=0)opts[i].click();langItem.focus();return;}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();opts[(i+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length].focus();}});
    langSub.addEventListener('mouseenter',function(){clearTimeout(lt);});langSub.addEventListener('mouseleave',hideLang);
    langItem.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();langSub.hasAttribute('data-on')?hideLang(true):showLang();});
    qa('[role="menuitem"]',menu).forEach(function(m){if(m!==langItem)m.addEventListener('mouseenter',function(){hideLang(true);});});
    new MutationObserver(function(){if(accP.style.display==='none'){hideLang(true);var hs=document.getElementById('tt-help-sub');if(hs)hs.removeAttribute('data-on');}}).observe(accP,{attributes:true,attributeFilter:['style']});
  }
  document.addEventListener('click',function(e){
    var it=e.target.closest&&e.target.closest('#tt-portal-account [role="menuitem"]');if(!it)return;
    if(/^\s*Sign out/.test(window.ttEn?window.ttEn(it):it.textContent)){e.preventDefault();e.stopPropagation();if(window.ttSignOut)ttSignOut();else location.replace('/');}
  },true);
  // ---------- dark mode item in the account menu ----------
  (function(){var up=q('[data-testid="account menu upgrade plan"]',accP),tog=q('[data-testid="sidebar theme toggle"]');if(!up||!base||!tog)return;
    var MOON='<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',SUN='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
    var n=base.cloneNode(true);n.removeAttribute('id');n.setAttribute('data-testid','account menu theme');
    var ic=q('svg',n);if(ic){ic.setAttribute('viewBox','0 0 24 24');ic.setAttribute('fill','none');ic.setAttribute('stroke','currentColor');ic.setAttribute('stroke-width','2');ic.setAttribute('stroke-linecap','round');ic.setAttribute('stroke-linejoin','round');}
    var lab=q('.flex-1.truncate',n);
    var sync=function(){var dk=document.documentElement.classList.contains('dark');if(ic)ic.innerHTML=dk?SUN:MOON;if(lab){lab.textContent=dk?'Light mode':'Dark mode';}};
    sync();up.parentNode.insertBefore(n,up.nextSibling);
    n.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();tog.click();});
    n.addEventListener('mouseenter',function(){var ls=document.getElementById('tt-lang-sub');if(ls)ls.removeAttribute('data-on');});
    new MutationObserver(function(){sync();if(lab&&lab.firstChild)trNode(lab.firstChild);}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  })();
  // theme label follows the language
  var themeNode=null;
  (function(){if(!accP)return;var w=document.createTreeWalker(accP,NodeFilter.SHOW_TEXT);var n;while((n=w.nextNode())){var v=n.nodeValue.trim();if(v==='Dark mode'||v==='Light mode'){themeNode=n;break;}}})();
  new MutationObserver(function(){if(!themeNode)return;var en=document.documentElement.classList.contains('dark')?'Light mode':'Dark mode';
    themeNode.nodeValue=en;trNode(themeNode);}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});

  // ---------- "More" in the sidebar when space runs out ----------
  var MORE_LI="<li data-slot=sidebar-menu-item data-sidebar=menu-item class=\"group/menu-item relative\"><button data-slot=dropdown-menu-trigger data-sidebar=menu-button data-active=false data-size=lg class=\"peer/menu-button flex items-center justify-center overflow-hidden rounded-md outline-none ring-sidebar-ring transition-[background-color,color,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] focus-visible:ring-2 focus-visible:ring-inset motion-safe:active:scale-[var(--press-scale)] disabled:pointer-events-none disabled:opacity-50 [&amp;>svg]:size-4 [&amp;>svg]:shrink-0 text-sidebar-foreground/70 size-12 sidebar-nav-link\" data-testid=\"workspace nav more\" data-focus-proxy type=button tabindex=0 aria-haspopup=menu aria-expanded=false id=base-ui-_r_1k_><span class=sidebar-nav-zone><span class=\"sidebar-nav-icon flex items-center justify-center\" aria-hidden=true><svg xmlns=http://www.w3.org/2000/svg width=18px height=18px viewBox=\"0 0 18 18\" class=size-4><circle cx=9 cy=9 r=.5 fill=currentColor stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5 data-color=color-2></circle><circle cx=3.25 cy=9 r=.5 stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5 fill=currentColor></circle><circle cx=14.75 cy=9 r=.5 stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5 fill=currentColor></circle></svg></span><span class=\"sidebar-nav-label text-micro font-medium\">More</span></span></button>";
  var boards=q('[data-testid="workspace nav boards"]'),liB=boards&&boards.closest('li');
  var acad=q('[data-testid="workspace nav academy"]'),liA=acad&&acad.closest('li');
  var moreLi=null,moreSub=null;
  if(liB&&menu&&base){
    var tmp=document.createElement('ul');tmp.innerHTML=MORE_LI;moreLi=tmp.firstChild;moreLi.style.display='none';
    (liA||liB).parentNode.insertBefore(moreLi,(liA||liB).nextSibling);
    var moreBtn=q('button',moreLi);moreBtn.removeAttribute('id');
    moreSub=document.createElement('div');moreSub.id='tt-more-sub';moreSub.className='tt-sub';
    var m3=menu.cloneNode(false);m3.removeAttribute('id');m3.removeAttribute('data-testid');m3.style.width='200px';m3.style.maxHeight='none';moreSub.appendChild(m3);
    [['Folders','boards'],['Academy','academy']].forEach(function(it){
      var src=q('[data-testid="workspace nav '+it[1]+'"] .motion-icon-outline');
      var n=base.cloneNode(true);n.removeAttribute('id');n.removeAttribute('data-testid');
      var ic=q('svg',n);if(ic&&src){var c=src.cloneNode(true);c.setAttribute('class','size-3.5');ic.parentNode.replaceChild(c,ic);}
      var lab=q('.flex-1.truncate',n);if(lab)lab.textContent=it[0];
      // Folders is a real page; Academy is not open yet
      if(it[1]!=='boards'){n.setAttribute('data-tt-soon','');n.setAttribute('aria-disabled','true');n.tabIndex=-1;var sb=document.createElement('span');sb.className='tt-soon-b';sb.textContent='Soon';n.appendChild(sb);}
      n.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
        if(it[1]==='boards'){moreSub.removeAttribute('data-on');moreBtn.setAttribute('aria-expanded','false');if(window.ttGo)ttGo({view:'boards',modal:null});}});
      m3.appendChild(n);});
    document.body.appendChild(moreSub);walk(moreSub);
    moreBtn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
      if(moreSub.hasAttribute('data-on')){moreSub.removeAttribute('data-on');moreBtn.setAttribute('aria-expanded','false');return;}
      var r=moreBtn.getBoundingClientRect();moreSub.setAttribute('data-on','');moreBtn.setAttribute('aria-expanded','true');
      moreSub.style.left=(r.right+12)+'px';moreSub.style.top=Math.max(8,Math.min(r.top,window.innerHeight-8-m3.offsetHeight))+'px';},true);
    document.addEventListener('click',function(e){if(moreSub.hasAttribute('data-on')&&!moreSub.contains(e.target)&&!moreLi.contains(e.target)){moreSub.removeAttribute('data-on');moreBtn.setAttribute('aria-expanded','false');}},true);
    var fitNav=function(){
      liB.style.display='';if(liA)liA.style.display='';moreLi.style.display='none';
      var foot=q('[data-sidebar="footer"]'),last=liA||liB;if(!foot)return;
      // desktop rail: Folders and Academy show only when the app is really full screen (and there is room);
      // in a normal window they stay in More, even when there would be space
      var desk=window.matchMedia('(min-width:768px)').matches;
      var full=!!(document.fullscreenElement||document.webkitFullscreenElement)||window.matchMedia('(display-mode: fullscreen)').matches||
        (window.innerHeight>=screen.height-1&&window.innerWidth>=screen.width-1);
      var over=last.getBoundingClientRect().bottom>foot.getBoundingClientRect().top+4;
      // phones: Folders takes the place of More (Academy stays out)
      if(!desk){if(liA)liA.style.display='none';moreLi.style.display='none';moreSub.removeAttribute('data-on');return;}
      if(over||(desk&&!full)){liB.style.display='none';if(liA)liA.style.display='none';moreLi.style.display='';}
      else moreSub.removeAttribute('data-on');
    };
    window.addEventListener('resize',fitNav);document.addEventListener('fullscreenchange',fitNav);document.addEventListener('webkitfullscreenchange',fitNav);
    if(window.ResizeObserver){var navUl=liB.parentNode;new ResizeObserver(function(){fitNav();}).observe(navUl.closest('[data-sidebar="sidebar"]')||navUl);}
    fitNav();setTimeout(fitNav,300);
  }
  // theme switch: in the sidebar while the window is tall enough, otherwise only in the profile menu
  (function(){var s=document.createElement('style');s.textContent=
    '@media (max-height:800px){[data-testid="sidebar theme toggle"]{display:none!important}}'+
    '@media (min-width:768px) and (min-height:801px){[data-testid="account menu theme"]{display:none!important}}';
    document.head.appendChild(s);})();

  // ---------- chips row: animated fade at the bar's edge ----------
  var chips=q('#tt-view-home [data-testid="workspace home recent shops data"]');chips=chips&&chips.closest('.t-scroll-fade-x');
  if(chips){
    chips.classList.add('tt-chips');
    var fade=function(){var max=chips.scrollWidth-chips.clientWidth,o=max>1;
      chips.style.setProperty('--scroll-fade-end',o&&chips.scrollLeft<max-1?'56px':'0px');
      chips.style.setProperty('--scroll-fade-start',o&&chips.scrollLeft>1?'56px':'0px');
      if(o)chips.setAttribute('data-tt-over','');else chips.removeAttribute('data-tt-over');};
    chips.addEventListener('scroll',fade,{passive:true});window.addEventListener('resize',fade);
    if(window.ResizeObserver)new ResizeObserver(fade).observe(chips);
    new MutationObserver(fade).observe(chips,{childList:true,subtree:true});fade();
  }

  applyLang();
  mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder']});
})();