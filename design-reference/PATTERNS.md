# PATTERNS — quel composant pour quel usage

Généré sans IA depuis 241 captures. Chaque type liste ses variantes réelles, les pages qui les utilisent et l’usage relevé (titre, label, aria-label, texte).

**Règle pour l’agent :** avant de créer une fenêtre, un champ, un sélecteur, un calendrier, une notation, un graphique ou un état de chargement, cherche ici le même type et le même usage. Réutilise la variante correspondante (structure et classes à l’identique, extrait dans `patterns/`). Si aucune variante ne correspond, ne l’invente pas : signale-le.

| Type | Variantes | Pages |
|---|---|---|
| [Fenêtre modale (dialog)](#dialog) | 49 | 163 |
| [Panneau latéral (drawer / sheet)](#drawer) | 17 | 86 |
| [Popover / fenêtre flottante](#popover) | 19 | 133 |
| [Menu déroulant](#menu) | 9 | 28 |
| [Sélecteur / liste de choix](#select) | 147 | 238 |
| [Calendrier / choix de date](#date) | 6 | 4 |
| [Notation (étoiles)](#rating) | 4 | 11 |
| [Curseur (slider)](#slider) | 4 | 71 |
| [Interrupteur (switch / toggle)](#switch) | 2 | 12 |
| [Case à cocher / bouton radio](#check) | 38 | 151 |
| [Onglets](#tabs) | 12 | 199 |
| [Champ de saisie](#input) | 34 | 201 |
| [Tableau](#table) | 5 | 61 |
| [Graphique](#chart) | 23 | 130 |
| [Barre / anneau de progression](#progress) | 1 | 5 |
| [Chargement / skeleton](#skeleton) | 27 | 63 |
| [Notification (toast)](#toast) | 2 | 238 |
| [Accordéon / repliable](#accordion) | 7 | 6 |
| [Fil d’Ariane](#breadcrumb) | 7 | 1 |
| [Badge / pastille](#badge) | 32 | 173 |
| [Avatar](#avatar) | 2 | 232 |
| [État vide](#empty) | 2 | 8 |
| [Carte](#card) | 148 | 224 |
| [Bouton](#button) | 232 | 240 |

## <a id="dialog"></a>Fenêtre modale (dialog)

### dialog-01 — `<div>` `.bg-popover` `.border` `.border-border` `.duration-(--dur-flash)` `.flex` `.flex-col`
- Utilisé sur **49** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Contient : Sélecteur / liste de choix, Champ de saisie, Case à cocher / bouton radio
- Usages relevés : « Growth (Spend) Only EU/UK Min. change input]:my-0"> svg]:size-3.5"> + svg]:size- » ; « Ratio input]:my-0"> svg]:size-3.5"> Usage · Recent · A–Z Inc. Exc. 9:16 1:1 4:5  » ; « Ad Rank [data-slot=segmented-control-item]]:flex-1"> Rank Percentile [data-slot= » ; « Start » ; « Reactions Banger On target Idea to steal Worth a look Not for us » ; « Visits/mo Data unreliable before 3 months. Presets 10K → 30K 30K → 100K 100K → 3 » ; « Gender Only EU/UK All Male Female Unknown » ; « CTA input]:my-0"> svg]:size-3.5"> E-commerce Shop Now Learn More Order Now Sign  »
- Extrait : `patterns/dialog-01.html`

### dialog-02 — `<div>` `.advertiser-page-modal` `.bg-surface-page` `.duration-quick` `.ease-smooth` `.fixed` `.flex`
- Utilisé sur **40** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Contient : Popover / fenêtre flottante, Panneau latéral (drawer / sheet), Sélecteur / liste de choix, Case à cocher / bouton radio, Carte, Chargement / skeleton, Onglets
- Usages relevés : « Funpunch ORG » ; « Advertiser »
- Extrait : `patterns/dialog-02.html`

### dialog-03 — `<div>` `.bg-popover` `.border` `.border-border` `.duration-(--dur-flash)` `.flex` `.flex-col`
- Utilisé sur **26** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html`, `dossier sans titre/3632797b-0778-4ad4-820e-6e500d5862b6.html` …
- Contient : Sélecteur / liste de choix, Champ de saisie, Case à cocher / bouton radio
- Usages relevés : « input]:my-0"> svg]:size-3.5"> » ; « Niche input]:my-0"> svg]:size-3.5"> Fashion Fashion Arts & Hobbies Arts & Hobbie »
- Extrait : `patterns/dialog-03.html`

### dialog-04 — `<div>` `.flex` `.flex-1` `.flex-col` `.gap-0` `.min-h-0` `.overflow-clip`
- Utilisé sur **22** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/3189981a-863d-465f-9b1a-226cf7a96848.html`, `dossier sans titre/444d775d-9ec9-4e6f-99b2-54a153229043.html`, `dossier sans titre/4a2a0a1f-5267-470d-8106-b85dd641ea04.html` …
- Contient : Panneau latéral (drawer / sheet), Sélecteur / liste de choix, Onglets
- Usages relevés : « Friend referral » ; « Submit an idea » ; « What's new » ; « Find ideas for your next campaign » ; « Choose a plan » ; « New folder » ; « Move folder » ; « See where winning ads send their traffic »
- Extrait : `patterns/dialog-04.html`

### dialog-05 — `<div>` `.-translate-x-1/2` `.-translate-y-1/2` `.bg-transparent` `.click-through` `.fixed` `.flex`
- Utilisé sur **21** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/3189981a-863d-465f-9b1a-226cf7a96848.html`, `dossier sans titre/444d775d-9ec9-4e6f-99b2-54a153229043.html`, `dossier sans titre/4a2a0a1f-5267-470d-8106-b85dd641ea04.html` …
- Contient : Panneau latéral (drawer / sheet), Sélecteur / liste de choix, Onglets, Popover / fenêtre flottante
- Usages relevés : « Friend referral » ; « Submit an idea » ; « What's new » ; « Find ideas for your next campaign » ; « Choose a plan » ; « New folder » ; « Move folder » ; « See where winning ads send their traffic »
- Extrait : `patterns/dialog-05.html`

### dialog-06 — `<div>` `.duration-(--dur-flash)` `.flex` `.flex-col` `.gap-0` `.h-auto` `.max-h-[min(520px,var(--picker-available-height))]`
- Utilisé sur **11** page(s) : `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/56f058d8-864e-47ed-b2df-a4ee3ab408fc.html`, `dossier sans titre/73bcac9f-9da9-433d-b9cc-808a34f81715.html`, `dossier sans titre/73c7f213-8a63-43c6-97ed-81bb15fbec8c.html`, `dossier sans titre/816e19ba-7564-4616-a097-0bdb8aeebf71.html` …
- Contient : Champ de saisie, Sélecteur / liste de choix
- Usages relevés : « Save to a folder · Save to folder » ; « In einem Ordner speichern · In Ordner speichern »
- Extrait : `patterns/dialog-06.html`

### dialog-07 — `<div>` `.-translate-x-1/2` `.-translate-y-1/2` `.bg-transparent` `.border-0` `.click-through` `.fixed`
- Utilisé sur **10** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/2b73119f-6a37-49d4-93a4-7a33cdaa28e0.html`, `dossier sans titre/41dfb438-a39a-4c50-9b9d-6837716cbaa7.html`, `dossier sans titre/4e7ea5cc-248d-4697-891e-f33803a5c80e.html`, `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html` …
- Contient : Panneau latéral (drawer / sheet), Sélecteur / liste de choix
- Usages relevés : « Loop » ; « Loop Earplugs popup » ; « Loop Earplugs » ; « 2 days left to get your gifts sorted »
- Extrait : `patterns/dialog-07.html`

### dialog-08 — `<div>` `.bg-card` `.border` `.border-b-0` `.border-border/70` `.flex` `.flex-col`
- Utilisé sur **9** page(s) : `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/44bc2fa2-5404-42a6-8cee-43c2c5d86d99.html`, `dossier sans titre/5af52a69-c97e-4755-9877-64c684684e4f.html`, `dossier sans titre/616ba2c7-7b19-4c22-ab4e-c7081d233b6f.html`, `dossier sans titre/83d371c5-cbaa-4e7b-acd7-1e02ba68cf14.html` …
- Contient : Champ de saisie, Carte
- Usages relevés : « Partnership » ; « input]:my-0"> svg]:size-3.5"> svg]:size-3.5"> Searches the first 500 pages loade »
- Extrait : `patterns/dialog-08.html`

### dialog-09 — `<div>` `.duration-(--dur-flash)` `.flex` `.flex-col` `.gap-2.5` `.max-h-(--available-height)` `.origin-(--transform-origin)`
- Utilisé sur **8** page(s) : `dossier sans titre/32d9e8b8-4cae-4e88-b444-ae09cf6674d5.html`, `dossier sans titre/618c4209-cbec-414e-8c1b-3e48fe7c1af1.html`, `dossier sans titre/61d0a2e7-4f32-4810-8759-9b23cee1357d.html`, `dossier sans titre/99093578-0081-41de-8b5b-f564d1c7668d.html`, `dossier sans titre/b20753d7-09fc-4555-89fd-9d0f458d3ad9.html` …
- Contient : Onglets, Case à cocher / bouton radio, Sélecteur / liste de choix
- Usages relevés : « Columns Display Media size 80px S M L » ; « Columns Display Media size 56px S M L » ; « Columns Display Hide all Category Price Revenue/mo Active ads Spend Latest activ » ; « Columns Display Media size 40px S M L » ; « Royaume-Uni France Allemagne Italie Espagne Pays-Bas Belgique Pologne Suède Suis » ; « Columns Display Show all Category Price Revenue/mo Active ads Spend Latest activ » ; « input]:my-0"> svg]:size-3.5"> Shown in table Hide all Ads Longest Running » ; « Royaume-Uni +44 France +33 Allemagne +49 Italie +39 Espagne +34 Pays-Bas +31 Bel »
- Extrait : `patterns/dialog-09.html`

### dialog-10 — `<div>` `.duration-[var(--toast-open-dur)]` `.ease-[var(--toast-ease)]` `.flex` `.gap-3` `.items-center` `.p-3`
- Utilisé sur **7** page(s) : `dossier sans titre/2ae04b53-3289-4d89-a90c-97c4de04aa9b.html`, `dossier sans titre/2f57a684-57a5-4d98-85ae-0cc410922130.html`, `dossier sans titre/3632797b-0778-4ad4-820e-6e500d5862b6.html`, `dossier sans titre/47e32cf1-c5ec-45a2-9c38-b4eb7c707b98.html`, `dossier sans titre/88f4aa5f-08e2-48dd-93f4-f750a794a5c2.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « Saved to Likes » ; « Shop hidden » ; « Link copied » ; « Invitation sent » ; « Sharing is available on paid plans. » ; « Copied »
- Extrait : `patterns/dialog-10.html`

### dialog-11 — `<div>` `.bg-popover` `.fixed` `.flex` `.flex-col` `.gap-5` `.group/dialog`
- Utilisé sur **6** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/3ae62b3d-eb25-472c-9b91-562c89442c61.html`, `dossier sans titre/6c502f58-6725-40f7-beee-b4ace07f4fe0.html`, `dossier sans titre/9a605463-b2b5-4899-98a2-4ef55213f793.html`, `dossier sans titre/db2439ee-66a5-4dc6-8197-d18e7b354f24.html` …
- Contient : Panneau latéral (drawer / sheet), Sélecteur / liste de choix, Champ de saisie, Onglets
- Usages relevés : « Dec 3, 2026 » ; « Hidden »
- Extrait : `patterns/dialog-11.html`

### dialog-12 — `<div>` `.@container/card` `.bg-fb-post` `.flex` `.flex-none` `.items-center` `.justify-center`
- Utilisé sur **6** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/2b73119f-6a37-49d4-93a4-7a33cdaa28e0.html`, `dossier sans titre/4e7ea5cc-248d-4697-891e-f33803a5c80e.html`, `dossier sans titre/9a605463-b2b5-4899-98a2-4ef55213f793.html`, `dossier sans titre/c9095957-00d1-40b4-ab34-b724aaeb89bb.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « 1/2 Multiple media ' style=content:var(--sf-img-5)!important> » ; « 2/2 Multiple media »
- Extrait : `patterns/dialog-12.html`

### dialog-13 — `<div>` `."click-through`
- Utilisé sur **5** page(s) : `dossier sans titre/12eede58-6647-47dd-bcb0-e54da8ecf9e8.html`, `dossier sans titre/7f3f3c63-7f0d-48a7-8ea9-0d3e2ec20a03.html`, `dossier sans titre/8f52cb86-a70c-4158-b851-466d3356a836.html`, `dossier sans titre/cf800223-0a9f-4e5c-b9cc-818b20853db1.html`, `dossier sans titre/db669224-da3b-4cb6-88cd-891887e5adfa.html`
- Contient : Sélecteur / liste de choix
- Usages relevés : « Explorer search »
- Extrait : `patterns/dialog-13.html`

### dialog-14 — `<div>` `.duration-(--dur-flash)` `.flex` `.flex-col` `.gap-2` `.max-h-(--available-height)` `.max-w-[min(24rem,calc(100vw-2rem))]`
- Utilisé sur **5** page(s) : `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/65489fc3-5ba1-4c22-bcc5-20789ae42107.html`, `dossier sans titre/b2ef4a25-8c62-4f71-9272-45d49bb040c2.html`, `dossier sans titre/fc9c54a7-9188-4e52-80a5-e07e75611015.html`
- Usages relevés : « Time range Last 7 days Last 30 days Last 3 months Last 6 months Last 12 months A » ; « Format All formats Images Videos Carousels » ; « Ad rank count Top 5 Top 10 Top 20 » ; « Granularity Daily Weekly Monthly »
- Extrait : `patterns/dialog-14.html`

### dialog-15 — `<div>` `.bg-popover` `.border` `.border-tt-line` `.duration-(--dur-flash)` `.flex` `.flex-col`
- Utilisé sur **5** page(s) : `dossier sans titre/28f1b5e7-f41c-4ab8-a3e0-3db8765ba703.html`, `dossier sans titre/38b9f456-cccc-426e-9067-20a6d327dd26.html`, `dossier sans titre/47e32cf1-c5ec-45a2-9c38-b4eb7c707b98.html`, `dossier sans titre/c6faf320-3b7a-48f6-8b47-9be53888899d.html`, `dossier sans titre/de228c26-a69a-4914-850b-107716dedff3.html`
- Contient : Champ de saisie, Sélecteur / liste de choix
- Usages relevés : « input]:my-0"> svg]:size-3.5"> Send invite People with access ' style=content:var »
- Extrait : `patterns/dialog-15.html`

### dialog-16 — `<div>` `.duration-(--dur-flash)` `.flex` `.flex-col` `.gap-3` `.max-h-(--available-height)` `.origin-(--transform-origin)`
- Utilisé sur **5** page(s) : `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html`, `dossier sans titre/44ec43e5-3d3b-449d-ae48-73e5db17e3f3.html`, `dossier sans titre/5854f592-4573-4b2b-a7a8-a4bf698de7b8.html`, `dossier sans titre/b73444ab-866f-4630-9f88-c793d0aeea2a.html`, `dossier sans titre/c4f6c513-9a43-44d4-bb8a-344043bfca31.html`
- Contient : Case à cocher / bouton radio, Sélecteur / liste de choix, Interrupteur (switch / toggle)
- Usages relevés : « div:not([data-slot=separator])]:min-h-6 [&_[role=switch]]:-my-2"> Columns 3 4 5  » ; « div:not([data-slot=separator])]:min-h-6 [&_[role=switch]]:-my-2"> Layout Grid Ma » ; « CPM »
- Extrait : `patterns/dialog-16.html`

### dialog-17 — `<div>` `.duration-(--dur-flash)` `.flex` `.flex-col` `.gap-0` `.max-h-(--available-height)` `.origin-(--transform-origin)`
- Utilisé sur **4** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/7be4a495-cdba-4f5f-9209-aaa0af6b85ee.html`, `dossier sans titre/9b886909-e580-4830-abf0-def987ca8529.html`, `dossier sans titre/9fa88d9e-8517-4892-a297-b5e2f4de38ca.html`
- Contient : Case à cocher / bouton radio, Sélecteur / liste de choix, Champ de saisie
- Usages relevés : « CPM » ; « input]:my-0"> svg]:size-3.5"> » ; « Columns Display Show all Best sellers Revenue/mo Visits/mo Niche Units/mo Meta S »
- Extrait : `patterns/dialog-17.html`

### dialog-18 — `<div>` `.-translate-x-1/2` `.-translate-y-1/2` `.bg-muted` `.fixed` `.flex` `.flex-row`
- Utilisé sur **4** page(s) : `dossier sans titre/2ccba22a-ebf0-4be7-bf5e-6db3a8020359.html`, `dossier sans titre/acb3fa29-4ffa-48cd-ab3e-2cf2449d2edf.html`, `dossier sans titre/afe03136-7756-46b8-bcb4-03db3f75bf97.html`, `dossier sans titre/dfecb301-a7ad-4672-b456-e9da1b94221a.html`
- Contient : Panneau latéral (drawer / sheet), Champ de saisie, Popover / fenêtre flottante, Sélecteur / liste de choix, Case à cocher / bouton radio, Carte
- Usages relevés : « Settings: MCP » ; « Settings: API » ; « Paramètres : Profil »
- Extrait : `patterns/dialog-18.html`

### dialog-19 — `<div>` `.duration-(--dur-flash)` `.flex` `.flex-col` `.gap-1` `.max-h-(--available-height)` `.max-w-[min(24rem,calc(100vw-2rem))]`
- Utilisé sur **3** page(s) : `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/80e6ad72-b2cf-43e2-89d6-77875c15eef0.html`, `dossier sans titre/d1414fe2-05c0-4fbd-86ec-86bd08fb9916.html`
- Contient : Sélecteur / liste de choix
- Usages relevés : « Sort by Descending Relevance Active ads Visits/mo Traffic growth (30d) Revenue / » ; « Sort by Descending Creation date Creative reuse Days running » ; « Live Last 7D Last 30D Last 3M Last 6M Last 1Y Custom »
- Extrait : `patterns/dialog-19.html`

### dialog-20 — `<div>` `.duration-(--dur-flash)` `.flex` `.flex-col` `.gap-0` `.h-auto` `.max-h-[min(680px,var(--picker-available-height))]`
- Utilisé sur **3** page(s) : `dossier sans titre/3047a000-3b16-418f-a4e8-e7ca580d75a1.html`, `dossier sans titre/4e7ea5cc-248d-4697-891e-f33803a5c80e.html`, `dossier sans titre/71f1b85c-b729-4a6c-8b59-79fb1b079701.html`
- Contient : Champ de saisie, Sélecteur / liste de choix
- Usages relevés : « Save to a folder · Save to folder »
- Extrait : `patterns/dialog-20.html`

### dialog-21 — `<div>` `.absolute` `.bg-popover` `.border` `.border-border` `.inset-x-0` `.max-h-[min(28rem,calc(var(--app-svh)-10rem))]`
- Utilisé sur **3** page(s) : `dossier sans titre/926e8974-cf84-4ec4-996f-10b0adb91715.html`, `dossier sans titre/96cb9e90-25b1-475b-bfa0-7a44058ef44b.html`, `dossier sans titre/e882841a-1bb6-4706-97b2-50eb6b619952.html`
- Usages relevés : « 1 Shops The Oodie theoodie.com » ; « Recent searches Blissy » ; « Recent searches No recent searches »
- Extrait : `patterns/dialog-21.html`

### dialog-22 — `<div>` `.-translate-x-1/2` `.-translate-y-1/2` `.bg-card` `.fixed` `.flex` `.flex-col`
- Utilisé sur **2** page(s) : `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/3190f38d-c322-4aff-a020-e7d027e6b7a2.html`
- Contient : Panneau latéral (drawer / sheet), Popover / fenêtre flottante
- Usages relevés : « Week of Nov 30 » ; « Flows »
- Extrait : `patterns/dialog-22.html`

### dialog-23 — `<div>` `.bg-popover` `.border` `.border-border` `.duration-(--dur-flash)` `.flex` `.flex-col`
- Utilisé sur **2** page(s) : `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/bd62096c-0e72-4ede-8154-28d2907a0bbd.html`
- Contient : Carte, Champ de saisie, Notation (étoiles), Sélecteur / liste de choix, Tableau, Calendrier / choix de date
- Usages relevés : « Start »
- Extrait : `patterns/dialog-23.html`

### dialog-24 — `<article>` `.bg-[var(--fb-post)]` `.flex` `.flex-col` `.h-(--popup-preview-h)` `.max-w-preview-inset` `.min-h-0`
- Utilisé sur **2** page(s) : `dossier sans titre/41dfb438-a39a-4c50-9b9d-6837716cbaa7.html`, `dossier sans titre/7f3f85cd-4049-4cd6-b2d5-164fedf26e27.html`
- Contient : Carte, Sélecteur / liste de choix, Onglets
- Usages relevés : « Step 1 of 4 1 / 4 »
- Extrait : `patterns/dialog-24.html`

### dialog-25 — `<div>` `.-translate-x-1/2` `.-translate-y-1/2` `.bg-popover` `.fixed` `.flex` `.flex-col`
- Utilisé sur **2** page(s) : `dossier sans titre/481ee99a-e7bd-404b-a0dd-bcc4b76c92d4.html`, `dossier sans titre/dbc40cd0-e2f6-490a-8dab-02b496541ead.html`
- Contient : Panneau latéral (drawer / sheet), Carte, Sélecteur / liste de choix, Graphique, Popover / fenêtre flottante
- Usages relevés : « FINAL HOURS ⌛️ Up To 50% Off*​ » ; « Dec 5, 2026 »
- Extrait : `patterns/dialog-25.html`

### dialog-26 — `<div>` `.absolute` `.bg-transparent` `.ease-[var(--modal-ease)]` `.flex-col` `.gap-0` `.grid`
- Utilisé sur **2** page(s) : `dossier sans titre/518023aa-12f1-491d-a6fb-0f6506d3e69a.html`, `dossier sans titre/db3a493c-afd1-4890-803c-01497c8cc8f1.html`
- Contient : Panneau latéral (drawer / sheet), Sélecteur / liste de choix
- Usages relevés : « Winning ads, in your niche. »
- Extrait : `patterns/dialog-26.html`

### dialog-27 — `<div>` `.animate-[scroll-fade-in_var(--dur-quick)_var(--ease-smooth)_both]` `.bg-card` `.flex` `.flex-col` `.max-h-full` `.max-w-xl`
- Utilisé sur **2** page(s) : `dossier sans titre/518023aa-12f1-491d-a6fb-0f6506d3e69a.html`, `dossier sans titre/db3a493c-afd1-4890-803c-01497c8cc8f1.html`
- Contient : Panneau latéral (drawer / sheet), Sélecteur / liste de choix
- Usages relevés : « Winning ads, in your niche. »
- Extrait : `patterns/dialog-27.html`

### dialog-28 — `<div>` `.duration-(--dur-flash)` `.flex` `.flex-col` `.gap-0` `.max-h-(--available-height)` `.origin-(--transform-origin)`
- Utilisé sur **2** page(s) : `dossier sans titre/87bbfa16-0b5b-4d8b-b90a-efe68a903423.html`, `dossier sans titre/c621bede-9f04-4231-8479-1829d40f1aa6.html`
- Contient : Sélecteur / liste de choix, Champ de saisie
- Usages relevés : « Notifications »
- Extrait : `patterns/dialog-28.html`

### dialog-29 — `<div>` `.backdrop-blur-none` `.bg-transparent` `.duration-(--dur-flash)` `.flex` `.flex-col` `.gap-0`
- Utilisé sur **2** page(s) : `dossier sans titre/b02f7933-b85f-40fb-8cf5-4b7b5cfcbec8.html`, `dossier sans titre/eaaa922e-d410-4c93-88d2-90e646113753.html`
- Contient : Champ de saisie, Case à cocher / bouton radio
- Usages relevés : —
- Extrait : `patterns/dialog-29.html`

### dialog-30 — `<div>` `.bg-surface-inverted` `.flex` `.flex-col` `.gap-2` `.min-w-0` `.p-2`
- Utilisé sur **2** page(s) : `dossier sans titre/b02f7933-b85f-40fb-8cf5-4b7b5cfcbec8.html`, `dossier sans titre/eaaa922e-d410-4c93-88d2-90e646113753.html`
- Contient : Champ de saisie, Case à cocher / bouton radio
- Usages relevés : —
- Extrait : `patterns/dialog-30.html`

### dialog-31 — `<div>` `.bg-surface-inverted` `.flex` `.flex-col` `.gap-0.5` `.min-w-0` `.p-2`
- Utilisé sur **2** page(s) : `dossier sans titre/b02f7933-b85f-40fb-8cf5-4b7b5cfcbec8.html`, `dossier sans titre/eaaa922e-d410-4c93-88d2-90e646113753.html`
- Usages relevés : « All pages · 1 / 1 ' style=content:var(--sf-img-6)!important> The Oodie Official  »
- Extrait : `patterns/dialog-31.html`

### dialog-32 — `<button>` `.block` `.cursor-pointer` `.dialog-group` `.outline-none` `.overflow-hidden` `.px-0`
- Utilisé sur **1** page(s) : `dossier sans titre/3189981a-863d-465f-9b1a-226cf7a96848.html`
- Usages relevés : « svg]:pointer-events-none [&>svg]:size-3! bg-brand-solid text-brand-solid-foregro »
- Extrait : `patterns/dialog-32.html`

### dialog-33 — `<ul>` `.dialog-group` `.divide-border` `.divide-y` `.flex` `.flex-col` `.px-1.5`
- Utilisé sur **1** page(s) : `dossier sans titre/3189981a-863d-465f-9b1a-226cf7a96848.html`
- Usages relevés : « Introducing Landing Pages 18M+ landing pages from live ads. See the page behind  »
- Extrait : `patterns/dialog-33.html`

### dialog-34 — `<div>` `.bg-surface-page/60` `.border` `.border-border` `.p-4` `.rounded-xl`
- Utilisé sur **1** page(s) : `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html`
- Contient : Sélecteur / liste de choix
- Usages relevés : « Import an existing folder Foreplay Atria »
- Extrait : `patterns/dialog-34.html`

### dialog-35 — `<div>` `.bg-[var(--fb-post)]` `.flex` `.items-center` `.justify-center` `.max-h-161` `.max-w-[434px]`
- Utilisé sur **1** page(s) : `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html`
- Contient : Carte
- Usages relevés : « Ad · loopearplugs.com Search ' style=content:var(--sf-img-4)!important> »
- Extrait : `patterns/dialog-35.html`

### dialog-36 — `<div>` `.-translate-x-1/2` `.-translate-y-1/2` `.@container/mix` `.bg-popover` `.fixed` `.flex`
- Utilisé sur **1** page(s) : `dossier sans titre/616ba2c7-7b19-4c22-ab4e-c7081d233b6f.html`
- Contient : Panneau latéral (drawer / sheet), Case à cocher / bouton radio, Sélecteur / liste de choix, Popover / fenêtre flottante
- Usages relevés : « Partner mix »
- Extrait : `patterns/dialog-36.html`

### dialog-37 — `<div>` `.duration-(--dur-flash)` `.flex` `.flex-col` `.gap-2.5` `.max-h-(--available-height)` `.origin-(--transform-origin)`
- Utilisé sur **1** page(s) : `dossier sans titre/640a5fc0-09a6-4a28-842f-f9b71a44dc1c.html`
- Contient : Sélecteur / liste de choix
- Usages relevés : « Keyboard shortcuts »
- Extrait : `patterns/dialog-37.html`

### dialog-38 — `<div>` `.absolute` `.bg-surface-floating-opaque` `.bottom-full` `.flex` `.flex-col` `.left-0`
- Utilisé sur **1** page(s) : `dossier sans titre/73bcac9f-9da9-433d-b9cc-808a34f81715.html`
- Contient : Champ de saisie
- Usages relevés : « Choose tags »
- Extrait : `patterns/dialog-38.html`

### dialog-39 — `<article>` `.bg-[var(--fb-post)]` `.duration-320` `.ease-in-out-cubic` `.flex` `.flex-col` `.max-h-[calc(100%-48px)]`
- Utilisé sur **1** page(s) : `dossier sans titre/78351d0c-bbc1-4a35-bdbf-a430fa87583c.html`
- Contient : Carte, Sélecteur / liste de choix
- Usages relevés : « 2 days left to get your gifts sorted »
- Extrait : `patterns/dialog-39.html`

### dialog-40 — `<div>` `.-translate-x-1/2` `.-translate-y-1/2` `.bg-popover` `.fixed` `.flex` `.flex-col`
- Utilisé sur **1** page(s) : `dossier sans titre/7b0f7c59-9524-4cd8-9e02-986dc0ed3042.html`
- Contient : Panneau latéral (drawer / sheet), Carte, Champ de saisie, Sélecteur / liste de choix, Popover / fenêtre flottante
- Usages relevés : « Doomscrooll Ads »
- Extrait : `patterns/dialog-40.html`


## <a id="drawer"></a>Panneau latéral (drawer / sheet)

### drawer-01 — `<h2>` `.text-balance` `.text-title`
- Utilisé sur **77** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html` …
- Usages relevés : « Friend referral » ; « Submit an idea » ; « Funpunch ORG » ; « Advertiser » ; « Dec 3, 2026 » ; « Loop » ; « What's new » ; « Hidden »
- Extrait : `patterns/drawer-01.html`

### drawer-02 — `<section>` `.basis-0` `.bg-[var(--surface-page)]` `.drawer-mobile-preview` `.duration-[var(--dur-quick)]` `.ease-[var(--ease-smooth)]` `.flex`
- Utilisé sur **7** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/2b73119f-6a37-49d4-93a4-7a33cdaa28e0.html`, `dossier sans titre/4e7ea5cc-248d-4697-891e-f33803a5c80e.html`, `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html`, `dossier sans titre/9a605463-b2b5-4899-98a2-4ef55213f793.html` …
- Contient : Fenêtre modale (dialog), Sélecteur / liste de choix
- Usages relevés : « *]:my-auto overscroll-contain px-6 pt-[92px] [scrollbar-width:none] [&::-webkit- »
- Extrait : `patterns/drawer-02.html`

### drawer-03 — `<aside>` `.basis-0` `.bg-card` `.drawer-mobile-sheet` `.flex` `.flex-col` `.grow-57`
- Utilisé sur **7** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/2b73119f-6a37-49d4-93a4-7a33cdaa28e0.html`, `dossier sans titre/4e7ea5cc-248d-4697-891e-f33803a5c80e.html`, `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html`, `dossier sans titre/9a605463-b2b5-4899-98a2-4ef55213f793.html` …
- Contient : Carte, Sélecteur / liste de choix, Popover / fenêtre flottante, Onglets, Graphique
- Usages relevés : « Loop Earplugs »
- Extrait : `patterns/drawer-03.html`

### drawer-04 — `<h2>` `.sr-only` `.text-balance` `.text-title`
- Utilisé sur **5** page(s) : `dossier sans titre/2ccba22a-ebf0-4be7-bf5e-6db3a8020359.html`, `dossier sans titre/7b0f7c59-9524-4cd8-9e02-986dc0ed3042.html`, `dossier sans titre/acb3fa29-4ffa-48cd-ab3e-2cf2449d2edf.html`, `dossier sans titre/afe03136-7756-46b8-bcb4-03db3f75bf97.html`, `dossier sans titre/dfecb301-a7ad-4672-b456-e9da1b94221a.html`
- Usages relevés : « Settings: MCP » ; « Doomscrooll Ads » ; « Settings: API » ; « Paramètres : Profil »
- Extrait : `patterns/drawer-04.html`

### drawer-05 — `<div>` `.-mr-6` `.drawer-details-scroller` `.flex` `.flex-1` `.flex-col` `.gap-3`
- Utilisé sur **4** page(s) : `dossier sans titre/41dfb438-a39a-4c50-9b9d-6837716cbaa7.html`, `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html`, `dossier sans titre/78351d0c-bbc1-4a35-bdbf-a430fa87583c.html`, `dossier sans titre/7f3f85cd-4049-4cd6-b2d5-164fedf26e27.html`
- Contient : Carte
- Usages relevés : « When it opens » ; « Ad details » ; « Email details »
- Extrait : `patterns/drawer-05.html`

### drawer-06 — `<div>` `.@container/drawer` `.bg-transparent` `.click-through` `.flex` `.gap-4` `.h-full`
- Utilisé sur **2** page(s) : `dossier sans titre/41dfb438-a39a-4c50-9b9d-6837716cbaa7.html`, `dossier sans titre/7f3f85cd-4049-4cd6-b2d5-164fedf26e27.html`
- Contient : Fenêtre modale (dialog), Carte, Sélecteur / liste de choix, Onglets
- Usages relevés : « Step 1 of 4 1 / 4 »
- Extrait : `patterns/drawer-06.html`

### drawer-07 — `<div>` `.basis-0` `.bg-[var(--surface-page)]` `.drawer-mobile-preview` `.duration-[var(--dur-quick)]` `.ease-[var(--ease-smooth)]` `.flex`
- Utilisé sur **2** page(s) : `dossier sans titre/41dfb438-a39a-4c50-9b9d-6837716cbaa7.html`, `dossier sans titre/7f3f85cd-4049-4cd6-b2d5-164fedf26e27.html`
- Contient : Fenêtre modale (dialog), Carte, Sélecteur / liste de choix, Onglets
- Usages relevés : « Step 1 of 4 1 / 4 »
- Extrait : `patterns/drawer-07.html`

### drawer-08 — `<aside>` `.basis-0` `.bg-card` `.drawer-mobile-sheet` `.flex` `.flex-col` `.grow-[57]`
- Utilisé sur **2** page(s) : `dossier sans titre/41dfb438-a39a-4c50-9b9d-6837716cbaa7.html`, `dossier sans titre/7f3f85cd-4049-4cd6-b2d5-164fedf26e27.html`
- Contient : Carte, Sélecteur / liste de choix, Popover / fenêtre flottante, Onglets
- Usages relevés : « Loop Earplugs »
- Extrait : `patterns/drawer-08.html`

### drawer-09 — `<h2>` `.font-medium` `.text-balance` `.text-display`
- Utilisé sur **2** page(s) : `dossier sans titre/518023aa-12f1-491d-a6fb-0f6506d3e69a.html`, `dossier sans titre/db3a493c-afd1-4890-803c-01497c8cc8f1.html`
- Usages relevés : « Winning ads, in your niche. »
- Extrait : `patterns/drawer-09.html`

### drawer-10 — `<h2>` `.ml-1` `.text-balance` `.text-foreground-strong` `.text-title` `.truncate`
- Utilisé sur **1** page(s) : `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`
- Usages relevés : « Week of Nov 30 »
- Extrait : `patterns/drawer-10.html`

### drawer-11 — `<h2>` `.flex-none` `.text-balance` `.text-foreground-strong` `.text-title`
- Utilisé sur **1** page(s) : `dossier sans titre/3190f38d-c322-4aff-a020-e7d027e6b7a2.html`
- Usages relevés : « Flows »
- Extrait : `patterns/drawer-11.html`

### drawer-12 — `<h2>` `.flex-1` `.font-medium` `.min-w-0` `.text-balance` `.text-caption` `.text-foreground`
- Utilisé sur **1** page(s) : `dossier sans titre/481ee99a-e7bd-404b-a0dd-bcc4b76c92d4.html`
- Usages relevés : « FINAL HOURS ⌛️ Up To 50% Off*​ »
- Extrait : `patterns/drawer-12.html`

### drawer-13 — `<h2>` `.text-balance` `.text-title` `.tracking-[-0.01em]`
- Utilisé sur **1** page(s) : `dossier sans titre/616ba2c7-7b19-4c22-ab4e-c7081d233b6f.html`
- Usages relevés : « Partner mix »
- Extrait : `patterns/drawer-13.html`

### drawer-14 — `<div>` `.basis-0` `.bg-[var(--surface-page)]` `.drawer-mobile-preview` `.duration-[var(--dur-quick)]` `.ease-[var(--ease-smooth)]` `.flex`
- Utilisé sur **1** page(s) : `dossier sans titre/78351d0c-bbc1-4a35-bdbf-a430fa87583c.html`
- Contient : Fenêtre modale (dialog), Carte, Sélecteur / liste de choix
- Usages relevés : « 2 days left to get your gifts sorted »
- Extrait : `patterns/drawer-14.html`

### drawer-15 — `<aside>` `.basis-0` `.bg-card` `.drawer-mobile-sheet` `.duration-320` `.ease-in-out-cubic` `.flex`
- Utilisé sur **1** page(s) : `dossier sans titre/78351d0c-bbc1-4a35-bdbf-a430fa87583c.html`
- Contient : Carte, Sélecteur / liste de choix, Popover / fenêtre flottante, Onglets, Graphique
- Usages relevés : « Loop Earplugs »
- Extrait : `patterns/drawer-15.html`

### drawer-16 — `<h2>` `.font-medium` `.text-balance` `.text-caption` `.text-foreground`
- Utilisé sur **1** page(s) : `dossier sans titre/dbc40cd0-e2f6-490a-8dab-02b496541ead.html`
- Usages relevés : « Dec 5, 2026 »
- Extrait : `patterns/drawer-16.html`

### drawer-17 — `<h2>` `.text-balance` `.text-title` `.truncate`
- Utilisé sur **1** page(s) : `dossier sans titre/ed318ec5-0005-4467-8bcd-9bc63c4ce79f.html`
- Usages relevés : « Oodie Robes »
- Extrait : `patterns/drawer-17.html`


## <a id="popover"></a>Popover / fenêtre flottante

### popover-01 — `<button>` `.bg-muted/40` `.cursor-pointer` `.flex` `.gap-2` `.group/country` `.h-7`
- Utilisé sur **49** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « United Kingdom · View more Meta ads » ; « Ireland · View more Meta ads » ; « Germany · View more Meta ads » ; « Australia · View more Meta ads » ; « United States · View more Meta ads » ; « New Zealand · View more Meta ads » ; « Australia · View more Google ads » ; « Canada · View more Google ads »
- Extrait : `patterns/popover-01.html`

### popover-02 — `<div>` `.absolute` `.backdrop-blur-md` `.bg-popover/80` `.border` `.border-border` `.flex`
- Utilisé sur **40** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « Fermer » ; « Close »
- Extrait : `patterns/popover-02.html`

### popover-03 — `<a>` `.duration-[var(--press-dur)]` `.ease-[var(--press-ease)]` `.inline-flex` `.items-center` `.justify-center` `.outline-none`
- Utilisé sur **40** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « Ouvrir dans un nouvel onglet » ; « Open in a new tab »
- Extrait : `patterns/popover-03.html`

### popover-04 — `<button>` `.duration-[var(--press-dur)]` `.ease-[var(--press-ease)]` `.inline-flex` `.items-center` `.justify-center` `.outline-none`
- Utilisé sur **40** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « Fermer » ; « Close »
- Extrait : `patterns/popover-04.html`

### popover-05 — `<button>` `.absolute` `.duration-[var(--press-dur)]` `.ease-press` `.inline-flex` `.items-center` `.justify-center`
- Utilisé sur **34** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/3189981a-863d-465f-9b1a-226cf7a96848.html` …
- Usages relevés : « Close »
- Extrait : `patterns/popover-05.html`

### popover-06 — `<div>` `.flex` `.flex-1` `.flex-col` `.halo-panel` `.min-w-0` `.overflow-hidden`
- Utilisé sur **31** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/28f1b5e7-f41c-4ab8-a3e0-3db8765ba703.html`, `dossier sans titre/38b9f456-cccc-426e-9067-20a6d327dd26.html` …
- Contient : Carte, Sélecteur / liste de choix, Champ de saisie
- Usages relevés : « n » ; « All folders » ; « All saved » ; « Likes »
- Extrait : `patterns/popover-06.html`

### popover-07 — `<div>` `.bg-transparent` `.flex-nowrap` `.gap-1` `.group/tabs-list` `.h-fit` `.inline-flex`
- Utilisé sur **16** page(s) : `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/12eede58-6647-47dd-bcb0-e54da8ecf9e8.html`, `dossier sans titre/29f3c618-ac6a-4f8c-beff-ca76c32b78d3.html`, `dossier sans titre/2ae04b53-3289-4d89-a90c-97c4de04aa9b.html`, `dossier sans titre/2f57a684-57a5-4d98-85ae-0cc410922130.html` …
- Contient : Onglets
- Usages relevés : « Explorer resources » ; « Folders » ; « Ressources de l’Explorer »
- Extrait : `patterns/popover-07.html`

### popover-08 — `<button>` `.duration-[var(--press-dur)]` `.ease-press` `.flex-none` `.inline-flex` `.items-center` `.justify-center`
- Utilisé sur **10** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/2b73119f-6a37-49d4-93a4-7a33cdaa28e0.html`, `dossier sans titre/41dfb438-a39a-4c50-9b9d-6837716cbaa7.html`, `dossier sans titre/4e7ea5cc-248d-4697-891e-f33803a5c80e.html`, `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html` …
- Usages relevés : « Close »
- Extrait : `patterns/popover-08.html`

### popover-09 — `<button>` `.absolute` `.animate-in` `.backdrop-blur-md` `.backdrop-saturate-150` `.bg-background/70` `.bg-clip-padding`
- Utilisé sur **7** page(s) : `dossier sans titre/44ec43e5-3d3b-449d-ae48-73e5db17e3f3.html`, `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html`, `dossier sans titre/78351d0c-bbc1-4a35-bdbf-a430fa87583c.html`, `dossier sans titre/9ff1e44e-374c-4066-bcbb-80462500b96f.html`, `dossier sans titre/d2c0a0f8-77a7-49a4-8c12-ae08f7ce2881.html` …
- Usages relevés : « Back to top »
- Extrait : `patterns/popover-09.html`

### popover-10 — `<span>` `.absolute` `.bg-white` `.grid` `.place-items-center` `.right-1.25` `.rounded-full`
- Utilisé sur **5** page(s) : `dossier sans titre/50135ec0-6a12-4e3e-8bb2-15b9fbb445fc.html`, `dossier sans titre/75f73cea-caf5-457a-9c49-4e9910e34c03.html`, `dossier sans titre/81aafa01-a9f8-41a2-a27a-26bec6283310.html`, `dossier sans titre/b07c6410-350b-4453-ac44-285a32120e6f.html`, `dossier sans titre/cfb00d50-a1d3-4714-8d6d-e930b923bd13.html`
- Usages relevés : —
- Extrait : `patterns/popover-10.html`

### popover-11 — `<div>` `.bg-background` `.border` `.border-border` `.flex` `.flex-1` `.flex-col`
- Utilisé sur **4** page(s) : `dossier sans titre/2ccba22a-ebf0-4be7-bf5e-6db3a8020359.html`, `dossier sans titre/acb3fa29-4ffa-48cd-ab3e-2cf2449d2edf.html`, `dossier sans titre/afe03136-7756-46b8-bcb4-03db3f75bf97.html`, `dossier sans titre/dfecb301-a7ad-4672-b456-e9da1b94221a.html`
- Contient : Sélecteur / liste de choix, Case à cocher / bouton radio, Carte
- Usages relevés : « Connect a tool » ; « Pro plan required » ; « Compte »
- Extrait : `patterns/popover-11.html`

### popover-12 — `<span>` `.absolute` `.bg-foreground` `.bottom-0` `.flex` `.items-center` `.justify-center`
- Utilisé sur **4** page(s) : `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html`, `dossier sans titre/9b886909-e580-4830-abf0-def987ca8529.html`, `dossier sans titre/c96b54f0-3590-45e1-9a02-123562cd5daa.html`
- Usages relevés : —
- Extrait : `patterns/popover-12.html`

### popover-13 — `<div>` `.backdrop-blur-lg` `.bottom-16` `.fixed` `.flex` `.flex-nowrap` `.gap-2.5`
- Utilisé sur **4** page(s) : `dossier sans titre/4c92331f-bce1-4bfa-80cb-c5f9e643d05c.html`, `dossier sans titre/50135ec0-6a12-4e3e-8bb2-15b9fbb445fc.html`, `dossier sans titre/cfb00d50-a1d3-4714-8d6d-e930b923bd13.html`, `dossier sans titre/f22ce529-310c-4cd6-825b-60df4a318794.html`
- Contient : Sélecteur / liste de choix
- Usages relevés : « Selection actions »
- Extrait : `patterns/popover-13.html`

### popover-14 — `<button>` `.aspect-square` `.bg-muted` `.block` `.border` `.border-border` `.duration-[var(--press-dur)]`
- Utilisé sur **2** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/9a605463-b2b5-4899-98a2-4ef55213f793.html`
- Usages relevés : « Open this ad »
- Extrait : `patterns/popover-14.html`

### popover-15 — `<a>` `.aspect-124/72` `.bg-muted` `.block` `.border` `.border-border` `.duration-[var(--press-dur)]`
- Utilisé sur **2** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/9a605463-b2b5-4899-98a2-4ef55213f793.html`
- Usages relevés : « Open the landing page »
- Extrait : `patterns/popover-15.html`

### popover-16 — `<button>` `.cursor-pointer` `.flex` `.gap-3` `.items-center` `.outline-none` `.px-2`
- Utilisé sur **1** page(s) : `dossier sans titre/9c219267-45ed-441a-bd65-6a830a78e15c.html`
- Contient : Case à cocher / bouton radio
- Usages relevés : « hj »
- Extrait : `patterns/popover-16.html`

### popover-17 — `<span>` `.bg-popover` `.flex` `.items-center` `.justify-center` `.rounded-full` `.shrink-0`
- Utilisé sur **1** page(s) : `dossier sans titre/bd82b315-e388-453c-a0d3-c44a3450081f.html`
- Usages relevés : —
- Extrait : `patterns/popover-17.html`

### popover-18 — `<div>` `.duration-[var(--press-dur)]` `.ease-[var(--press-ease)]` `.relative` `.rounded-xl` `.size-20` `.transition-[transform,box-shadow]`
- Utilisé sur **1** page(s) : `dossier sans titre/c9095957-00d1-40b4-ab34-b724aaeb89bb.html`
- Contient : Carte
- Usages relevés : « 1 »
- Extrait : `patterns/popover-18.html`

### popover-19 — `<div>` `.duration-150` `.overflow-hidden` `.ring-1` `.ring-border` `.ring-inset` `.rounded-card`
- Utilisé sur **1** page(s) : `dossier sans titre/e743aea9-82fe-4c5f-8cbf-e42f849051b5.html`
- Usages relevés : —
- Extrait : `patterns/popover-19.html`


## <a id="menu"></a>Menu déroulant

### menu-01 — `<div>` `.animate-none!` `.ease-smooth` `.flex` `.flex-col` `.float-motion` `.max-h-[var(--available-height)]`
- Utilisé sur **14** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html`, `dossier sans titre/42ea9899-ff09-4ef4-bf32-0e2df6152c93.html`, `dossier sans titre/481ee99a-e7bd-404b-a0dd-bcc4b76c92d4.html`, `dossier sans titre/8aca4560-4f10-4386-8dfd-3da2e5dfb4ff.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « Open details Shop analytics Ads to this page Copy capture Copy landing URL Downl » ; « No Look up left Comes back in Usage US UseWok1 svg]:pointer-events-none [&>svg]: » ; « Trends Folders Academy » ; « Open details Shop analytics All ads from this page Copy ad copy Copy headline Co » ; « Open details Shop analytics View HTML Download Copy subject Hide shop The Oodie  » ; « Open details Download Copy popup text Save Copy link » ; « Search by image Download image Copy image Copy product name Open product page Sa » ; « Status Type Tags »
- Extrait : `patterns/menu-01.html`

### menu-02 — `<div>` `.ease-smooth` `.flex` `.flex-col` `.max-h-[var(--available-height)]` `.min-w-47.5` `.origin-(--transform-origin)`
- Utilisé sur **8** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/59c8c866-a2e9-411d-ab63-e216d5275df5.html`, `dossier sans titre/b07c6410-350b-4453-ac44-285a32120e6f.html`, `dossier sans titre/b3d9e166-2c84-43f6-8afc-ccef1f3c1874.html`, `dossier sans titre/b4979650-6c5a-4e74-882a-bc6eb01e65c9.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « Open in new tab » ; « Open folder Open in new tab Add to favorites Access Copy link Edit folder New su » ; « Open folder Open in new tab Remove from favorites Access Copy link Edit folder N » ; « Open in new tab Manage folder Delete folder »
- Extrait : `patterns/menu-02.html`

### menu-03 — `<div>` `.ease-smooth` `.flex` `.flex-col` `.min-w-[max(var(--menu-min-width,13.5rem),var(--anchor-width,0px))]` `.origin-(--transform-origin)` `.outline-none`
- Utilisé sur **5** page(s) : `dossier sans titre/5bad8cfe-ccb8-432e-9096-12d9506f9982.html`, `dossier sans titre/b07c6410-350b-4453-ac44-285a32120e6f.html`, `dossier sans titre/c41bd40e-016e-4622-a758-6ed63d8f2075.html`, `dossier sans titre/d78154c7-9617-4323-81a3-415c5af670a1.html`, `dossier sans titre/dfaaeb4c-0ab9-4879-a470-8231ab3de797.html`
- Contient : Sélecteur / liste de choix
- Usages relevés : « Alle Tracker Beispiel-Shops » ; « Private Public » ; « Contains 1 ad Shops Products Ads Advertisers Emails Popups Landing pages »
- Extrait : `patterns/menu-03.html`

### menu-04 — `<div>` `.ease-smooth` `.flex` `.flex-col` `.max-h-[var(--available-height)]` `.min-w-[max(var(--menu-min-width,13.5rem),var(--anchor-width,0px))]` `.origin-(--transform-origin)`
- Utilisé sur **3** page(s) : `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/365f5a2a-daa6-420c-a768-ab8fca76b7bb.html`, `dossier sans titre/5bad8cfe-ccb8-432e-9096-12d9506f9982.html`
- Contient : Sélecteur / liste de choix
- Usages relevés : « Look up See Meta ads Add Brandtracker Similar Shops Products Copy shop URL Hide  » ; « In Ordner verschieben In neuem Tab öffnen Aus Brandtracker entfernen »
- Extrait : `patterns/menu-04.html`

### menu-05 — `<div>` `.animate-none!` `.ease-smooth` `.flex` `.flex-col` `.float-motion` `.min-w-64`
- Utilisé sur **3** page(s) : `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html`, `dossier sans titre/8aca4560-4f10-4386-8dfd-3da2e5dfb4ff.html`, `dossier sans titre/f7275d23-b1e3-4650-bc6a-710d397ffb95.html`
- Contient : Sélecteur / liste de choix
- Usages relevés : « Invite a friend and win 1 month Workspace UseWok1 Become an affiliate Personal p » ; « D d app.trendtrack.io/07ea2bf3-486b-4bc7-bc5f-795f3fc27955 D d app.trendtrack.io » ; « Help centre Replay the tour What's new Status »
- Extrait : `patterns/menu-05.html`

### menu-06 — `<div>` `.globalnav-menu-list`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « Acheter »
- Extrait : `patterns/menu-06.html`

### menu-07 — `<div>` `.animate-none!` `.ease-smooth` `.flex` `.flex-col` `.float-motion` `.max-h-[var(--available-height)]`
- Utilisé sur **1** page(s) : `dossier sans titre/81493863-825e-4f88-b2d9-c5f72b3ca10e.html`
- Contient : Sélecteur / liste de choix
- Usages relevés : « Home Explorer Shop analytics Folders Trackers Trends Settings Creator What's new »
- Extrait : `patterns/menu-07.html`

### menu-08 — `<div>` `.animate-none!` `.ease-smooth` `.flex` `.flex-col` `.float-motion` `.max-h-[var(--available-height)]`
- Utilisé sur **1** page(s) : `dossier sans titre/de228c26-a69a-4914-850b-107716dedff3.html`
- Contient : Sélecteur / liste de choix
- Usages relevés : « Open in new tab Add to favorites Access Copy link Edit folder New sub-folder Dup »
- Extrait : `patterns/menu-08.html`

### menu-09 — `<div>` `.animate-none!` `.ease-smooth` `.flex` `.flex-col` `.float-motion` `.min-w-44`
- Utilisé sur **1** page(s) : `dossier sans titre/e5539686-29cf-4ae9-8b12-d77ebbb1e79a.html`
- Contient : Sélecteur / liste de choix
- Usages relevés : « English Français Español Português Deutsch Nederlands Italiano 简体中文 »
- Extrait : `patterns/menu-09.html`


## <a id="select"></a>Sélecteur / liste de choix

### select-01 — `<select>` 
- Utilisé sur **201** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html` …
- Usages relevés : « Jdd's Workspace » ; « d d d d d d d d d d d d d UseWok1 UseWok1 Antoine Valton's Workspace » ; « Antoine Valton's Workspace »
- Extrait : `patterns/select-01.html`

### select-02 — `<button>` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press` `.group/button`
- Utilisé sur **166** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html` …
- Usages relevés : « Search » ; « Search by image » ; « 6 linked shops » ; « Clear » ; « Previous month » ; « Next month » ; « Save to folder » ; « Landing page preview »
- Extrait : `patterns/select-02.html`

### select-03 — `<button>` `.bg-background` `.bg-clip-border` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **160** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html` …
- Usages relevés : « Submit an idea » ; « Look Meta landing pages » ; « Folders » ; « Tracker » ; « Hidden » ; « Partner mix » ; « Try again » ; « Connect a tool »
- Extrait : `patterns/select-03.html`

### select-04 — `<button>` `.bg-background` `.bg-clip-border` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **135** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html` …
- Usages relevés : « EU/UK settings » ; « Library settings » ; « Réglages EU/UK » ; « EU/UK-Einstellungen » ; « Bibliothekseinstellungen » ; « Paramètres de la bibliothèque »
- Extrait : `patterns/select-04.html`

### select-05 — `<button>` `.bg-background` `.bg-clip-border` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **96** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html` …
- Usages relevés : « Copy link » ; « Back to n » ; « New sub-folder » ; « New search » ; « Read the full changelog » ; « Apply »
- Extrait : `patterns/select-05.html`

### select-06 — `<button>` `.bg-background` `.bg-clip-border` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **96** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html` …
- Usages relevés : « Save to folder for theoodie.com/collections/game-of-thrones » ; « More for theoodie.com/collections/game-of-thrones » ; « Save to folder for theoodie.com/collections/oodie-pj-sets » ; « More folder actions » ; « Show folders sidebar » ; « Save to folder for The Oodie » ; « More for The Oodie » ; « Save to folder for Dr. Squatch »
- Extrait : `patterns/select-06.html`

### select-07 — `<button>` `.bg-clip-padding` `.bg-transparent` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **84** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html` …
- Usages relevés : « Page type » ; « Access » ; « Items » ; « Campaign » ; « Flow » ; « Category » ; « Promotion Type » ; « Event »
- Extrait : `patterns/select-07.html`

### select-08 — `<span>` `.blur-2xs` `.select-none`
- Utilisé sur **80** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html` …
- Usages relevés : « 00 »
- Extrait : `patterns/select-08.html`

### select-09 — `<button>` `.bg-brand-solid` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **78** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/219332d6-1243-44fb-a789-d585a6b48122.html` …
- Usages relevés : « See plans » ; « Ajouter des shops »
- Extrait : `patterns/select-09.html`

### select-10 — `<div>` `.bg-tabs-bar` `.gap-0.5` `.group/tabs-list` `.h-control-md` `.inline-flex` `.items-center`
- Utilisé sur **68** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html` …
- Usages relevés : « Shop display view » ; « Refer Your referrals Apply a code » ; « Folder layout » ; « svg]:size-3.5"> svg]:size-3.5"> svg]:size-3.5"> svg]:size-3.5"> svg]:size-3.5">  » ; « Explorer result layout » ; « Shop-Ansicht » ; « svg]:size-3.5"> All svg]:size-3.5"> Meta svg]:size-3.5"> TikTok svg]:size-3.5">  » ; « Mode d’affichage des shops »
- Extrait : `patterns/select-10.html`

### select-11 — `<div>` `.bg-tabs-bar` `.gap-0.5` `.group/tabs-list` `.h-7!` `.h-control-md` `.inline-flex`
- Utilisé sur **50** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html`, `dossier sans titre/219332d6-1243-44fb-a789-d585a6b48122.html` …
- Usages relevés : « View » ; « Preview device »
- Extrait : `patterns/select-11.html`

### select-12 — `<th>` `.align-middle` `.bg-muted` `.cursor-grab` `.duration-instant` `.ease-smooth` `.font-medium`
- Utilisé sur **47** page(s) : `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/29f3c618-ac6a-4f8c-beff-ca76c32b78d3.html` …
- Usages relevés : « *:last-child]:truncate"> *:last-child]:truncate"> *:last-child]:truncate"> *:las » ; « *:last-child]:truncate"> *:last-child]:truncate"> *:last-child]:truncate"> All a » ; « *:last-child]:truncate"> *:last-child]:truncate"> All activity All trackers Nov  » ; « *:last-child]:truncate"> All activity All trackers Nov 18 → Dec 17 Dec 16, 2026  » ; « *:last-child]:truncate"> Niche svg]:pointer-events-none [&>svg]:shrink-0 [&>svg] » ; « *:last-child]:truncate"> Best sellers *:last-child]:truncate"> Revenue/mo *:last » ; « *:last-child]:truncate"> Revenue/mo *:last-child]:truncate"> Visits/mo *:last-ch » ; « *:last-child]:truncate"> Visits/mo *:last-child]:truncate"> Meta *:last-child]:t »
- Extrait : `patterns/select-12.html`

### select-13 — `<span>` `.border` `.border-transparent` `.font-medium` `.gap-1.5` `.h-full` `.inline-flex`
- Utilisé sur **46** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html`, `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html`, `dossier sans titre/32d9e8b8-4cae-4e88-b444-ae09cf6674d5.html` …
- Usages relevés : « Spend » ; « All » ; « Private » ; « Team » ; « 3 » ; « 4 » ; « 5 » ; « S »
- Extrait : `patterns/select-13.html`

### select-14 — `<button>` `.bg-background` `.bg-clip-border` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **44** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html` …
- Usages relevés : « History » ; « Add to favorites » ; « Share » ; « Clear » ; « Remove from favorites » ; « Copy link Copy link » ; « Copy » ; « Clear filters »
- Extrait : `patterns/select-14.html`

### select-15 — `<button>` `.absolute` `.bg-clip-padding` `.bg-transparent` `.border` `.border-transparent` `.duration-[var(--press-dur)]`
- Utilisé sur **41** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/2a9e8065-d74c-4d76-9351-277ef225d421.html` …
- Usages relevés : « Open theoodie.com/collections/game-of-thrones » ; « Open theoodie.com/collections/oodie-pj-sets » ; « Open We’ve done your to-do list » ; « Open We all love a sale! » ; « Open FLASH SALE ALERT ⚡️️ deeper discounts » ; « Open Rethinking this sale 👀 » ; « Open Don't just take our word for it 🖤 » ; « Open WARNING! 1/2 Price Oodie™ Originals* »
- Extrait : `patterns/select-15.html`

### select-16 — `<button>` `.bg-brand-solid` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **41** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html` …
- Usages relevés : « Voir les plans » ; « See plans » ; « View all » ; « 1 more countries » ; « 14 more countries » ; « Download 9 » ; « 118 more countries » ; « 13 more countries »
- Extrait : `patterns/select-16.html`

### select-17 — `<a>` `.bg-card` `.bg-clip-border` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **40** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « Meta Ads Library · Ouvrir dans la Meta Ads Library » ; « Meta Ads Library · Open in Meta Ads Library »
- Extrait : `patterns/select-17.html`

### select-18 — `<button>` `.bg-card` `.bg-clip-border` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **40** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « Brandback Machine » ; « Copier le lien » ; « Copy link »
- Extrait : `patterns/select-18.html`

### select-19 — `<button>` `.bg-brand-solid` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **39** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/12eede58-6647-47dd-bcb0-e54da8ecf9e8.html` …
- Usages relevés : « Add shops » ; « Send for review » ; « Try again » ; « Shops hinzufügen » ; « Submit an idea » ; « Comment » ; « Try Trendtrack TV » ; « Ajouter des shops »
- Extrait : `patterns/select-19.html`

### select-20 — `<a>` `.bg-brand-solid` `.bg-clip-padding` `.border` `.border-r-0` `.border-transparent` `.duration-[var(--press-dur)]`
- Utilisé sur **39** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « Shop analytics »
- Extrait : `patterns/select-20.html`

### select-21 — `<button>` `.bg-brand-solid` `.bg-clip-padding` `.border` `.border-l-0` `.border-transparent` `.duration-[var(--press-dur)]`
- Utilisé sur **39** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « Linked shops »
- Extrait : `patterns/select-21.html`

### select-22 — `<button>` `.bg-clip-padding` `.bg-transparent` `.border` `.border-transparent` `.cursor-not-allowed` `.duration-[var(--press-dur)]`
- Utilisé sur **34** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html`, `dossier sans titre/32d9e8b8-4cae-4e88-b444-ae09cf6674d5.html` …
- Usages relevés : « Growth (Ads) » ; « Language » ; « Shopify App » ; « Pixels » ; « Reach » ; « Growth (Reach) » ; « Advertisers » ; « Spend »
- Extrait : `patterns/select-22.html`

### select-23 — `<button>` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press` `.font-medium`
- Utilisé sur **31** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html`, `dossier sans titre/2b73119f-6a37-49d4-93a4-7a33cdaa28e0.html` …
- Usages relevés : « Create folder » ; « Ordner erstellen » ; « Zurück » ; « See all notifications » ; « Später entscheiden » ; « Créer un dossier »
- Extrait : `patterns/select-23.html`

### select-24 — `<button>` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press` `.flex-1`
- Utilisé sur **27** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/12eede58-6647-47dd-bcb0-e54da8ecf9e8.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html`, `dossier sans titre/29f3c618-ac6a-4f8c-beff-ca76c32b78d3.html` …
- Usages relevés : « Search shops… » ; « Rechercher des shops… »
- Extrait : `patterns/select-24.html`

### select-25 — `<button>` `.bg-brand-solid` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **27** page(s) : `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/29f3c618-ac6a-4f8c-beff-ca76c32b78d3.html`, `dossier sans titre/2c1afadc-2b3c-4a6f-b467-36be7e849532.html`, `dossier sans titre/2f57a684-57a5-4d98-85ae-0cc410922130.html` …
- Usages relevés : « Apply » ; « See plans » ; « Unlock Shop analytics » ; « Tarif wählen » ; « Weiter » ; « Suggest a partner » ; « Upgrade plan » ; « Choose plan »
- Extrait : `patterns/select-25.html`

### select-26 — `<div>` `.cursor-pointer` `.flex` `.gap-3` `.items-center` `.outline-none` `.px-2`
- Utilisé sur **26** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html`, `dossier sans titre/365f5a2a-daa6-420c-a768-ab8fca76b7bb.html` …
- Usages relevés : « Open in new tab » ; « Open details » ; « Shop analytics » ; « Ads to this page » ; « Copy capture » ; « Copy landing URL » ; « Download capture » ; « Open landing page »
- Extrait : `patterns/select-26.html`

### select-27 — `<button>` `.bg-clip-padding` `.bg-transparent` `.border` `.border-transparent` `.cursor-pointer` `.duration-[var(--press-dur)]`
- Utilisé sur **26** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html`, `dossier sans titre/3632797b-0778-4ad4-820e-6e500d5862b6.html` …
- Usages relevés : « Visits/mo » ; « Growth (Traffic) » ; « Est. Revenue » ; « Products Count » ; « Subscription » ; « Origin » ; « Niche » ; « Creation Date »
- Extrait : `patterns/select-27.html`

### select-28 — `<button>` `.bg-background` `.border` `.border-transparent` `.flex` `.gap-1.5` `.h-control-sm`
- Utilisé sur **24** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html` …
- Usages relevés : « General access » ; « Activity type »
- Extrait : `patterns/select-28.html`

### select-29 — `<button>` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press` `.gap-1`
- Utilisé sur **23** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html` …
- Usages relevés : « Invite a friend » ; « Save preset » ; « Translate » ; « Copy all » ; « Banger » ; « On target » ; « Idea to steal » ; « Worth a look »
- Extrait : `patterns/select-29.html`

### select-30 — `<button>` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press` `.focus-proxy`
- Utilisé sur **23** page(s) : `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html`, `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html` …
- Usages relevés : « New folder » ; « Collapse Products » ; « Collapse n » ; « More folder actions: n » ; « New sub-folder: n » ; « More folder actions: hj » ; « Collapse Shops » ; « Expand hj »
- Extrait : `patterns/select-30.html`

### select-31 — `<button>` `.-translate-y-1/2` `.absolute` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]`
- Utilisé sur **23** page(s) : `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html`, `dossier sans titre/219332d6-1243-44fb-a789-d585a6b48122.html`, `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/44bc2fa2-5404-42a6-8cee-43c2c5d86d99.html` …
- Usages relevés : « Clear Media Type filter » ; « Clear Status filter » ; « Clear Reactions » ; « Clear Ad Creation Date filter » ; « Clear CTA filter » ; « Clear Language filter » ; « Clear Landing Pages filter » ; « Clear Active ads filter »
- Extrait : `patterns/select-31.html`

### select-32 — `<button>` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press` `.focus-proxy`
- Utilisé sur **20** page(s) : `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html`, `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/50135ec0-6a12-4e3e-8bb2-15b9fbb445fc.html` …
- Caché (fermé) dans la capture, structure conservée
- Usages relevés : « New folder: Products » ; « New folder: Shops » ; « New folder: Multi-type »
- Extrait : `patterns/select-32.html`

### select-33 — `<button>` `.bg-clip-padding` `.bg-eu` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **20** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html`, `dossier sans titre/43fc0f65-9ec6-42dd-b0f7-25de461ba950.html` …
- Usages relevés : « 25 more countries » ; « View all »
- Extrait : `patterns/select-33.html`

### select-34 — `<button>` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press` `.group/button`
- Utilisé sur **19** page(s) : `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html`, `dossier sans titre/2b73119f-6a37-49d4-93a4-7a33cdaa28e0.html`, `dossier sans titre/42ea9899-ff09-4ef4-bf32-0e2df6152c93.html`, `dossier sans titre/44657091-b335-4ed1-88b7-667aa849fcac.html` …
- Usages relevés : « Search this folder » ; « Previous month » ; « Next month » ; « Collapse the rail » ; « Remove from comparison »
- Extrait : `patterns/select-34.html`

### select-35 — `<a>` `.bg-background` `.bg-clip-border` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **18** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : « Open · whispore.com/products/anti-bad-breath-herbal-gel-supplement-by-whispore%E » ; « Ouvrir · funpunch.com/products/funpunch%C2%AE-rage-bag » ; « Open · funpunch.com/products/funpunch%C2%AE-rage-bag » ; « Open · getsistera.com/products/bamboo-briefs-high-absorbency » ; « Open in Claude »
- Extrait : `patterns/select-35.html`

### select-36 — `<button>` `.bg-background` `.bg-clip-border` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press`
- Utilisé sur **17** page(s) : `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/2a9e8065-d74c-4d76-9351-277ef225d421.html`, `dossier sans titre/2c1afadc-2b3c-4a6f-b467-36be7e849532.html`, `dossier sans titre/3189981a-863d-465f-9b1a-226cf7a96848.html`, `dossier sans titre/3190f38d-c322-4aff-a020-e7d027e6b7a2.html` …
- Usages relevés : « See More » ; « Produkte im Aufwind » ; « Wettbewerber beobachten » ; « Angles und Hooks » ; « Einer Nische folgen » ; « E-Mails und Landing Pages vergleichen » ; « Conversion » ; « Tracking »
- Extrait : `patterns/select-36.html`

### select-37 — `<kbd>` `.bg-muted` `.font-medium` `.font-sans` `.gap-1` `.h-5` `.inline-flex`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : « / » ; « Space » ; « L » ; « B » ; « D » ; « C » ; « M » ; « ↵ »
- Extrait : `patterns/select-37.html`

### select-38 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-md` `.min-w-0` `.outline-none`
- Utilisé sur **16** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html`, `dossier sans titre/365f5a2a-daa6-420c-a768-ab8fca76b7bb.html`, `dossier sans titre/3895203d-4345-4549-97d8-168d04bfad92.html`, `dossier sans titre/5bad8cfe-ccb8-432e-9096-12d9506f9982.html` …
- Usages relevés : « Search shops · Search shops » ; « Shops suchen · Shops suchen » ; « Rechercher une boutique · Rechercher une boutique »
- Extrait : `patterns/select-38.html`

### select-39 — `<button>` `.bg-clip-padding` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-press` `.gap-1`
- Utilisé sur **14** page(s) : `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html`, `dossier sans titre/2b73119f-6a37-49d4-93a4-7a33cdaa28e0.html`, `dossier sans titre/44657091-b335-4ed1-88b7-667aa849fcac.html` …
- Usages relevés : « Load more (46) » ; « Back to today » ; « Load more (69) »
- Extrait : `patterns/select-39.html`

### select-40 — `<div>` `.absolute` `.inset-0` `.select-none` `.touch-pan-y`
- Utilisé sur **14** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/select-40.html`


## <a id="date"></a>Calendrier / choix de date

### date-01 — `<div>` `.bg-transparent` `.flex` `.flex-auto` `.flex-col` `.max-h-[min(480px,var(--available-height,480px))]` `.max-w-[calc(var(--app-vw)-24px)]`
- Utilisé sur **3** page(s) : `dossier sans titre/357c0a55-820f-497a-a988-e893fefd1ae9.html`, `dossier sans titre/cbce03c2-9fa8-4e22-b26f-e183f5865a20.html`, `dossier sans titre/f782cf6a-f794-4678-b876-fcc1cbb9167c.html`
- Usages relevés : « Start »
- Extrait : `patterns/date-01.html`

### date-02 — `<div>` `.bg-[var(--calendar-range-band,var(--brand-tint))]` `.flex` `.h-8` `.items-center` `.justify-center` `.relative`
- Utilisé sur **1** page(s) : `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`
- Usages relevés : « 18 »
- Extrait : `patterns/date-02.html`

### date-03 — `<button>` `.bg-[var(--calendar-range-edge,var(--brand-solid))]` `.duration-instant` `.ease-out` `.flex` `.font-semibold` `.items-center`
- Utilisé sur **1** page(s) : `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`
- Usages relevés : « Wednesday, November 18, 2026 » ; « Thursday, December 17, 2026 »
- Extrait : `patterns/date-03.html`

### date-04 — `<div>` `.bg-[var(--calendar-range-band,var(--brand-tint))]` `.flex` `.h-8` `.items-center` `.justify-center` `.relative`
- Utilisé sur **1** page(s) : `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`
- Usages relevés : « 19 »
- Extrait : `patterns/date-04.html`

### date-05 — `<div>` `.bg-[var(--calendar-range-band,var(--brand-tint))]` `.flex` `.h-8` `.items-center` `.justify-center` `.relative`
- Utilisé sur **1** page(s) : `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`
- Usages relevés : « 22 »
- Extrait : `patterns/date-05.html`

### date-06 — `<div>` `.bg-[var(--calendar-range-band,var(--brand-tint))]` `.flex` `.h-8` `.items-center` `.justify-center` `.relative`
- Utilisé sur **1** page(s) : `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`
- Usages relevés : « 30 »
- Extrait : `patterns/date-06.html`


## <a id="rating"></a>Notation (étoiles)

### rating-01 — `<div>` `.flex` `.flex-1` `.min-w-0` `.text-body` `.w-56`
- Utilisé sur **5** page(s) : `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/357c0a55-820f-497a-a988-e893fefd1ae9.html`, `dossier sans titre/bd62096c-0e72-4ede-8154-28d2907a0bbd.html`, `dossier sans titre/cbce03c2-9fa8-4e22-b26f-e183f5865a20.html`, `dossier sans titre/f782cf6a-f794-4678-b876-fcc1cbb9167c.html`
- Usages relevés : « Start month »
- Extrait : `patterns/rating-01.html`

### rating-02 — `<textarea>` `.bg-transparent` `.flex-1` `.max-h-24` `.min-h-7` `.min-w-0` `.outline-none`
- Utilisé sur **4** page(s) : `dossier sans titre/2ae04b53-3289-4d89-a90c-97c4de04aa9b.html`, `dossier sans titre/71f1b85c-b729-4a6c-8b59-79fb1b079701.html`, `dossier sans titre/a04e35a1-6f0c-4d3c-a13f-7b5975781ad3.html`, `dossier sans titre/b55546fa-8239-41bd-b43e-f28a17b859c4.html`
- Usages relevés : « Add a note… · Add a note… »
- Extrait : `patterns/rating-02.html`

### rating-03 — `<ul>` 
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « Notes de bas de page »
- Extrait : `patterns/rating-03.html`

### rating-04 — `<input>` 
- Utilisé sur **1** page(s) : `dossier sans titre/a46a1755-35ea-4142-85cb-7f3001c734b7.html`
- Usages relevés : « Minimum Rating » ; « Maximum Rating »
- Extrait : `patterns/rating-04.html`


## <a id="slider"></a>Curseur (slider)

### slider-01 — `<span>` `.block` `.outline-none` `.relative` `.rounded-sm`
- Utilisé sur **48** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/29f3c618-ac6a-4f8c-beff-ca76c32b78d3.html` …
- Usages relevés : « Visits/mo · 10M → 52M » ; « Active ads · 6.3K → 8.4K » ; « Visits/mo · 1.4M → 2.7M » ; « Active ads · 2.1K → 1.7K » ; « Visits/mo · 339K → 2.3M » ; « Active ads · 94 → 132 » ; « Visits/mo · 541K → 2.2M » ; « Active ads · 193 → 194 »
- Extrait : `patterns/slider-01.html`

### slider-02 — `<input>` 
- Utilisé sur **15** page(s) : `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html`, `dossier sans titre/2ccba22a-ebf0-4be7-bf5e-6db3a8020359.html`, `dossier sans titre/4337373b-3c1d-42c8-a2b2-b95155a024b3.html`, `dossier sans titre/4c505fd6-42ad-45ec-8a4d-bd1e6e6935fa.html`, `dossier sans titre/52c3e3b7-0d4f-4fc4-97b0-5ab589bb1cd6.html` …
- Usages relevés : « ad rank » ; « Number of subscribed referrals » ; « Minimum traffic » ; « Maximum traffic » ; « Minimum age » ; « Maximum age » ; « Minimum active ads » ; « Maximum active ads »
- Extrait : `patterns/slider-02.html`

### slider-03 — `<input>` `.-rotate-90` `.accent-surface-dark-foreground` `.appearance-none` `.bg-on-media-track` `.cursor-pointer` `.h-1`
- Utilisé sur **14** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : « Volume »
- Extrait : `patterns/slider-03.html`

### slider-04 — `<div>` `.absolute` `.bottom-0` `.cursor-pointer` `.duration-quick` `.ease-(--ease-smooth)` `.flex`
- Utilisé sur **14** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : « Position dans la vidéo » ; « Video position »
- Extrait : `patterns/slider-04.html`


## <a id="switch"></a>Interrupteur (switch / toggle)

### switch-01 — `<span>` `.border` `.border-transparent` `.duration-[var(--press-dur)]` `.ease-[var(--press-ease)]` `.group/switch` `.inline-flex`
- Utilisé sur **9** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html`, `dossier sans titre/5854f592-4573-4b2b-a7a8-a4bf698de7b8.html`, `dossier sans titre/6c502f58-6725-40f7-beee-b4ace07f4fe0.html`, `dossier sans titre/7679bae4-a617-485e-b901-49385311ef3d.html` …
- Usages relevés : « Only Brandtracked » ; « Only viewed » ; « Only looked up » ; « Creative mode »
- Extrait : `patterns/switch-01.html`

### switch-02 — `<button>` `.-ml-1` `.cursor-pointer` `.flex` `.gap-1.5` `.group/rank-chart-toggle` `.h-7`
- Utilisé sur **3** page(s) : `dossier sans titre/b2ef4a25-8c62-4f71-9272-45d49bb040c2.html`, `dossier sans titre/c6fbab87-c6bb-4d6b-98b9-17ab52c79e27.html`, `dossier sans titre/e76f4dfc-fdb1-4fbf-8411-f62dab68d61b.html`
- Usages relevés : « Rank Historic »
- Extrait : `patterns/switch-02.html`


## <a id="check"></a>Case à cocher / bouton radio

### check-01 — `<input>` 
- Utilisé sur **117** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html` …
- Usages relevés : —
- Extrait : `patterns/check-01.html`

### check-02 — `<span>` `.bg-card` `.border` `.border-tt-line` `.cursor-[inherit]` `.duration-100` `.flex`
- Utilisé sur **68** page(s) : `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html` …
- Usages relevés : —
- Extrait : `patterns/check-02.html`

### check-03 — `<button>` `.font-medium` `.gap-1.5` `.h-full` `.inline-flex` `.items-center` `.px-3`
- Utilisé sur **57** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « Ads mondiales » ; « Global Ads, 141 / 7.9K » ; « Global Ads, 94 / 6K » ; « Global Ads, 484 » ; « Global Ads, 5.4K » ; « EU Ads · Spend, 0 / 1 » ; « Reach, 1 of 484 (0%) »
- Extrait : `patterns/check-03.html`

### check-04 — `<button>` `.cursor-pointer` `.font-medium` `.gap-1.5` `.h-full` `.inline-flex` `.items-center`
- Utilisé sur **57** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « EU Ads · Portée » ; « EU Ads · Spend, 0 / 1 » ; « EU Ads · Reach, 0 / 1 » ; « Reach, 1 of 484 (0%) » ; « Reach, 1.4K of 5.4K (27%) » ; « Global Ads, 141 / 7.9K » ; « Global Ads, 484 »
- Extrait : `patterns/check-04.html`

### check-05 — `<div>` `.bg-muted/60` `.border` `.border-border` `.gap-0.5` `.h-9` `.inline-flex`
- Utilisé sur **54** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « Mode des analyses Meta Ads » ; « Meta Ads insight mode » ; « Google insights mode »
- Extrait : `patterns/check-05.html`

### check-06 — `<input>` 
- Utilisé sur **52** page(s) : `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html`, `dossier sans titre/2c1afadc-2b3c-4a6f-b467-36be7e849532.html`, `dossier sans titre/2ccba22a-ebf0-4be7-bf5e-6db3a8020359.html` …
- Usages relevés : —
- Extrait : `patterns/check-06.html`

### check-07 — `<span>` `.bg-card` `.border` `.border-(--series)` `.cursor-pointer` `.duration-100` `.flex`
- Utilisé sur **51** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « Keep Active ads on the chart » ; « Keep Ads Launched on the chart » ; « Keep Spend on the chart » ; « Active Partners » ; « Active partnership ads » ; « Partnership mix » ; « Keep Active TikToks on the chart » ; « Keep Posts on the chart »
- Extrait : `patterns/check-07.html`

### check-08 — `<span>` `.bg-card` `.border` `.border-control-border-strong` `.cursor-pointer` `.duration-100` `.flex`
- Utilisé sur **35** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html` …
- Usages relevés : « Include United States » ; « Exclude United States » ; « Include United Kingdom » ; « Exclude United Kingdom » ; « Include Canada » ; « Exclude Canada » ; « Include Australia » ; « Exclude Australia »
- Extrait : `patterns/check-08.html`

### check-09 — `<span>` `.bg-card` `.border` `.border-control-border-strong` `.cursor-[inherit]` `.duration-100` `.flex`
- Utilisé sur **27** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html`, `dossier sans titre/3632797b-0778-4ad4-820e-6e500d5862b6.html` …
- Usages relevés : —
- Extrait : `patterns/check-09.html`

### check-10 — `<div>` `.-ml-1.5` `.flex` `.gap-1` `.items-center` `.min-w-0`
- Utilisé sur **26** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html`, `dossier sans titre/3632797b-0778-4ad4-820e-6e500d5862b6.html` …
- Usages relevés : « Sort countries »
- Extrait : `patterns/check-10.html`

### check-11 — `<button>` `.duration-150` `.ease-out` `.font-medium` `.outline-none` `.px-1.5` `.py-0.5`
- Utilisé sur **26** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html`, `dossier sans titre/3632797b-0778-4ad4-820e-6e500d5862b6.html` …
- Usages relevés : « Usage » ; « Recent » ; « A–Z »
- Extrait : `patterns/check-11.html`

### check-12 — `<button>` `.flex` `.flex-none` `.items-center` `.min-h-9` `.outline-none` `.pl-1`
- Utilisé sur **26** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html`, `dossier sans titre/3632797b-0778-4ad4-820e-6e500d5862b6.html` …
- Usages relevés : « Fashion » ; « Arts &amp; Hobbies »
- Extrait : `patterns/check-12.html`

### check-13 — `<div>` `.@container/scope` `.bg-surface-sunken` `.gap-0.5` `.h-control-md` `.inline-flex` `.items-center`
- Utilisé sur **22** page(s) : `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html`, `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html` …
- Usages relevés : « Folders view selector »
- Extrait : `patterns/check-13.html`

### check-14 — `<div>` `.bg-[var(--tabs-bar-bg)]` `.gap-0.5` `.h-control-sm` `.inline-flex` `.items-center` `.justify-center`
- Utilisé sur **11** page(s) : `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html`, `dossier sans titre/32d9e8b8-4cae-4e88-b444-ae09cf6674d5.html`, `dossier sans titre/3ae62b3d-eb25-472c-9b91-562c89442c61.html`, `dossier sans titre/618c4209-cbec-414e-8c1b-3e48fe7c1af1.html`, `dossier sans titre/7679bae4-a617-485e-b901-49385311ef3d.html` …
- Usages relevés : « Compare » ; « Comparison metric » ; « Media size » ; « Hidden »
- Extrait : `patterns/check-14.html`

### check-15 — `<span>` `.bg-card` `.border` `.border-tt-line` `.cursor-pointer` `.duration-100` `.flex`
- Utilisé sur **9** page(s) : `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/50135ec0-6a12-4e3e-8bb2-15b9fbb445fc.html`, `dossier sans titre/59c8c866-a2e9-411d-ab63-e216d5275df5.html`, `dossier sans titre/75f73cea-caf5-457a-9c49-4e9910e34c03.html`, `dossier sans titre/81aafa01-a9f8-41a2-a27a-26bec6283310.html` …
- Usages relevés : « Select n » ; « Select Likes » ; « Select hj »
- Extrait : `patterns/check-15.html`

### check-16 — `<div>` `.bg-[var(--tabs-bar-bg)]` `.gap-0.5` `.h-control-lg` `.inline-flex` `.items-center` `.justify-center`
- Utilisé sur **7** page(s) : `dossier sans titre/44ec43e5-3d3b-449d-ae48-73e5db17e3f3.html`, `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html`, `dossier sans titre/616ba2c7-7b19-4c22-ab4e-c7081d233b6f.html`, `dossier sans titre/9b886909-e580-4830-abf0-def987ca8529.html`, `dossier sans titre/b73444ab-866f-4630-9f88-c793d0aeea2a.html` …
- Usages relevés : « Layout » ; « Visibility » ; « Partner mix »
- Extrait : `patterns/check-16.html`

### check-17 — `<div>` `.bg-[var(--tabs-bar-bg)]` `.gap-0.5` `.h-control-md` `.inline-flex` `.items-center` `.justify-center`
- Utilisé sur **6** page(s) : `dossier sans titre/42ea9899-ff09-4ef4-bf32-0e2df6152c93.html`, `dossier sans titre/4a2a0a1f-5267-470d-8106-b85dd641ea04.html`, `dossier sans titre/7b0f7c59-9524-4cd8-9e02-986dc0ed3042.html`, `dossier sans titre/7be4a495-cdba-4f5f-9209-aaa0af6b85ee.html`, `dossier sans titre/a94b0f66-a3b8-48d3-9ff2-78a6a2508e1d.html` …
- Usages relevés : « Sort the ideas » ; « EU/UK metric »
- Extrait : `patterns/check-17.html`

### check-18 — `<div>` `.flex` `.flex-wrap` `.gap-3`
- Utilisé sur **5** page(s) : `dossier sans titre/2c1afadc-2b3c-4a6f-b467-36be7e849532.html`, `dossier sans titre/67ac5018-7e68-49b3-aa89-06e521e1ac25.html`, `dossier sans titre/b20753d7-09fc-4555-89fd-9d0f458d3ad9.html`, `dossier sans titre/cdddc1ee-c6f6-492b-9dfc-935c5e2d987b.html`, `dossier sans titre/dbfd2ceb-309e-4eee-a5f7-2bd1ef8fa29a.html`
- Usages relevés : « Was beschreibt dein Business am besten? » ; « Wie groß ist dein Team? » ; « Deine Rolle? » ; « Votre activité ? » ; « Vous êtes combien ? » ; « Votre rôle ? »
- Extrait : `patterns/check-18.html`

### check-19 — `<button>` `.bg-background` `.border` `.border-input` `.duration-150` `.ease-out` `.flex`
- Utilisé sur **4** page(s) : `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/43fc0f65-9ec6-42dd-b0f7-25de461ba950.html`, `dossier sans titre/4d384844-4986-4af5-a728-4edf0e4c7a66.html`, `dossier sans titre/98c1e169-1ffe-4cde-8ded-c2e448d0a974.html`
- Usages relevés : « Banger » ; « All » ; « Male » ; « Female » ; « Unknown » ; « Shop Now » ; « Order Now » ; « Sign Up »
- Extrait : `patterns/check-19.html`

### check-20 — `<button>` `.bg-background` `.border` `.border-brand-solid` `.duration-150` `.ease-out` `.flex`
- Utilisé sur **3** page(s) : `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/4d384844-4986-4af5-a728-4edf0e4c7a66.html`, `dossier sans titre/98c1e169-1ffe-4cde-8ded-c2e448d0a974.html`
- Usages relevés : « On target » ; « Learn More » ; « Video »
- Extrait : `patterns/check-20.html`

### check-21 — `<div>` `.flex` `.flex-wrap` `.gap-2.5`
- Utilisé sur **3** page(s) : `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html`, `dossier sans titre/9b886909-e580-4830-abf0-def987ca8529.html`, `dossier sans titre/c96b54f0-3590-45e1-9a02-123562cd5daa.html`
- Usages relevés : « Shops Products Ads Advertisers Emails Popups Landing pages Multi-type »
- Extrait : `patterns/check-21.html`

### check-22 — `<button>` `.bg-transparent` `.border` `.border-border` `.duration-[var(--press-dur)]` `.ease-[var(--press-ease)]` `.gap-1.5`
- Utilisé sur **3** page(s) : `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html`, `dossier sans titre/9b886909-e580-4830-abf0-def987ca8529.html`, `dossier sans titre/c96b54f0-3590-45e1-9a02-123562cd5daa.html`
- Usages relevés : « Shops » ; « Ads » ; « Advertisers » ; « Emails » ; « Popups » ; « Landing pages » ; « Multi-type »
- Extrait : `patterns/check-22.html`

### check-23 — `<div>` `.gap-1` `.grid`
- Utilisé sur **3** page(s) : `dossier sans titre/75f73cea-caf5-457a-9c49-4e9910e34c03.html`, `dossier sans titre/852cb505-da66-41c0-b4ed-67702ce48ec8.html`, `dossier sans titre/9916c590-e194-4757-858b-dbd717401118.html`
- Usages relevés : « All »
- Extrait : `patterns/check-23.html`

### check-24 — `<span>` `.bg-background` `.border` `.border-control-border-strong` `.flex` `.items-center` `.justify-center`
- Utilisé sur **3** page(s) : `dossier sans titre/75f73cea-caf5-457a-9c49-4e9910e34c03.html`, `dossier sans titre/852cb505-da66-41c0-b4ed-67702ce48ec8.html`, `dossier sans titre/9916c590-e194-4757-858b-dbd717401118.html`
- Usages relevés : —
- Extrait : `patterns/check-24.html`

### check-25 — `<div>` `.bg-black/25` `.border` `.border-foreground/20` `.gap-0.5` `.h-9` `.inline-flex`
- Utilisé sur **3** page(s) : `dossier sans titre/a532855d-fc93-44bb-bf8a-0f1cc30535c9.html`, `dossier sans titre/c6fbab87-c6bb-4d6b-98b9-17ab52c79e27.html`, `dossier sans titre/d241218d-1aba-4bdb-9f47-c778305418eb.html`
- Usages relevés : « Meta Ads insight mode » ; « Google insights mode »
- Extrait : `patterns/check-25.html`

### check-26 — `<div>` `.gap-2` `.grid` `.grid-cols-2`
- Utilisé sur **2** page(s) : `dossier sans titre/2ccba22a-ebf0-4be7-bf5e-6db3a8020359.html`, `dossier sans titre/afe03136-7756-46b8-bcb4-03db3f75bf97.html`
- Usages relevés : « MCP client »
- Extrait : `patterns/check-26.html`

### check-27 — `<button>` `.bg-background` `.border` `.border-border` `.duration-[var(--press-dur)]` `.ease-press` `.flex`
- Utilisé sur **2** page(s) : `dossier sans titre/2ccba22a-ebf0-4be7-bf5e-6db3a8020359.html`, `dossier sans titre/afe03136-7756-46b8-bcb4-03db3f75bf97.html`
- Usages relevés : « Claude » ; « ChatGPT » ; « Claude Code » ; « Codex » ; « Cursor » ; « Other »
- Extrait : `patterns/check-27.html`

### check-28 — `<div>` `.bg-[var(--tabs-bar-bg)]` `.gap-0.5` `.h-control-md` `.inline-flex` `.items-center` `.justify-center`
- Utilisé sur **2** page(s) : `dossier sans titre/4a2a0a1f-5267-470d-8106-b85dd641ea04.html`, `dossier sans titre/deb01f42-040e-4bf1-93b0-81b0e8100d85.html`
- Usages relevés : « Available billing periods »
- Extrait : `patterns/check-28.html`

### check-29 — `<button>` `.border` `.duration-[var(--press-dur)]` `.ease-[var(--press-ease)]` `.gap-1.5` `.h-9` `.inline-flex`
- Utilisé sur **2** page(s) : `dossier sans titre/9b886909-e580-4830-abf0-def987ca8529.html`, `dossier sans titre/c96b54f0-3590-45e1-9a02-123562cd5daa.html`
- Usages relevés : « Products »
- Extrait : `patterns/check-29.html`

### check-30 — `<span>` `.grid` `.outline-none` `.place-items-center` `.rounded-sm` `.shrink-0`
- Utilisé sur **2** page(s) : `dossier sans titre/b02f7933-b85f-40fb-8cf5-4b7b5cfcbec8.html`, `dossier sans titre/eaaa922e-d410-4c93-88d2-90e646113753.html`
- Usages relevés : « theoodie.com » ; « theoodie.co.nz » ; « theoodie.myshopify.com » ; « theoodie.co.uk » ; « ca.theoodie.com » ; « oodie.eu » ; « us.theoodie.com » ; « theoodie.de »
- Extrait : `patterns/check-30.html`

### check-31 — `<span>` `.border` `.border-surface-inverted-foreground/40` `.cursor-[inherit]` `.duration-[var(--dur-flash)]` `.flex` `.group/checkbox`
- Utilisé sur **2** page(s) : `dossier sans titre/b02f7933-b85f-40fb-8cf5-4b7b5cfcbec8.html`, `dossier sans titre/eaaa922e-d410-4c93-88d2-90e646113753.html`
- Usages relevés : —
- Extrait : `patterns/check-31.html`

### check-32 — `<div>` `."inline-flex`
- Utilisé sur **1** page(s) : `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html`
- Usages relevés : « Mode » ; « Based on »
- Extrait : `patterns/check-32.html`

### check-33 — `<span>` `.bg-background` `.border` `.border-control-border-strong` `.cursor-pointer` `.duration-100` `.flex`
- Utilisé sur **1** page(s) : `dossier sans titre/4c92331f-bce1-4bfa-80cb-c5f9e643d05c.html`
- Usages relevés : « Select the Dec 15, 2026 batch » ; « Select the Dec 14, 2026 batch » ; « Select the Dec 11, 2026 batch » ; « Select the Dec 10, 2026 batch » ; « Select the Dec 9, 2026 batch » ; « Select the Dec 8, 2026 batch » ; « Select the Dec 7, 2026 batch » ; « Select the Dec 6, 2026 batch »
- Extrait : `patterns/check-33.html`

### check-34 — `<div>` `.gap-1` `.grid` `.grid-cols-8`
- Utilisé sur **1** page(s) : `dossier sans titre/9b886909-e580-4830-abf0-def987ca8529.html`
- Usages relevés : « Folder icon »
- Extrait : `patterns/check-34.html`

### check-35 — `<button>` `.aspect-square` `.inline-grid` `.min-w-8` `.outline-none` `.place-items-center` `.rounded-lg`
- Utilisé sur **1** page(s) : `dossier sans titre/9b886909-e580-4830-abf0-def987ca8529.html`
- Usages relevés : « folder » ; « layers » ; « bookmark » ; « pin » ; « tag » ; « hashtag » ; « note » ; « notebook »
- Extrait : `patterns/check-35.html`

### check-36 — `<div>` `.bg-muted` `.gap-0.5` `.inline-flex` `.items-center` `.max-w-full` `.p-1`
- Utilisé sur **1** page(s) : `dossier sans titre/cdddc1ee-c6f6-492b-9dfc-935c5e2d987b.html`
- Usages relevés : « Abrechnungszeitraum »
- Extrait : `patterns/check-36.html`

### check-37 — `<button>` `.bg-background` `.flex` `.gap-1` `.items-center` `.outline-none` `.px-1.5`
- Utilisé sur **1** page(s) : `dossier sans titre/cdddc1ee-c6f6-492b-9dfc-935c5e2d987b.html`
- Usages relevés : « Monatlich »
- Extrait : `patterns/check-37.html`

### check-38 — `<button>` `.flex` `.gap-1` `.items-center` `.outline-none` `.px-1.5` `.py-1.5`
- Utilisé sur **1** page(s) : `dossier sans titre/cdddc1ee-c6f6-492b-9dfc-935c5e2d987b.html`
- Usages relevés : « Vierteljährlich -15% »
- Extrait : `patterns/check-38.html`


## <a id="tabs"></a>Onglets

### tabs-01 — `<span>` `.-inset-px` `.-z-10` `.absolute` `.bg-tabs-pill` `.opacity-0` `.pointer-events-none`
- Utilisé sur **199** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html` …
- Usages relevés : —
- Extrait : `patterns/tabs-01.html`

### tabs-02 — `<button>` `.border` `.border-transparent` `.font-medium` `.gap-1.5` `.group/tabs-trigger` `.inline-flex`
- Utilisé sur **174** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html` …
- Usages relevés : « Tracked Shops » ; « List » ; « Cards » ; « Recent » ; « Activity » ; « Gallery » ; « Flows & Campaigns » ; « Campaign Library »
- Extrait : `patterns/tabs-02.html`

### tabs-03 — `<div>` `.bg-transparent` `.gap-1` `.group/tabs-list` `.h-fit` `.inline-flex` `.items-center`
- Utilisé sur **118** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html` …
- Usages relevés : « Folder views » ; « Content surfaces » ; « Flows & Campaigns Campaign Library » ; « Analyses Bibliothèque d’ads Dossiers » ; « Insights Ad Library Ad Ranking Ad Content Landing Pages Partnership Folders » ; « Insights Ad Library Ad Ranking Creative Testing Ad Content Partnership Landing P » ; « Insights Google Ads Library Ranking » ; « Vues du dossier »
- Extrait : `patterns/tabs-03.html`

### tabs-04 — `<div>` `.bg-muted` `.gap-0` `.group/tabs-list` `.h-auto` `.inline-flex` `.items-center`
- Utilisé sur **51** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « Ad breakdown » ; « Content view » ; « Format » ; « Ad rank sort » ; « Sort by » ; « Latest ads source » ; « Winners mode » ; « Ranking sort »
- Extrait : `patterns/tabs-04.html`

### tabs-05 — `<button>` `.border` `.border-transparent` `.font-medium` `.gap-1.5` `.group/surface` `.group/tabs-trigger`
- Utilisé sur **18** page(s) : `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html`, `dossier sans titre/50135ec0-6a12-4e3e-8bb2-15b9fbb445fc.html`, `dossier sans titre/59c8c866-a2e9-411d-ab63-e216d5275df5.html`, `dossier sans titre/75f73cea-caf5-457a-9c49-4e9910e34c03.html` …
- Usages relevés : « Products 2 » ; « Meta 1 » ; « All 2 » ; « Shops 1 » ; « Multi-type 1 »
- Extrait : `patterns/tabs-05.html`

### tabs-06 — `<div>` `."group/tabs-list`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : « Sections de la pub » ; « Ad sections »
- Extrait : `patterns/tabs-06.html`

### tabs-07 — `<button>` `.border` `.border-transparent` `.flex-none` `.font-medium` `.gap-1.5` `.group/entity-tab`
- Utilisé sur **16** page(s) : `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/12eede58-6647-47dd-bcb0-e54da8ecf9e8.html`, `dossier sans titre/29f3c618-ac6a-4f8c-beff-ca76c32b78d3.html`, `dossier sans titre/2ae04b53-3289-4d89-a90c-97c4de04aa9b.html`, `dossier sans titre/2f57a684-57a5-4d98-85ae-0cc410922130.html` …
- Usages relevés : « Shops » ; « Products » ; « Ads » ; « Advertisers » ; « Emails » ; « Landing Pages » ; « This shop » ; « From this shop »
- Extrait : `patterns/tabs-07.html`

### tabs-08 — `<div>` `.bg-transparent` `.gap-3` `.group/tabs-list` `.h-control-md` `.inline-flex` `.items-center`
- Utilisé sur **12** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html`, `dossier sans titre/48268b1a-2449-4e81-ba43-cfa737aa1395.html`, `dossier sans titre/5a6ee4d9-9f1c-40ff-a6c3-62d121cdb12a.html`, `dossier sans titre/7f3f3c63-7f0d-48a7-8ea9-0d3e2ec20a03.html` …
- Usages relevés : « Recent Activity »
- Extrait : `patterns/tabs-08.html`

### tabs-09 — `<div>` `.bg-transparent` `.gap-6` `.group/tabs-list` `.h-11` `.inline-flex` `.items-center`
- Utilisé sur **10** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/2b73119f-6a37-49d4-93a4-7a33cdaa28e0.html`, `dossier sans titre/41dfb438-a39a-4c50-9b9d-6837716cbaa7.html`, `dossier sans titre/4e7ea5cc-248d-4697-891e-f33803a5c80e.html`, `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html` …
- Usages relevés : « Meta ad drawer tabs » ; « Popup drawer tabs » ; « Google ad drawer tabs » ; « Email drawer tabs »
- Extrait : `patterns/tabs-09.html`

### tabs-10 — `<div>` `.bg-transparent` `.gap-3` `.group/tabs-list` `.h-control-md` `.inline-flex` `.items-center`
- Utilisé sur **6** page(s) : `dossier sans titre/32d9e8b8-4cae-4e88-b444-ae09cf6674d5.html`, `dossier sans titre/618c4209-cbec-414e-8c1b-3e48fe7c1af1.html`, `dossier sans titre/61d0a2e7-4f32-4810-8759-9b23cee1357d.html`, `dossier sans titre/99093578-0081-41de-8b5b-f564d1c7668d.html`, `dossier sans titre/9fa88d9e-8517-4892-a297-b5e2f4de38ca.html` …
- Usages relevés : « Columns / Display » ; « Columns Display »
- Extrait : `patterns/tabs-10.html`

### tabs-11 — `<button>` `.border` `.border-transparent` `.flex-1` `.font-medium` `.gap-1.5` `.group/tabs-trigger`
- Utilisé sur **3** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/b66bfc1e-50ce-46e2-9d0e-c4168a0aff2e.html`, `dossier sans titre/bd82b315-e388-453c-a0d3-c44a3450081f.html`
- Usages relevés : « Refer » ; « Your referrals » ; « Apply a code »
- Extrait : `patterns/tabs-11.html`

### tabs-12 — `<div>` `.bg-muted` `.gap-0` `.grid` `.group/tabs-list` `.h-auto` `.items-center`
- Utilisé sur **1** page(s) : `dossier sans titre/ce24ed41-dd45-41d9-8525-9b61b15deb64.html`
- Usages relevés : « Ad platform »
- Extrait : `patterns/tabs-12.html`


## <a id="input"></a>Champ de saisie

### input-01 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-sm` `.min-w-0` `.outline-none`
- Utilisé sur **77** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html` …
- Usages relevés : « Search landing pages… · Search landing pages… » ; « Search subjects and content · Search subjects and content » ; « Search Keyword · Search Keyword » ; « Search the transcript · Search » ; « Search products · Search products » ; « Search popups · Search popups » ; « Add a keyword · Add a keyword »
- Extrait : `patterns/input-01.html`

### input-02 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-md` `.min-w-0` `.outline-none`
- Utilisé sur **66** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « Search countries, ISO codes and markets · Search » ; « Search niches · Search » ; « Search Keyword · Search Keyword » ; « Search... · Search... » ; « Ratio · Search » ; « Search the ideas · Search for an idea before submitting a new one » ; « Search folders by keyword · Filter folders... » ; « Search items and comments · Search items and comments »
- Extrait : `patterns/input-02.html`

### input-03 — `<input>` 
- Utilisé sur **48** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html` …
- Usages relevés : —
- Extrait : `patterns/input-03.html`

### input-04 — `<input>` `.sr-only`
- Utilisé sur **34** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/12eede58-6647-47dd-bcb0-e54da8ecf9e8.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html` …
- Usages relevés : « Image de l’avatar »
- Extrait : `patterns/input-04.html`

### input-05 — `<input>` `.bg-background` `.border` `.border-input` `.font-medium` `.h-control-sm` `.min-w-0`
- Utilisé sur **25** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/3632797b-0778-4ad4-820e-6e500d5862b6.html`, `dossier sans titre/4337373b-3c1d-42c8-a2b2-b95155a024b3.html` …
- Usages relevés : « Go to page »
- Extrait : `patterns/input-05.html`

### input-06 — `<input>` `.bg-transparent` `.caret-foreground` `.cursor-text` `.font-medium` `.outline-none` `.text-center`
- Utilisé sur **20** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html`, `dossier sans titre/43fc0f65-9ec6-42dd-b0f7-25de461ba950.html` …
- Usages relevés : « CPM »
- Extrait : `patterns/input-06.html`

### input-07 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-md` `.min-w-0` `.outline-none`
- Utilisé sur **15** page(s) : `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html`, `dossier sans titre/44bc2fa2-5404-42a6-8cee-43c2c5d86d99.html`, `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html` …
- Usages relevés : « Search folders · Search folders » ; « Search folders by keyword · Filter folders... » ; « Search Keyword · Search Keyword » ; « Search... · Search... »
- Extrait : `patterns/input-07.html`

### input-08 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-md` `.min-w-0` `.outline-none`
- Utilisé sur **8** page(s) : `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html`, `dossier sans titre/4337373b-3c1d-42c8-a2b2-b95155a024b3.html`, `dossier sans titre/52c3e3b7-0d4f-4fc4-97b0-5ab589bb1cd6.html`, `dossier sans titre/5794370b-9e9c-415d-afae-73fe1254593a.html`, `dossier sans titre/81aafa01-a9f8-41a2-a27a-26bec6283310.html` …
- Usages relevés : « Top » ; « Min · 0 » ; « Max · 50M+ » ; « Min · 18 » ; « Max · 65+ » ; « Max · 10K+ » ; « Max · 100+ » ; « Min · 1 »
- Extrait : `patterns/input-08.html`

### input-09 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-lg` `.min-w-0` `.outline-none`
- Utilisé sur **6** page(s) : `dossier sans titre/2c1afadc-2b3c-4a6f-b467-36be7e849532.html`, `dossier sans titre/67ac5018-7e68-49b3-aa89-06e521e1ac25.html`, `dossier sans titre/b20753d7-09fc-4555-89fd-9d0f458d3ad9.html`, `dossier sans titre/cdddc1ee-c6f6-492b-9dfc-935c5e2d987b.html`, `dossier sans titre/dbfd2ceb-309e-4eee-a5f7-2bd1ef8fa29a.html` …
- Usages relevés : —
- Extrait : `patterns/input-09.html`

### input-10 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-md` `.min-w-0` `.outline-none`
- Utilisé sur **5** page(s) : `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/357c0a55-820f-497a-a988-e893fefd1ae9.html`, `dossier sans titre/bd62096c-0e72-4ede-8154-28d2907a0bbd.html`, `dossier sans titre/cbce03c2-9fa8-4e22-b26f-e183f5865a20.html`, `dossier sans titre/f782cf6a-f794-4678-b876-fcc1cbb9167c.html`
- Usages relevés : « Start · Dec 17, 2026 » ; « End · Dec 17, 2026 »
- Extrait : `patterns/input-10.html`

### input-11 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-lg` `.min-w-0` `.outline-none`
- Utilisé sur **5** page(s) : `dossier sans titre/28f1b5e7-f41c-4ab8-a3e0-3db8765ba703.html`, `dossier sans titre/38b9f456-cccc-426e-9067-20a6d327dd26.html`, `dossier sans titre/47e32cf1-c5ec-45a2-9c38-b4eb7c707b98.html`, `dossier sans titre/c6faf320-3b7a-48f6-8b47-9be53888899d.html`, `dossier sans titre/de228c26-a69a-4914-850b-107716dedff3.html`
- Usages relevés : « Invite email · teammate@example.com »
- Extrait : `patterns/input-11.html`

### input-12 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-lg` `.min-w-0` `.outline-none`
- Utilisé sur **5** page(s) : `dossier sans titre/2c1afadc-2b3c-4a6f-b467-36be7e849532.html`, `dossier sans titre/67ac5018-7e68-49b3-aa89-06e521e1ac25.html`, `dossier sans titre/b20753d7-09fc-4555-89fd-9d0f458d3ad9.html`, `dossier sans titre/cdddc1ee-c6f6-492b-9dfc-935c5e2d987b.html`, `dossier sans titre/dbfd2ceb-309e-4eee-a5f7-2bd1ef8fa29a.html`
- Usages relevés : —
- Extrait : `patterns/input-12.html`

### input-13 — `<textarea>` `.bg-background` `.border` `.border-transparent` `.field-sizing-content` `.flex` `.min-h-16`
- Utilisé sur **5** page(s) : `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html`, `dossier sans titre/7b0f7c59-9524-4cd8-9e02-986dc0ed3042.html`, `dossier sans titre/9b886909-e580-4830-abf0-def987ca8529.html`, `dossier sans titre/c96b54f0-3590-45e1-9a02-123562cd5daa.html`
- Usages relevés : « Description (optional) · Add a description » ; « Add your context: what is your use case, how often does it come up? · Add your context: what is your use case, how often »
- Extrait : `patterns/input-13.html`

### input-14 — `<input>` `.bg-background` `.border` `.border-input` `.font-medium` `.h-control-lg` `.min-w-0`
- Utilisé sur **4** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/5a6ee4d9-9f1c-40ff-a6c3-62d121cdb12a.html`, `dossier sans titre/81493863-825e-4f88-b2d9-c5f72b3ca10e.html`, `dossier sans titre/b8806fda-54b8-4d15-9bcf-f32623b397fa.html`
- Usages relevés : « Idea title · Sum up your idea in one sentence · feature-request-summary »
- Extrait : `patterns/input-14.html`

### input-15 — `<textarea>` `.bg-background` `.border` `.border-transparent` `.field-sizing-content` `.flex` `.leading-relaxed`
- Utilisé sur **4** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/5a6ee4d9-9f1c-40ff-a6c3-62d121cdb12a.html`, `dossier sans titre/81493863-825e-4f88-b2d9-c5f72b3ca10e.html`, `dossier sans titre/b8806fda-54b8-4d15-9bcf-f32623b397fa.html`
- Usages relevés : « Description · What problem are you hitting, and when? For example: “I follow 12 competing shops and I have to open one t »
- Extrait : `patterns/input-15.html`

### input-16 — `<input>` 
- Utilisé sur **4** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/5a6ee4d9-9f1c-40ff-a6c3-62d121cdb12a.html`, `dossier sans titre/81493863-825e-4f88-b2d9-c5f72b3ca10e.html`, `dossier sans titre/b8806fda-54b8-4d15-9bcf-f32623b397fa.html`
- Caché (fermé) dans la capture, structure conservée
- Usages relevés : —
- Extrait : `patterns/input-16.html`

### input-17 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-sm` `.min-w-0` `.outline-none`
- Utilisé sur **4** page(s) : `dossier sans titre/2ccba22a-ebf0-4be7-bf5e-6db3a8020359.html`, `dossier sans titre/acb3fa29-4ffa-48cd-ab3e-2cf2449d2edf.html`, `dossier sans titre/afe03136-7756-46b8-bcb4-03db3f75bf97.html`, `dossier sans titre/dfecb301-a7ad-4672-b456-e9da1b94221a.html`
- Usages relevés : « Search settings · Search settings » ; « Rechercher dans les paramètres · Rechercher dans les paramètres »
- Extrait : `patterns/input-17.html`

### input-18 — `<input>` `.bg-background` `.border` `.border-input` `.flex-1` `.h-control-lg` `.min-w-0`
- Utilisé sur **4** page(s) : `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html`, `dossier sans titre/9b886909-e580-4830-abf0-def987ca8529.html`, `dossier sans titre/c96b54f0-3590-45e1-9a02-123562cd5daa.html`
- Usages relevés : « Sub-folder name » ; « e.g. Hooks beauty FR »
- Extrait : `patterns/input-18.html`

### input-19 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-md` `.min-w-0` `.outline-none`
- Utilisé sur **4** page(s) : `dossier sans titre/5e098f6a-ce20-4e54-9dc6-08c590802788.html`, `dossier sans titre/627da836-d0aa-412a-941c-0fffb61f6873.html`, `dossier sans titre/eb1ca31d-b1b8-4c7c-bc76-4ec58e0494c9.html`, `dossier sans titre/ecf8fd3e-ecb8-4f52-8c42-f4064203fb0a.html`
- Usages relevés : « Min · 0 » ; « Max · 10M+ » ; « Max · 10K+ »
- Extrait : `patterns/input-19.html`

### input-20 — `<input>` `.bg-transparent` `.outline-none`
- Utilisé sur **2** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/7be4a495-cdba-4f5f-9209-aaa0af6b85ee.html`
- Usages relevés : « CPM »
- Extrait : `patterns/input-20.html`

### input-21 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-md` `.min-w-0` `.outline-none`
- Utilisé sur **2** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/8b8e628f-54d5-4388-9080-24e16f2db5cc.html`
- Usages relevés : « Min. change · 20 »
- Extrait : `patterns/input-21.html`

### input-22 — `<input>` `.bg-card` `.border` `.border-tt-line` `.h-9` `.min-w-0` `.outline-none`
- Utilisé sur **2** page(s) : `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/f9ce5d3c-8fc2-4fdc-a5a8-cf68210a563d.html`
- Usages relevés : « Brands, niches, ads · Search »
- Extrait : `patterns/input-22.html`

### input-23 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-md` `.min-w-0` `.mt-2`
- Utilisé sur **2** page(s) : `dossier sans titre/3ae62b3d-eb25-472c-9b91-562c89442c61.html`, `dossier sans titre/df80cfff-c277-4a96-ba89-2c24f6234714.html`
- Usages relevés : « Search · Search »
- Extrait : `patterns/input-23.html`

### input-24 — `<input>` `.bg-transparent` `.flex-1` `.min-w-0` `.outline-none` `.text-body` `.text-foreground`
- Utilisé sur **2** page(s) : `dossier sans titre/b02f7933-b85f-40fb-8cf5-4b7b5cfcbec8.html`, `dossier sans titre/eaaa922e-d410-4c93-88d2-90e646113753.html`
- Usages relevés : « Search domains · Search domains »
- Extrait : `patterns/input-24.html`

### input-25 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-sm` `.min-w-0` `.outline-none`
- Utilisé sur **2** page(s) : `dossier sans titre/b20753d7-09fc-4555-89fd-9d0f458d3ad9.html`, `dossier sans titre/dbfd2ceb-309e-4eee-a5f7-2bd1ef8fa29a.html`
- Usages relevés : « Chercher un pays · Chercher un pays »
- Extrait : `patterns/input-25.html`

### input-26 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-lg` `.min-w-0` `.outline-none`
- Utilisé sur **2** page(s) : `dossier sans titre/b66bfc1e-50ce-46e2-9d0e-c4168a0aff2e.html`, `dossier sans titre/d06634f1-3cd8-41c5-9f6a-7ea154d52713.html`
- Usages relevés : « Redeem a referral code · e.g. TX7K92M » ; « Search columns · Search for a column… »
- Extrait : `patterns/input-26.html`

### input-27 — `<input>` `.bg-white/8` `.border-0` `.h-8` `.mb-1` `.outline-none` `.px-2`
- Utilisé sur **1** page(s) : `dossier sans titre/73bcac9f-9da9-433d-b9cc-808a34f81715.html`
- Usages relevés : « Search or create a tag · Search or create »
- Extrait : `patterns/input-27.html`

### input-28 — `<input>` `.globalnav-searchfield-input`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « Rechercher sur apple.com · Rechercher sur apple.com »
- Extrait : `patterns/input-28.html`

### input-29 — `<input>` `.bg-transparent` `.border-none` `.flex-1` `.min-w-0` `.outline-none` `.text-body`
- Utilisé sur **1** page(s) : `dossier sans titre/816e19ba-7564-4616-a097-0bdb8aeebf71.html`
- Usages relevés : « Folder name · Folder name »
- Extrait : `patterns/input-29.html`

### input-30 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-md` `.min-w-0` `.outline-none`
- Utilisé sur **1** page(s) : `dossier sans titre/9fc1a548-c392-4b45-9633-da4a110fbad7.html`
- Usages relevés : « Min. % · 0 »
- Extrait : `patterns/input-30.html`

### input-31 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-lg` `.min-w-0` `.outline-none`
- Utilisé sur **1** page(s) : `dossier sans titre/bd82b315-e388-453c-a0d3-c44a3450081f.html`
- Usages relevés : « Send invites · ana@example.com, bruno@example.com »
- Extrait : `patterns/input-31.html`

### input-32 — `<textarea>` `.bg-white/8` `.block` `.border-0` `.border-transparent` `.field-sizing-content` `.min-h-16`
- Utilisé sur **1** page(s) : `dossier sans titre/c3ee16a2-2c7d-4622-a5a5-9e8616594aee.html`
- Usages relevés : « Note · Add a note… »
- Extrait : `patterns/input-32.html`

### input-33 — `<input>` `.bg-transparent` `.font-semibold` `.outline-none` `.tabular-nums` `.text-body` `.w-10`
- Utilisé sur **1** page(s) : `dossier sans titre/c4f6c513-9a43-44d4-bb8a-344043bfca31.html`
- Usages relevés : « CPM »
- Extrait : `patterns/input-33.html`

### input-34 — `<input>` `.bg-background` `.border` `.border-input` `.h-control-lg` `.min-w-0` `.outline-none`
- Utilisé sur **1** page(s) : `dossier sans titre/cdddc1ee-c6f6-492b-9dfc-935c5e2d987b.html`
- Usages relevés : « www.ihre-website.de »
- Extrait : `patterns/input-34.html`


## <a id="table"></a>Tableau

### table-01 — `<table>` `.caption-bottom` `.tabular-nums` `.text-caption` `.w-max`
- Utilisé sur **51** page(s) : `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/29f3c618-ac6a-4f8c-beff-ca76c32b78d3.html` …
- Usages relevés : « *:last-child]:truncate"> *:last-child]:truncate"> *:last-child]:truncate"> *:las » ; « Explorer shop search results *:last-child]:truncate"> Shop *:last-child]:truncat » ; « Explorer shop search results *:last-child]:truncate"> *:last-child]:truncate"> s » ; « Products *:last-child]:truncate"> Product *:last-child]:truncate"> Category svg] » ; « Folder shop comparison *:last-child]:truncate"> Shop *:last-child]:truncate"> Be » ; « Comparaison des boutiques du dossier *:last-child]:truncate"> Boutique *:last-ch » ; « Headline *:last-child]:truncate">Headline *:last-child]:truncate flex-row-revers » ; « Products *:last-child]:truncate"> Product Black/Charcoal Stripe Aug 27, 2026 · 3 »
- Extrait : `patterns/table-01.html`

### table-02 — `<div>` `.flex` `.flex-col`
- Utilisé sur **6** page(s) : `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/357c0a55-820f-497a-a988-e893fefd1ae9.html`, `dossier sans titre/bd62096c-0e72-4ede-8154-28d2907a0bbd.html`, `dossier sans titre/cb41bf24-0eeb-4317-ae44-8b4d7de8a00c.html`, `dossier sans titre/cbce03c2-9fa8-4e22-b26f-e183f5865a20.html` …
- Usages relevés : « M T W T F S S 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25  » ; « M T W T F S S 30 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24  »
- Extrait : `patterns/table-02.html`

### table-03 — `<div>` `.flex` `.h-8` `.items-center` `.justify-center` `.relative`
- Utilisé sur **6** page(s) : `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/357c0a55-820f-497a-a988-e893fefd1ae9.html`, `dossier sans titre/bd62096c-0e72-4ede-8154-28d2907a0bbd.html`, `dossier sans titre/cb41bf24-0eeb-4317-ae44-8b4d7de8a00c.html`, `dossier sans titre/cbce03c2-9fa8-4e22-b26f-e183f5865a20.html` …
- Usages relevés : « 1 » ; « 2 » ; « 3 » ; « 4 » ; « 5 » ; « 6 » ; « 7 » ; « 8 »
- Extrait : `patterns/table-03.html`

### table-04 — `<div>` `.h-8`
- Utilisé sur **5** page(s) : `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/357c0a55-820f-497a-a988-e893fefd1ae9.html`, `dossier sans titre/bd62096c-0e72-4ede-8154-28d2907a0bbd.html`, `dossier sans titre/cbce03c2-9fa8-4e22-b26f-e183f5865a20.html`, `dossier sans titre/f782cf6a-f794-4678-b876-fcc1cbb9167c.html`
- Usages relevés : —
- Extrait : `patterns/table-04.html`

### table-05 — `<table>` `.caption-bottom` `.tabular-nums` `.text-caption` `.w-full`
- Utilisé sur **4** page(s) : `dossier sans titre/746ef54b-1a3d-46e6-8311-083f53b8d635.html`, `dossier sans titre/c022797f-edb1-496c-88cb-f1877232f212.html`, `dossier sans titre/ce24ed41-dd45-41d9-8525-9b61b15deb64.html`, `dossier sans titre/ecf8fd3e-ecb8-4f52-8c42-f4064203fb0a.html`
- Usages relevés : « Period Dec 26 16/31 d Nov 26 Oct 26 Sep 26 Aug 26 Jul 26 Jun 26 May 26 Apr 26 Ma » ; « Visits/mo » ; « Active ads »
- Extrait : `patterns/table-05.html`


## <a id="chart"></a>Graphique

### chart-01 — `<div>` `.bg-surface-well` `.flex` `.flex-1` `.font-semibold` `.gap-2` `.h-7`
- Utilisé sur **59** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html` …
- Usages relevés : « Target country » ; « No targeting data »
- Extrait : `patterns/chart-01.html`

### chart-02 — `<button>` `.bg-surface-well` `.border-0` `.cursor-pointer` `.duration-instant` `.flex` `.flex-1`
- Utilisé sur **56** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « Target country +1 » ; « Target country »
- Extrait : `patterns/chart-02.html`

### chart-03 — `<div>` `.flex` `.flex-col` `.gap-3` `.items-center`
- Utilisé sur **51** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « 50% Video Video 50% Image 39% DCO 5% DPA 5% » ; « 50% Video Video 50% Image 35% DCO 3% DPA 12% » ; « 97% Shop Now Shop Now 97% See details 3% » ; « 100% Shop Now Shop Now 100% » ; « 52% Video Video 52% Image 32% DCO 3% DPA 13% » ; « 1.8K ads Text 44% Image 42% Video 14% » ; « 100 ads Retargeting 2% None 99% » ; « 448 ads 0-30 d 63% 31-90 d 22% 91-180 d 10% 181-365 d 2% 365 d + 4% »
- Extrait : `patterns/chart-03.html`

### chart-04 — `<rect>` `.chart-socle-sweep`
- Utilisé sur **50** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/29f3c618-ac6a-4f8c-beff-ca76c32b78d3.html` …
- Usages relevés : —
- Extrait : `patterns/chart-04.html`

### chart-05 — `<div>` `.bg-eu` `.flex` `.flex-1` `.font-semibold` `.gap-2` `.h-7`
- Utilisé sur **9** page(s) : `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html`, `dossier sans titre/841dae83-2fe2-49fe-9d22-b3fd5ca294cc.html`, `dossier sans titre/852cb505-da66-41c0-b4ed-67702ce48ec8.html`, `dossier sans titre/9b886909-e580-4830-abf0-def987ca8529.html`, `dossier sans titre/9c219267-45ed-441a-bd65-6a830a78e15c.html` …
- Usages relevés : « g>path:first-child]:fill-(--flag-ring)"> Pro »
- Extrait : `patterns/chart-05.html`

### chart-06 — `<div>` `.bg-eu` `.duration-instant` `.flex` `.flex-1` `.font-semibold` `.gap-2`
- Utilisé sur **8** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/481ee99a-e7bd-404b-a0dd-bcc4b76c92d4.html`, `dossier sans titre/6c502f58-6725-40f7-beee-b4ace07f4fe0.html`, `dossier sans titre/9a605463-b2b5-4899-98a2-4ef55213f793.html` …
- Usages relevés : « g>path:first-child]:fill-(--flag-ring)"> Spend $0/d » ; « g>path:first-child]:fill-(--flag-ring)"> 2.9K 243/d + +22 +23 » ; « g>path:first-child]:fill-(--flag-ring)"> 4 » ; « g>path:first-child]:fill-(--flag-ring)"> 2 » ; « g>path:first-child]:fill-(--flag-ring)"> 95 8/d » ; « g>path:first-child]:fill-(--flag-ring)"> 74 6/d » ; « g>path:first-child]:fill-(--flag-ring)"> 8 1/d » ; « g>path:first-child]:fill-(--flag-ring)"> 1.6K 133/d »
- Extrait : `patterns/chart-06.html`

### chart-07 — `<lineargradient>` `.text-eu-chart`
- Utilisé sur **8** page(s) : `dossier sans titre/365f5a2a-daa6-420c-a768-ab8fca76b7bb.html`, `dossier sans titre/5bad8cfe-ccb8-432e-9096-12d9506f9982.html`, `dossier sans titre/926e8974-cf84-4ec4-996f-10b0adb91715.html`, `dossier sans titre/96cb9e90-25b1-475b-bfa0-7a44058ef44b.html`, `dossier sans titre/9fa88d9e-8517-4892-a297-b5e2f4de38ca.html` …
- Usages relevés : —
- Extrait : `patterns/chart-07.html`

### chart-08 — `<g>` `.text-eu-chart`
- Utilisé sur **8** page(s) : `dossier sans titre/365f5a2a-daa6-420c-a768-ab8fca76b7bb.html`, `dossier sans titre/5bad8cfe-ccb8-432e-9096-12d9506f9982.html`, `dossier sans titre/926e8974-cf84-4ec4-996f-10b0adb91715.html`, `dossier sans titre/96cb9e90-25b1-475b-bfa0-7a44058ef44b.html`, `dossier sans titre/9fa88d9e-8517-4892-a297-b5e2f4de38ca.html` …
- Usages relevés : —
- Extrait : `patterns/chart-08.html`

### chart-09 — `<circle>` `.duration-100` `.ease-out` `.opacity-0` `.stroke-current` `.text-eu-chart` `.transition-[transform,opacity]`
- Utilisé sur **8** page(s) : `dossier sans titre/365f5a2a-daa6-420c-a768-ab8fca76b7bb.html`, `dossier sans titre/5bad8cfe-ccb8-432e-9096-12d9506f9982.html`, `dossier sans titre/926e8974-cf84-4ec4-996f-10b0adb91715.html`, `dossier sans titre/96cb9e90-25b1-475b-bfa0-7a44058ef44b.html`, `dossier sans titre/9fa88d9e-8517-4892-a297-b5e2f4de38ca.html` …
- Usages relevés : —
- Extrait : `patterns/chart-09.html`

### chart-10 — `<button>` `.bg-surface-well` `.border-0` `.cursor-pointer` `.duration-instant` `.flex` `.flex-none`
- Utilisé sur **5** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/6c502f58-6725-40f7-beee-b4ace07f4fe0.html`, `dossier sans titre/9a605463-b2b5-4899-98a2-4ef55213f793.html`, `dossier sans titre/a532855d-fc93-44bb-bf8a-0f1cc30535c9.html`, `dossier sans titre/db2439ee-66a5-4dc6-8197-d18e7b354f24.html`
- Usages relevés : « Target country »
- Extrait : `patterns/chart-10.html`

### chart-11 — `<canvas>` `.size-full`
- Utilisé sur **4** page(s) : `dossier sans titre/2c1afadc-2b3c-4a6f-b467-36be7e849532.html`, `dossier sans titre/67ac5018-7e68-49b3-aa89-06e521e1ac25.html`, `dossier sans titre/b20753d7-09fc-4555-89fd-9d0f458d3ad9.html`, `dossier sans titre/dbfd2ceb-309e-4eee-a5f7-2bd1ef8fa29a.html`
- Usages relevés : —
- Extrait : `patterns/chart-11.html`

### chart-12 — `<div>` `.@container/charts`
- Utilisé sur **3** page(s) : `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html`, `dossier sans titre/78351d0c-bbc1-4a35-bdbf-a430fa87583c.html`, `dossier sans titre/c9095957-00d1-40b4-ab34-b724aaeb89bb.html`
- Usages relevés : « Active ads 5.4K active · 13K all time 3K 5.6K 4.4K 5.4K Jun 30 Aug 25 Oct 20 Dec » ; « Avg per week (90d) 3.4 4 4 4 4 3 4 6 3 Jun 16 Aug 3 Sep 21 Dec 14 Sending patter » ; « Visits/mo 5.8M 4.5M 3.9M 5.8M Jun Sep Nov Shop Meta ads 9.3K 1.8K 5.9K 9.3K Jun  »
- Extrait : `patterns/chart-12.html`

### chart-13 — `<div>` `.divide-border` `.divide-y` `.grid`
- Utilisé sur **3** page(s) : `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html`, `dossier sans titre/78351d0c-bbc1-4a35-bdbf-a430fa87583c.html`, `dossier sans titre/c9095957-00d1-40b4-ab34-b724aaeb89bb.html`
- Usages relevés : « Active ads 5.4K active · 13K all time 3K 5.6K 4.4K 5.4K Jun 30 Aug 25 Oct 20 Dec » ; « Avg per week (90d) 3.4 4 4 4 4 3 4 6 3 Jun 16 Aug 3 Sep 21 Dec 14 Sending patter » ; « Visits/mo 5.8M 4.5M 3.9M 5.8M Jun Sep Nov Shop Meta ads 9.3K 1.8K 5.9K 9.3K Jun  »
- Extrait : `patterns/chart-13.html`

### chart-14 — `<span>` `.font-medium` `.text-body` `.text-muted-foreground` `.transition-colors` `.whitespace-nowrap`
- Utilisé sur **3** page(s) : `dossier sans titre/b2ef4a25-8c62-4f71-9272-45d49bb040c2.html`, `dossier sans titre/c6fbab87-c6bb-4d6b-98b9-17ab52c79e27.html`, `dossier sans titre/e76f4dfc-fdb1-4fbf-8411-f62dab68d61b.html`
- Usages relevés : « Rank Historic »
- Extrait : `patterns/chart-14.html`

### chart-15 — `<div>` `.as-chat-buyflow-container` `.typography-caption`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Caché (fermé) dans la capture, structure conservée
- Usages relevés : —
- Extrait : `patterns/chart-15.html`

### chart-16 — `<span>` `.rf-ccard-content-descprice` `.typography-body-reduced-tight`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « À partir de 3 299 € ou 98,56 € /mois par mois pour 36 mois à 4.79 % taux débiteu »
- Extrait : `patterns/chart-16.html`

### chart-17 — `<span>` `.rc-prices-currentprice` `.typography-label`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « À partir de 509 € »
- Extrait : `patterns/chart-17.html`

### chart-18 — `<div>` `.rc-financing-message` `.typography-body-reduced`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : —
- Extrait : `patterns/chart-18.html`

### chart-19 — `<span>` `.rf-ccard-content-desccontent` `.typography-body-tight`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « Cette année, offrez Beats et faites plaisir à coup sûr. »
- Extrait : `patterns/chart-19.html`

### chart-20 — `<span>` `.typography-callout`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : —
- Extrait : `patterns/chart-20.html`

### chart-21 — `<span>` `.large-10` `.rc-accordion-title` `.typography-callout`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « pendant 36 mois au taux débiteur de 14,01 % »
- Extrait : `patterns/chart-21.html`

### chart-22 — `<div>` `.typography-body`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « 1 500,00 € »
- Extrait : `patterns/chart-22.html`

### chart-23 — `<div>` `.bg-surface-well` `.duration-instant` `.flex` `.flex-1` `.font-semibold` `.gap-2`
- Utilisé sur **1** page(s) : `dossier sans titre/b2d06006-0fbd-42f4-b988-387515b74b9f.html`
- Usages relevés : « Target country »
- Extrait : `patterns/chart-23.html`


## <a id="progress"></a>Barre / anneau de progression

### progress-01 — `<div>` `.bg-muted` `.h-1.5` `.overflow-hidden` `.rounded-full` `.w-full`
- Utilisé sur **5** page(s) : `dossier sans titre/2c1afadc-2b3c-4a6f-b467-36be7e849532.html`, `dossier sans titre/67ac5018-7e68-49b3-aa89-06e521e1ac25.html`, `dossier sans titre/b20753d7-09fc-4555-89fd-9d0f458d3ad9.html`, `dossier sans titre/cdddc1ee-c6f6-492b-9dfc-935c5e2d987b.html`, `dossier sans titre/dbfd2ceb-309e-4eee-a5f7-2bd1ef8fa29a.html`
- Usages relevés : « Registrierung » ; « Inscription »
- Extrait : `patterns/progress-01.html`


## <a id="skeleton"></a>Chargement / skeleton

### skeleton-01 — `<div>` `.bg-(--skeleton-fill)` `.h-9` `.max-w-full` `.rounded-full` `.w-108`
- Utilisé sur **39** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-01.html`

### skeleton-02 — `<div>` `.flex` `.h-full` `.justify-center` `.w-full`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : « Chargement des pubs ·  » ; « Loading ads ·  »
- Extrait : `patterns/skeleton-02.html`

### skeleton-03 — `<div>` `.absolute` `.bg-(--skeleton-fill)` `.bg-linear-to-br` `.from-muted` `.inset-0` `.rounded-none`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-03.html`

### skeleton-04 — `<div>` `.bg-(--skeleton-fill)` `.rounded-full` `.size-11`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-04.html`

### skeleton-05 — `<div>` `.absolute` `.bg-(--skeleton-fill)` `.right-3` `.rounded-full` `.size-11` `.top-3`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-05.html`

### skeleton-06 — `<div>` `.bg-(--skeleton-fill)` `.h-8.5` `.max-w-full` `.mb-0.5` `.rounded-full` `.shrink-0`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-06.html`

### skeleton-07 — `<div>` `.bg-(--skeleton-fill)` `.h-[0.65em]` `.rounded-md` `.w-1/2`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-07.html`

### skeleton-08 — `<div>` `.bg-(--skeleton-fill)` `.h-[0.65em]` `.rounded-md` `.w-full`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-08.html`

### skeleton-09 — `<div>` `.bg-(--skeleton-fill)` `.rounded-full` `.size-10`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-09.html`

### skeleton-10 — `<div>` `.bg-(--skeleton-fill)` `.rounded-full` `.size-full`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-10.html`

### skeleton-11 — `<div>` `.align-middle` `.bg-(--skeleton-fill)` `.h-[0.65em]` `.inline-block` `.rounded-md` `.w-20`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-11.html`

### skeleton-12 — `<div>` `.bg-(--skeleton-fill)` `.h-24` `.rounded-md` `.shrink-0` `.w-13.5`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-12.html`

### skeleton-13 — `<div>` `.bg-(--skeleton-fill)` `.flex-none` `.rounded-lg` `.size-8`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-13.html`

### skeleton-14 — `<div>` `.align-middle` `.bg-(--skeleton-fill)` `.h-[0.65em]` `.inline-block` `.rounded-md` `.w-16`
- Utilisé sur **16** page(s) : `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html`, `dossier sans titre/518023aa-12f1-491d-a6fb-0f6506d3e69a.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-14.html`

### skeleton-15 — `<div>` 
- Utilisé sur **11** page(s) : `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/518023aa-12f1-491d-a6fb-0f6506d3e69a.html`, `dossier sans titre/6bb2a184-9da2-4376-86f3-5679dcae6711.html` …
- Usages relevés : « Ad sections · Product details »
- Extrait : `patterns/skeleton-15.html`

### skeleton-16 — `<div>` `.bg-(--skeleton-fill)` `.rounded-md` `.shrink-0` `.size-10`
- Utilisé sur **11** page(s) : `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/518023aa-12f1-491d-a6fb-0f6506d3e69a.html`, `dossier sans titre/6bb2a184-9da2-4376-86f3-5679dcae6711.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-16.html`

### skeleton-17 — `<tbody>` 
- Utilisé sur **6** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/45f143ca-ab32-43f6-86fb-f54ebb4e7843.html`, `dossier sans titre/6c502f58-6725-40f7-beee-b4ace07f4fe0.html`, `dossier sans titre/7679bae4-a617-485e-b901-49385311ef3d.html`, `dossier sans titre/9a605463-b2b5-4899-98a2-4ef55213f793.html` …
- Usages relevés : « <td data-slot=table-cell class="align-middle whitespace-nowrap overflow-hidden » ; « <td data-slot=table-cell class="align-middle whitespace-nowrap overflow-hidden p »
- Extrait : `patterns/skeleton-17.html`

### skeleton-18 — `<div>` `.bg-(--skeleton-fill)` `.h-3.5` `.max-w-32` `.rounded-md` `.w-2/3`
- Utilisé sur **6** page(s) : `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/45f143ca-ab32-43f6-86fb-f54ebb4e7843.html`, `dossier sans titre/6c502f58-6725-40f7-beee-b4ace07f4fe0.html`, `dossier sans titre/7679bae4-a617-485e-b901-49385311ef3d.html`, `dossier sans titre/9a605463-b2b5-4899-98a2-4ef55213f793.html` …
- Usages relevés : —
- Extrait : `patterns/skeleton-18.html`

### skeleton-19 — `<div>` `.bg-(--skeleton-fill)` `.h-5` `.rounded-md` `.w-12`
- Utilisé sur **1** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`
- Usages relevés : —
- Extrait : `patterns/skeleton-19.html`

### skeleton-20 — `<div>` `.flex` `.flex-1` `.min-h-0` `.min-w-0`
- Utilisé sur **1** page(s) : `dossier sans titre/45f143ca-ab32-43f6-86fb-f54ebb4e7843.html`
- Usages relevés : « Chargement des dossiers… »
- Extrait : `patterns/skeleton-20.html`

### skeleton-21 — `<div>` `.bg-(--skeleton-fill)` `.h-4` `.rounded-md` `.w-28`
- Utilisé sur **1** page(s) : `dossier sans titre/45f143ca-ab32-43f6-86fb-f54ebb4e7843.html`
- Usages relevés : —
- Extrait : `patterns/skeleton-21.html`

### skeleton-22 — `<div>` `.bg-(--skeleton-fill)` `.rounded-lg` `.size-8`
- Utilisé sur **1** page(s) : `dossier sans titre/45f143ca-ab32-43f6-86fb-f54ebb4e7843.html`
- Usages relevés : —
- Extrait : `patterns/skeleton-22.html`

### skeleton-23 — `<div>` `.bg-(--skeleton-fill)` `.h-9` `.rounded-lg` `.shrink-0`
- Utilisé sur **1** page(s) : `dossier sans titre/45f143ca-ab32-43f6-86fb-f54ebb4e7843.html`
- Usages relevés : —
- Extrait : `patterns/skeleton-23.html`

### skeleton-24 — `<div>` `.bg-(--skeleton-fill)` `.h-7` `.rounded-md` `.w-28`
- Utilisé sur **1** page(s) : `dossier sans titre/45f143ca-ab32-43f6-86fb-f54ebb4e7843.html`
- Usages relevés : —
- Extrait : `patterns/skeleton-24.html`

### skeleton-25 — `<div>` `.bg-(--skeleton-fill)` `.h-7` `.rounded-md` `.w-44`
- Utilisé sur **1** page(s) : `dossier sans titre/45f143ca-ab32-43f6-86fb-f54ebb4e7843.html`
- Usages relevés : —
- Extrait : `patterns/skeleton-25.html`

### skeleton-26 — `<div>` 
- Utilisé sur **1** page(s) : `dossier sans titre/4f7bfae1-d760-4e95-b8fd-1b929fa3f6a9.html`
- Usages relevés : « Chargement des résultats »
- Extrait : `patterns/skeleton-26.html`

### skeleton-27 — `<div>` `.flex` `.items-start` `.justify-center` `.min-h-[60vh]` `.pt-12`
- Utilisé sur **1** page(s) : `dossier sans titre/4f7bfae1-d760-4e95-b8fd-1b929fa3f6a9.html`
- Usages relevés : —
- Extrait : `patterns/skeleton-27.html`


## <a id="toast"></a>Notification (toast)

### toast-01 — `<div>` `.bottom-[calc(var(--mobile-content-bottom,env(safe-area-inset-bottom,0px))+var(--toast-action-clearance,0px)+1rem)]` `.fixed` `.flex` `.flex-col` `.gap-2` `.items-end`
- Utilisé sur **238** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html` …
- Usages relevés : « Notifications » ; « Notifications · Saved to Likes » ; « Notifications · Shop hidden » ; « Notifications · Link copied » ; « Notifications · Invitation sent » ; « Notifications · Sharing is available on paid plans. » ; « Notifications · Copied »
- Extrait : `patterns/toast-01.html`

### toast-02 — `<span>` `.absolute` `.bottom-full` `.duration-[var(--toast-close-dur)]` `.ease-toast` `.font-medium` `.left-0`
- Utilisé sur **1** page(s) : `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html`
- Usages relevés : —
- Extrait : `patterns/toast-02.html`


## <a id="accordion"></a>Accordéon / repliable

### accordion-01 — `<details>` `.border-b` `.border-site-ink/10` `.group`
- Utilisé sur **5** page(s) : `dossier sans titre/2ccba22a-ebf0-4be7-bf5e-6db3a8020359.html`, `dossier sans titre/4c505fd6-42ad-45ec-8a4d-bd1e6e6935fa.html`, `dossier sans titre/acb3fa29-4ffa-48cd-ab3e-2cf2449d2edf.html`, `dossier sans titre/afe03136-7756-46b8-bcb4-03db3f75bf97.html`, `dossier sans titre/d2c0a0f8-77a7-49a4-8c12-ae08f7ce2881.html`
- Usages relevés : « How often are payments made? On the 15th of every month, automatically, once you » ; « How do I track the sign-ups I referred? From your affiliate dashboard, inside Tr » ; « Does the promo code count if my link isn't used? Yes. A subscription taken out w » ; « Can I run paid ads with my link? No. Paid advertising is not allowed, and commis » ; « How does link tracking work? A click on your link or a use of your code opens a  »
- Extrait : `patterns/accordion-01.html`

### accordion-02 — `<ul>` `.rc-accordion` `.rc-accordion-compact`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Contient : Graphique
- Usages relevés : « pendant 36 mois au taux débiteur de 14,01 % »
- Extrait : `patterns/accordion-02.html`

### accordion-03 — `<li>` `.rc-accordion-item`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Contient : Graphique, Notation (étoiles)
- Usages relevés : « pendant 36 mois au taux débiteur de 14,01 % »
- Extrait : `patterns/accordion-03.html`

### accordion-04 — `<button>` `.rc-accordion-button`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Contient : Graphique
- Usages relevés : « pendant 36 mois au taux débiteur de 14,01 % »
- Extrait : `patterns/accordion-04.html`

### accordion-05 — `<span>` `.icon` `.rc-accordion-collapse-icon`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : —
- Extrait : `patterns/accordion-05.html`

### accordion-06 — `<span>` `.rc-accordion-chevrondown` `.rc-accordion-collapse-icon`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : —
- Extrait : `patterns/accordion-06.html`

### accordion-07 — `<div>` `.large-10` `.rc-accordion-content`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Contient : Graphique
- Usages relevés : « Prix d’achat 1 500,00 € TAEG fixe 14,95 % Taux débiteur 14,01 % Montant total de »
- Extrait : `patterns/accordion-07.html`


## <a id="breadcrumb"></a>Fil d’Ariane

### breadcrumb-01 — `<nav>` `.as-globalfooter-breadcrumbs`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « Chemins de navigation »
- Extrait : `patterns/breadcrumb-01.html`

### breadcrumb-02 — `<a>` `.as-globalfooter-breadcrumbs-home` `.home`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « Apple »
- Extrait : `patterns/breadcrumb-02.html`

### breadcrumb-03 — `<span>` `.as-globalfooter-breadcrumbs-home-icon`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : —
- Extrait : `patterns/breadcrumb-03.html`

### breadcrumb-04 — `<span>` `.as-globalfooter-breadcrumbs-home-label`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « Apple »
- Extrait : `patterns/breadcrumb-04.html`

### breadcrumb-05 — `<div>` `.as-globalfooter-breadcrumbs-path`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « Apple Store en ligne »
- Extrait : `patterns/breadcrumb-05.html`

### breadcrumb-06 — `<ol>` `.as-globalfooter-breadcrumbs-list`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « Apple Store en ligne »
- Extrait : `patterns/breadcrumb-06.html`

### breadcrumb-07 — `<li>` `.as-globalfooter-breadcrumbs-item`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « Apple Store en ligne »
- Extrait : `patterns/breadcrumb-07.html`


## <a id="badge"></a>Badge / pastille

### badge-01 — `<span>` `.bg-status-dot` `.flex-none` `.live-dot` `.mr-0.5` `.rounded-full` `.size-1.25`
- Utilisé sur **106** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html` …
- Usages relevés : —
- Extrait : `patterns/badge-01.html`

### badge-02 — `<span>` `.bg-status-dot` `.flex-none` `.live-dot` `.rounded-full` `.size-1.25`
- Utilisé sur **84** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html` …
- Usages relevés : —
- Extrait : `patterns/badge-02.html`

### badge-03 — `<span>` `.bg-status-dot` `.flex-none` `.live-dot` `.ml-1` `.rounded-full` `.size-1.25`
- Utilisé sur **70** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html` …
- Usages relevés : —
- Extrait : `patterns/badge-03.html`

### badge-04 — `<strong>` `.font-semibold` `.tabular-nums` `.text-status-ink`
- Utilisé sur **67** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html` …
- Usages relevés : « 15d » ; « 171d » ; « 253d » ; « 16d » ; « 168d » ; « 79d » ; « 102d » ; « 17d »
- Extrait : `patterns/badge-04.html`

### badge-05 — `<span>` `.bg-status-dot` `.live-dot` `.rounded-full` `.shrink-0` `.size-1.25`
- Utilisé sur **59** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : —
- Extrait : `patterns/badge-05.html`

### badge-06 — `<span>` `.bg-status-dot` `.live-dot` `.rounded-full` `.shrink-0` `.size-1.25`
- Utilisé sur **48** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/29f3c618-ac6a-4f8c-beff-ca76c32b78d3.html` …
- Usages relevés : « Active ads » ; « Active » ; « Aktiv »
- Extrait : `patterns/badge-06.html`

### badge-07 — `<span>` `.align-[0.15em]` `.bg-status-dot` `.flex-none` `.inline-block` `.live-dot` `.mr-1.5`
- Utilisé sur **47** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : —
- Extrait : `patterns/badge-07.html`

### badge-08 — `<span>` `.bg-status-dot` `.flex-none` `.live-dot` `.rounded-full` `.size-2`
- Utilisé sur **14** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : —
- Extrait : `patterns/badge-08.html`

### badge-09 — `<span>` `.bg-status-dot` `.rounded-full` `.shrink-0` `.size-1.25`
- Utilisé sur **7** page(s) : `dossier sans titre/42ea9899-ff09-4ef4-bf32-0e2df6152c93.html`, `dossier sans titre/4a2a0a1f-5267-470d-8106-b85dd641ea04.html`, `dossier sans titre/799f2779-e91b-4b47-81a8-d6b519d63480.html`, `dossier sans titre/7b0f7c59-9524-4cd8-9e02-986dc0ed3042.html`, `dossier sans titre/a94b0f66-a3b8-48d3-9ff2-78a6a2508e1d.html` …
- Usages relevés : —
- Extrait : `patterns/badge-09.html`

### badge-10 — `<span>` `.bg-white/10` `.flex` `.gap-1` `.h-6` `.items-center` `.min-w-0`
- Utilisé sur **7** page(s) : `dossier sans titre/71f1b85c-b729-4a6c-8b59-79fb1b079701.html`, `dossier sans titre/73bcac9f-9da9-433d-b9cc-808a34f81715.html`, `dossier sans titre/73c7f213-8a63-43c6-97ed-81bb15fbec8c.html`, `dossier sans titre/816e19ba-7564-4616-a097-0bdb8aeebf71.html`, `dossier sans titre/ac72e93a-1933-4523-96c8-52c6781080d3.html` …
- Usages relevés : « b » ; « Likes »
- Extrait : `patterns/badge-10.html`

### badge-11 — `<strong>` `.font-semibold` `.tabular-nums` `.text-status-ink` `.truncate`
- Utilisé sur **6** page(s) : `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/44657091-b335-4ed1-88b7-667aa849fcac.html`, `dossier sans titre/44ec43e5-3d3b-449d-ae48-73e5db17e3f3.html`, `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html`, `dossier sans titre/d241218d-1aba-4bdb-9f47-c778305418eb.html` …
- Usages relevés : « 0d » ; « 1d » ; « 2d » ; « 5d » ; « 6d » ; « 4d » ; « 3d » ; « 1230d »
- Extrait : `patterns/badge-11.html`

### badge-12 — `<span>` `.bg-tag-blue` `.rounded-full` `.shrink-0` `.size-1.25`
- Utilisé sur **6** page(s) : `dossier sans titre/42ea9899-ff09-4ef4-bf32-0e2df6152c93.html`, `dossier sans titre/4a2a0a1f-5267-470d-8106-b85dd641ea04.html`, `dossier sans titre/799f2779-e91b-4b47-81a8-d6b519d63480.html`, `dossier sans titre/7b0f7c59-9524-4cd8-9e02-986dc0ed3042.html`, `dossier sans titre/a94b0f66-a3b8-48d3-9ff2-78a6a2508e1d.html` …
- Usages relevés : —
- Extrait : `patterns/badge-12.html`

### badge-13 — `<span>` `.bg-tag-teal` `.rounded-full` `.shrink-0` `.size-1.25`
- Utilisé sur **6** page(s) : `dossier sans titre/42ea9899-ff09-4ef4-bf32-0e2df6152c93.html`, `dossier sans titre/4a2a0a1f-5267-470d-8106-b85dd641ea04.html`, `dossier sans titre/799f2779-e91b-4b47-81a8-d6b519d63480.html`, `dossier sans titre/7b0f7c59-9524-4cd8-9e02-986dc0ed3042.html`, `dossier sans titre/a94b0f66-a3b8-48d3-9ff2-78a6a2508e1d.html` …
- Usages relevés : —
- Extrait : `patterns/badge-13.html`

### badge-14 — `<span>` `.bg-status-dot` `.flex-none` `.rounded-full` `.size-1.25`
- Utilisé sur **5** page(s) : `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/2a9e8065-d74c-4d76-9351-277ef225d421.html`, `dossier sans titre/3190f38d-c322-4aff-a020-e7d027e6b7a2.html`, `dossier sans titre/78351d0c-bbc1-4a35-bdbf-a430fa87583c.html`, `dossier sans titre/9ff1e44e-374c-4066-bcbb-80462500b96f.html`
- Usages relevés : —
- Extrait : `patterns/badge-14.html`

### badge-15 — `<div>` `.flex` `.flex-col` `.gap-1.5` `.items-start` `.w-full`
- Utilisé sur **4** page(s) : `dossier sans titre/12eede58-6647-47dd-bcb0-e54da8ecf9e8.html`, `dossier sans titre/7f3f3c63-7f0d-48a7-8ea9-0d3e2ec20a03.html`, `dossier sans titre/8f52cb86-a70c-4158-b851-466d3356a836.html`, `dossier sans titre/db669224-da3b-4cb6-88cd-891887e5adfa.html`
- Usages relevés : « Comma ( , ) or Enter to add »
- Extrait : `patterns/badge-15.html`

### badge-16 — `<span>` `.bg-tag-blue-subtle` `.flex` `.font-medium` `.items-center` `.justify-center` `.rounded-inherit`
- Utilisé sur **3** page(s) : `dossier sans titre/2c1afadc-2b3c-4a6f-b467-36be7e849532.html`, `dossier sans titre/67ac5018-7e68-49b3-aa89-06e521e1ac25.html`, `dossier sans titre/cdddc1ee-c6f6-492b-9dfc-935c5e2d987b.html`
- Usages relevés : « AV »
- Extrait : `patterns/badge-16.html`

### badge-17 — `<span>` `.-translate-x-1/2` `.absolute` `.backdrop-blur-sm` `.bg-black/55` `.bottom-2` `.flex`
- Utilisé sur **3** page(s) : `dossier sans titre/41dfb438-a39a-4c50-9b9d-6837716cbaa7.html`, `dossier sans titre/7f3f85cd-4049-4cd6-b2d5-164fedf26e27.html`, `dossier sans titre/a966552b-51d5-4701-a04d-f844adf36445.html`
- Usages relevés : « Step 1 of 4 » ; « Step 1 of 2 » ; « Step 1 of 3 »
- Extrait : `patterns/badge-17.html`

### badge-18 — `<span>` `.absolute` `.bg-black/60` `.font-medium` `.px-1` `.py-px` `.right-1.5`
- Utilisé sur **3** page(s) : `dossier sans titre/41dfb438-a39a-4c50-9b9d-6837716cbaa7.html`, `dossier sans titre/7f3f85cd-4049-4cd6-b2d5-164fedf26e27.html`, `dossier sans titre/a966552b-51d5-4701-a04d-f844adf36445.html`
- Usages relevés : « Mobile »
- Extrait : `patterns/badge-18.html`

### badge-19 — `<span>` `.bg-tag-yellow` `.flex` `.items-center` `.justify-center` `.rounded-full` `.size-4`
- Utilisé sur **3** page(s) : `dossier sans titre/65489fc3-5ba1-4c22-bcc5-20789ae42107.html`, `dossier sans titre/dbc40cd0-e2f6-490a-8dab-02b496541ead.html`, `dossier sans titre/f22ce529-310c-4cd6-825b-60df4a318794.html`
- Usages relevés : —
- Extrait : `patterns/badge-19.html`

### badge-20 — `<span>` `.bg-tag-amber-subtle` `.font-medium` `.inline-flex` `.items-center` `.justify-center` `.object-cover`
- Utilisé sur **1** page(s) : `dossier sans titre/4fbf3c16-b37c-4fe6-9081-3e1a1d8c727b.html`
- Usages relevés : « L »
- Extrait : `patterns/badge-20.html`

### badge-21 — `<button>` `.border-[0.7px]` `.border-transparent` `.gap-1` `.group/mode` `.h-8` `.inline-flex`
- Utilisé sur **1** page(s) : `dossier sans titre/65d24a45-1ecb-4b49-b26f-9ea4d48b17d4.html`
- Usages relevés : « All »
- Extrait : `patterns/badge-21.html`

### badge-22 — `<span>` `.globalnav-bag-badge`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « 0 + »
- Extrait : `patterns/badge-22.html`

### badge-23 — `<span>` `.globalnav-bag-badge-separator`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : —
- Extrait : `patterns/badge-23.html`

### badge-24 — `<span>` `.globalnav-bag-badge-number`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « 0 »
- Extrait : `patterns/badge-24.html`

### badge-25 — `<span>` `.globalnav-bag-badge-unit`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Caché (fermé) dans la capture, structure conservée
- Usages relevés : « + »
- Extrait : `patterns/badge-25.html`

### badge-26 — `<span>` `.badge` `.badge-no-scrim` `.badge-reduced` `.rf-recommcard-content-violatortext`
- Utilisé sur **1** page(s) : `dossier sans titre/7b423a54-53da-42a0-a13b-7f0420075045.html`
- Usages relevés : « Gravure gratuite »
- Extrait : `patterns/badge-26.html`

### badge-27 — `<div>` `.bg-dark-raised` `.border-0` `.border-border` `.flex` `.gap-2` `.h-9`
- Utilisé sur **1** page(s) : `dossier sans titre/7f3f3c63-7f0d-48a7-8ea9-0d3e2ec20a03.html`
- Usages relevés : « Emails is on paid plans. Upgrade »
- Extrait : `patterns/badge-27.html`

### badge-28 — `<span>` `.bg-status-dot` `.flex-none` `.live-dot` `.mx-1` `.rounded-full` `.self-center`
- Utilisé sur **1** page(s) : `dossier sans titre/c9095957-00d1-40b4-ab34-b724aaeb89bb.html`
- Usages relevés : —
- Extrait : `patterns/badge-28.html`

### badge-29 — `<span>` `.-translate-x-1/2` `.absolute` `.bg-status-dot` `.bottom-1` `.left-1/2` `.rounded-full`
- Utilisé sur **1** page(s) : `dossier sans titre/cb41bf24-0eeb-4317-ae44-8b4d7de8a00c.html`
- Usages relevés : —
- Extrait : `patterns/badge-29.html`

### badge-30 — `<span>` `.bg-status-dot` `.flex-none` `.live-dot` `.rounded-full` `.self-center` `.size-1.25`
- Utilisé sur **1** page(s) : `dossier sans titre/ce24ed41-dd45-41d9-8525-9b61b15deb64.html`
- Usages relevés : —
- Extrait : `patterns/badge-30.html`

### badge-31 — `<button>` `.!shadow-glass` `.duration-100` `.flex` `.font-medium` `.gap-2` `.h-9`
- Utilisé sur **1** page(s) : `dossier sans titre/db669224-da3b-4cb6-88cd-891887e5adfa.html`
- Usages relevés : « Start search ↵ »
- Extrait : `patterns/badge-31.html`

### badge-32 — `<span>` `.bg-status-dot` `.rounded-full` `.size-1.25`
- Utilisé sur **1** page(s) : `dossier sans titre/e743aea9-82fe-4c5f-8cbf-e42f849051b5.html`
- Usages relevés : « Unread »
- Extrait : `patterns/badge-32.html`


## <a id="avatar"></a>Avatar

### avatar-01 — `<button>` `.app-sidebar-avatar-trigger` `.duration-150` `.transition-transform`
- Utilisé sur **232** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html` …
- Usages relevés : « jdd763109@gmail.com » ; « Hidden personal information » ; « antoinevalton954@gmail.com »
- Extrait : `patterns/avatar-01.html`

### avatar-02 — `<span>` `.app-sidebar-avatar` `.flex` `.overflow-hidden` `.pointer-events-none` `.relative` `.rounded-full`
- Utilisé sur **232** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html` …
- Usages relevés : « ' style=content:var(--sf-img-11)!important> » ; « AV » ; « ' style=content:var(--sf-img-5)!important> » ; « ' style=content:var(--sf-img-4)!important> » ; « ' style=content:var(--sf-img-7)!important> » ; « ' style=content:var(--sf-img-10)!important> »
- Extrait : `patterns/avatar-02.html`


## <a id="empty"></a>État vide

### empty-01 — `<a>` `.flex-1` `.min-w-0` `.outline-none` `.rounded-lg`
- Utilisé sur **5** page(s) : `dossier sans titre/42ea9899-ff09-4ef4-bf32-0e2df6152c93.html`, `dossier sans titre/4a2a0a1f-5267-470d-8106-b85dd641ea04.html`, `dossier sans titre/7b0f7c59-9524-4cd8-9e02-986dc0ed3042.html`, `dossier sans titre/a94b0f66-a3b8-48d3-9ff2-78a6a2508e1d.html`, `dossier sans titre/deb01f42-040e-4bf1-93b0-81b0e8100d85.html`
- Usages relevés : « Doomscrooll Ads · Doomscrooll Ads » ; « shares and likes · Doomscrooll Ads » ; « Find simillar creatives · Doomscrooll Ads » ; « Ajouter la recherche de shops par Image à l'API · Doomscrooll Ads » ; « MCP connection to search with different filtered views · Doomscrooll Ads » ; « Ads explorere page. From infinite scroll to structured by page to prevent lags. · Doomscrooll Ads » ; « good feedback · Doomscrooll Ads » ; « Better ads tracking · Doomscrooll Ads »
- Extrait : `patterns/empty-01.html`

### empty-02 — `<a>` `.duration-instant` `.ease-smooth` `.font-medium` `.text-caption` `.text-foreground` `.transition-colors`
- Utilisé sur **3** page(s) : `dossier sans titre/3189981a-863d-465f-9b1a-226cf7a96848.html`, `dossier sans titre/330ffee9-5f58-436e-bb8b-37f549fce75d.html`, `dossier sans titre/8188b9a2-904d-4116-9e70-212e51d0c247.html`
- Usages relevés : « Get the offer »
- Extrait : `patterns/empty-02.html`


## <a id="card"></a>Carte

### card-01 — `<div>` `.absolute` `.bg-card` `.border-b` `.border-border` `.flex` `.gap-3`
- Utilisé sur **102** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « The Oodie » ; « Loop Earplugs »
- Extrait : `patterns/card-01.html`

### card-02 — `<div>` `.duration-[var(--dur-flash)]` `.ease-smooth` `.flex` `.flex-wrap` `.gap-2` `.items-center`
- Utilisé sur **95** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « Page type Status Days Running Countries First Seen Last Seen Active Ads Technolo » ; « Campaign Flow Category Promotion Type Event Date Sent » ; « Visits/mo Growth (Traffic) Growth (Ads) Included in the Pro plan Est. Revenue Pr » ; « Reach Included in the Pro plan Growth (Reach) Included in the Pro plan Active ad » ; « Status Media Type Ad Rank Growth (Rank) Ratio Days Running Ad Creation Date CTA  » ; « Spend Growth (Spend) Gender Age » ; « Reach Growth (Reach) Gender Age » ; « Spend Included in the Pro plan Growth (Spend) Included in the Pro plan Active ad »
- Extrait : `patterns/card-02.html`

### card-03 — `<article>` `.@container/card` `.bg-card` `.border` `.border-border` `.cursor-pointer` `.duration-instant`
- Utilisé sur **65** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html` …
- Contient : Sélecteur / liste de choix, Graphique
- Usages relevés : « [data-slot=badge-dot])]:h-6 [&_span:has(>[data-slot=badge-dot])]:rounded-md flex » ; « [data-slot=checkbox]]:border-ring opacity-0 group-hover/card:opacity-100 group-h » ; « [data-slot=badge-dot])]:h-6 [&_span:has(>[data-slot=badge-dot])]:rounded-md rela » ; « 1 Ad rank Best #1 / 421 #1 / 421 · Top 1% = vs 30 days ago [data-slot=badge-dot] » ; « 2 Ad rank Best #4 / 94 #5 / 421 · Top 2% +43 pos +89.6% since #48 [data-slot=bad » ; « 3 Ad rank Best #13 / 400 #18 / 421 · Top 5% +185 pos +91.1% since #203 [data-slo » ; « 4 Ad rank Best #8 / 271 #21 / 421 · Top 5% -3 pos -16.7% since #18 [data-slot=ba » ; « 5 Ad rank Best #27 / 480 #36 / 421 · Top 9% +28 pos +43.8% since #64 [data-slot= »
- Extrait : `patterns/card-03.html`

### card-04 — `<div>` `.bg-card` `.border` `.border-border` `.flex` `.flex-wrap` `.gap-x-5`
- Utilisé sur **58** page(s) : `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « ' style=content:var(--sf-img-6)!important> The Oodie 177 emails » ; « ' style=content:var(--sf-img-9)!important> theoodie.com +3 1 page Global Ads 141 » ; « ' style=content:var(--sf-img-6)!important> theoodie.com +2 1 page Global Ads 94  » ; « ' style=content:var(--sf-img-8)!important> The Oodie 177 emails » ; « ' style=content:var(--sf-img-6)!important> The Oodie 484 / 2.3K Global Ads 484 R » ; « ' style=content:var(--sf-img-12)!important> theoodie.com +3 1 page Global Ads 14 » ; « ' style=content:var(--sf-img-6)!important> theoodie.com +3 1 page Global Ads 141 » ; « ' style=content:var(--sf-img-5)!important> Loop Earplugs 5,479 / 13K Global Ads  »
- Extrait : `patterns/card-04.html`

### card-05 — `<section>` `.bg-card` `.border` `.border-border/70` `.overflow-hidden` `.rounded-card`
- Utilisé sur **57** page(s) : `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « Email library filters » ; « Shop ad filters » ; « Google ad filters » ; « TikTok library filters »
- Extrait : `patterns/card-05.html`

### card-06 — `<span>` `.absolute` `.bg-card` `.duration-fast` `.ease-smooth` `.inset-y-0.5` `.left-0`
- Utilisé sur **52** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : —
- Extrait : `patterns/card-06.html`

### card-07 — `<button>` `.border` `.border-border` `.duration-[var(--dur-flash)]` `.font-medium` `.gap-1.5` `.h-9`
- Utilisé sur **51** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « Meta Ads domains »
- Extrait : `patterns/card-07.html`

### card-08 — `<div>` `.bg-card` `.border` `.border-border` `.flex` `.flex-col` `.min-w-0`
- Utilisé sur **48** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Contient : Onglets, Graphique
- Usages relevés : « CTA » ; « Historic » ; « Landing Pages details View all No ads live now: the selected period. theoodie.co » ; « Format Mix » ; « Landing Pages details View all theoodie.com /collections/game-of-thrones 19 ads  » ; « Landing Pages details View all theoodie.co.uk /collections/lounge-sets 6 ads · 8 » ; « Longevity » ; « Platform Mix details 2.3K ads Search 43% Unknown platform 21% Other 16% YouTube  »
- Extrait : `patterns/card-08.html`

### card-09 — `<div>` `.bg-card` `.border` `.border-border` `.flex` `.flex-col` `.min-w-0`
- Utilisé sur **46** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Contient : Case à cocher / bouton radio, Champ de saisie, Sélecteur / liste de choix, Onglets, Popover / fenêtre flottante
- Usages relevés : « Historic · $ CPM » ; « Historic »
- Extrait : `patterns/card-09.html`

### card-10 — `<button>` `.-mx-1` `.flex` `.gap-1.5` `.items-center` `.px-1` `.rounded-md`
- Utilisé sur **45** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « Video 50% » ; « Image 35% » ; « DCO 3% » ; « DPA 12% » ; « Shop Now 97% » ; « See details 3% » ; « Image 39% » ; « DCO 5% »
- Extrait : `patterns/card-10.html`

### card-11 — `<div>` `.bg-muted` `.flex` `.flex-col` `.gap-2` `.items-center` `.justify-center`
- Utilisé sur **43** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « No data »
- Extrait : `patterns/card-11.html`

### card-12 — `<a>` `.grid` `.place-items-center` `.rounded-md` `.size-6` `.t-press` `.text-muted-foreground`
- Utilisé sur **42** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « Open Website »
- Extrait : `patterns/card-12.html`

### card-13 — `<rect>` `.fill-card` `.stroke-border`
- Utilisé sur **37** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html` …
- Usages relevés : —
- Extrait : `patterns/card-13.html`

### card-14 — `<section>` `.bg-card` `.border` `.border-border` `.overflow-hidden` `.rounded-card`
- Utilisé sur **36** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/2b73119f-6a37-49d4-93a4-7a33cdaa28e0.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « Explorer filters » ; « Add shops to populate this folder. ·  » ; « Marketing calendar » ; « Highlight best »
- Extrait : `patterns/card-14.html`

### card-15 — `<button>` `.bg-card` `.flex` `.font-medium` `.gap-1.5` `.group/chip` `.h-8`
- Utilisé sur **29** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0c2ab447-942b-4ffc-a9f9-ffed1e7581a5.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html` …
- Usages relevés : « All trackers » ; « Abandoned Cart · 2 » ; « Alle Tracker » ; « Abandoned Cart · 10 » ; « Tous les trackers »
- Extrait : `patterns/card-15.html`

### card-16 — `<div>` `.border` `.border-dashed` `.border-destructive/30` `.flex` `.flex-col` `.gap-1.5`
- Utilisé sur **28** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « We couldn't load this shop's Meta ad library. Please try again. » ; « Unable to load Meta Ads Library insights. » ; « We couldn't load this shop's ad contents. Please try again. »
- Extrait : `patterns/card-16.html`

### card-17 — `<div>` `.bg-card` `.items-center` `.py-0.5` `.sticky` `.top-0` `.z-20`
- Utilisé sur **23** page(s) : `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html`, `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html` …
- Contient : Sélecteur / liste de choix
- Caché (fermé) dans la capture, structure conservée
- Usages relevés : —
- Extrait : `patterns/card-17.html`

### card-18 — `<div>` `.bg-card` `.border` `.border-border` `.overflow-hidden` `.rounded-card`
- Utilisé sur **21** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Contient : Chargement / skeleton
- Usages relevés : « :last-child:nth-child(odd)]:col-span-2"> » ; « :last-child:nth-child(odd)]:col-span-2"> Rank 21/571 Duplicates 2 Est. ad spend  » ; « :last-child:nth-child(odd)]:col-span-2"> Revenue Est. ad spend Price Units sold » ; « Open · whispore.com/products/anti-bad-breath-herbal-gel-supplement-by-whispore%E » ; « :last-child:nth-child(odd)]:col-span-2"> Visits/mo Revenue Active Meta ads Est.  » ; « :last-child:nth-child(odd)]:col-span-2"> Rang 1/2,5 k Doublons 8 Dépenses pub es » ; « FUNPUNCH® - Rage Bag :last-child:nth-child(odd)]:col-span-2"> CA Pro Dépenses pu » ; « funpunch.com Page produit · /products/funpunch%C2%AE-rage-bag Ouvrir · funpunch. »
- Extrait : `patterns/card-18.html`

### card-19 — `<div>` `.bg-card` `.sticky` `.top-0` `.z-15`
- Utilisé sur **20** page(s) : `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html`, `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/50135ec0-6a12-4e3e-8bb2-15b9fbb445fc.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « Products 1 » ; « Shops 1 » ; « Multi-type 1 »
- Extrait : `patterns/card-19.html`

### card-20 — `<nav>` `.absolute` `.bg-card` `.flex` `.flex-col` `.gap-1` `.inset-y-0`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « Choisir le fil » ; « Choose your feed »
- Extrait : `patterns/card-20.html`

### card-21 — `<div>` `.bg-surface-inverted-strong` `.h-full` `.overflow-hidden` `.relative` `.surface-inverted` `.w-full`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Contient : Chargement / skeleton
- Usages relevés : —
- Extrait : `patterns/card-21.html`

### card-22 — `<div>` `.bg-card` `.flex-1` `.h-full` `.max-w-107.5` `.min-w-80` `.overflow-hidden`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Contient : Chargement / skeleton, Onglets, Sélecteur / liste de choix
- Usages relevés : —
- Extrait : `patterns/card-22.html`

### card-23 — `<div>` `.bg-card` `.border` `.border-border` `.flex` `.flex-col` `.overflow-hidden`
- Utilisé sur **17** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Usages relevés : « Voir les publicités de cet annonceur » ; « See ads from this advertiser »
- Extrait : `patterns/card-23.html`

### card-24 — `<div>` `.bg-card` `.flex` `.flex-col` `.h-[calc(var(--app-dvh)-var(--mobile-topbar-h,0px)-var(--mobile-content-bottom,0px))]` `.items-center` `.min-h-0`
- Utilisé sur **16** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Contient : Sélecteur / liste de choix, Chargement / skeleton, Onglets
- Usages relevés : « Rechercher / Pour toi Tendances Marques suivies Raccourcis clavier svg]:size-5"  » ; « Search / For you Trending Following Keyboard shortcuts svg]:size-5" aria-label=" » ; « input]:my-0"> svg]:size-3.5"> svg]:size-3.5"> Divertissement et quiz z /z / b Se » ; « input]:my-0"> svg]:size-3.5"> svg]:size-3.5"> Divertissement et quiz Fashion Fas »
- Extrait : `patterns/card-24.html`

### card-25 — `<div>` `.bg-card` `.gap-x-2` `.gap-y-1` `.grid` `.grid-cols-[1fr_auto]` `.items-center`
- Utilisé sur **16** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Contient : Chargement / skeleton
- Usages relevés : « Estimée depuis la portée UE à un CPM de 9 $ » ; « Estimated from EU reach at a $9 CPM » ; « Rank 21/571 » ; « Duplicates 2 » ; « Viewers » ; « Revenue » ; « Est. ad spend » ; « Price »
- Extrait : `patterns/card-25.html`

### card-26 — `<div>` `.bg-card` `.border` `.border-border` `.mb-1.5` `.overflow-hidden` `.rounded-card`
- Utilisé sur **16** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Contient : Chargement / skeleton
- Usages relevés : « :last-child:nth-child(odd)]:col-span-2"> » ; « :last-child:nth-child(odd)]:col-span-2"> Active page ads 571 / 2.9K » ; « :last-child:nth-child(odd)]:col-span-2"> Pubs actives de la page 2,5 k / 9,9 k » ; « :last-child:nth-child(odd)]:col-span-2"> Active page ads 2.5K / 9.9K » ; « :last-child:nth-child(odd)]:col-span-2"> Active page ads 239 / 355 »
- Extrait : `patterns/card-26.html`

### card-27 — `<button>` `.bg-card` `.border` `.border-transparent!` `.border-tt-line` `.flex` `.gap-2`
- Utilisé sur **15** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html`, `dossier sans titre/518023aa-12f1-491d-a6fb-0f6506d3e69a.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « Rechercher » ; « Search »
- Extrait : `patterns/card-27.html`

### card-28 — `<div>` `.bg-card` `.flex` `.items-center` `.py-0.5` `.sticky` `.top-0`
- Utilisé sur **15** page(s) : `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/50135ec0-6a12-4e3e-8bb2-15b9fbb445fc.html`, `dossier sans titre/59c8c866-a2e9-411d-ab63-e216d5275df5.html`, `dossier sans titre/75f73cea-caf5-457a-9c49-4e9910e34c03.html`, `dossier sans titre/81aafa01-a9f8-41a2-a27a-26bec6283310.html` …
- Usages relevés : « Favorites 1 »
- Extrait : `patterns/card-28.html`

### card-29 — `<section>` `.bg-surface-inverted-strong` `.h-full` `.overflow-hidden` `.relative` `.surface-inverted` `.w-full`
- Utilisé sur **14** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Contient : Sélecteur / liste de choix, Curseur (slider)
- Usages relevés : « TV · Funpunch ORG » ; « TV · Get Sistera » ; « TV · Women's Health Expert - Dr. Emily Carter »
- Extrait : `patterns/card-29.html`

### card-30 — `<aside>` `.bg-card` `.flex-1` `.h-full` `.max-w-107.5` `.min-w-80` `.overflow-y-auto`
- Utilisé sur **14** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/10553498-e297-40ea-a721-bdb28d4e119e.html`, `dossier sans titre/18fc6cc3-e274-4885-b86f-b7289927d796.html`, `dossier sans titre/1bf6407e-99ef-416f-b44a-6b03d2d72f69.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html` …
- Contient : Onglets, Sélecteur / liste de choix
- Usages relevés : « Analyse · Ad » ; « Analysis » ; « Analysis · Ad » ; « Analysis · Primary text »
- Extrait : `patterns/card-30.html`

### card-31 — `<section>` `.min-h-full`
- Utilisé sur **13** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/28f1b5e7-f41c-4ab8-a3e0-3db8765ba703.html`, `dossier sans titre/38b9f456-cccc-426e-9067-20a6d327dd26.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html` …
- Contient : Sélecteur / liste de choix, Champ de saisie
- Usages relevés : « n » ; « Likes »
- Extrait : `patterns/card-31.html`

### card-32 — `<span>` `.grid` `.place-items-center` `.rounded-card` `.shrink-0` `.size-16` `.transition-colors`
- Utilisé sur **13** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/28f1b5e7-f41c-4ab8-a3e0-3db8765ba703.html`, `dossier sans titre/38b9f456-cccc-426e-9067-20a6d327dd26.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html` …
- Usages relevés : —
- Extrait : `patterns/card-32.html`

### card-33 — `<div>` `.-mx-6` `.bg-card` `.flex` `.flex-col` `.gap-6` `.halo-through`
- Utilisé sur **13** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/28f1b5e7-f41c-4ab8-a3e0-3db8765ba703.html`, `dossier sans titre/38b9f456-cccc-426e-9067-20a6d327dd26.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « Sub-folders »
- Extrait : `patterns/card-33.html`

### card-34 — `<div>` `.bg-input` `.border` `.border-transparent` `.duration-[var(--dur-quick)]` `.ease-out` `.flex`
- Utilisé sur **12** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html`, `dossier sans titre/48268b1a-2449-4e81-ba43-cfa737aa1395.html`, `dossier sans titre/5a6ee4d9-9f1c-40ff-a6c3-62d121cdb12a.html`, `dossier sans titre/7f3f3c63-7f0d-48a7-8ea9-0d3e2ec20a03.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « Explorer search »
- Extrait : `patterns/card-34.html`

### card-35 — `<div>` `.bg-foreground/[0.04]` `.flex` `.flex-1` `.items-center` `.justify-center` `.min-h-0`
- Utilisé sur **12** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html`, `dossier sans titre/48268b1a-2449-4e81-ba43-cfa737aa1395.html`, `dossier sans titre/5a6ee4d9-9f1c-40ff-a6c3-62d121cdb12a.html`, `dossier sans titre/7f3f3c63-7f0d-48a7-8ea9-0d3e2ec20a03.html` …
- Usages relevés : « <img alt aria-hidden=true class="w-60 max-w-none transition-transform duration-3 » ; « 11:51 how i make $5k/day dropshipping with this product research strategy (using »
- Extrait : `patterns/card-35.html`

### card-36 — `<span>` `.absolute` `.bg-card` `.grid` `.left-3` `.place-items-center` `.ring-1`
- Utilisé sur **12** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html`, `dossier sans titre/48268b1a-2449-4e81-ba43-cfa737aa1395.html`, `dossier sans titre/5a6ee4d9-9f1c-40ff-a6c3-62d121cdb12a.html`, `dossier sans titre/7f3f3c63-7f0d-48a7-8ea9-0d3e2ec20a03.html` …
- Usages relevés : —
- Extrait : `patterns/card-36.html`

### card-37 — `<div>` `.bg-foreground/[0.04]` `.flex` `.flex-1` `.min-h-0` `.overflow-hidden` `.pointer-events-none`
- Utilisé sur **12** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html`, `dossier sans titre/48268b1a-2449-4e81-ba43-cfa737aa1395.html`, `dossier sans titre/5a6ee4d9-9f1c-40ff-a6c3-62d121cdb12a.html`, `dossier sans titre/7f3f3c63-7f0d-48a7-8ea9-0d3e2ec20a03.html` …
- Contient : Sélecteur / liste de choix
- Usages relevés : « Track a competitor and see every new ad, email and price move the day it happens » ; « Recent Activity Likes 0 items 5d ago » ; « Gymshark 05:00:00 Loop Earplugs 10:00:00 Arntreal 15:00:00 Fashion Nova 20:00:00 » ; « Recent Activity hj 0 items 3w ago »
- Extrait : `patterns/card-37.html`

### card-38 — `<div>` `.bg-[url(/assets/home/sky.svg)]` `.bg-center` `.bg-cover` `.bg-foreground/[0.04]` `.flex` `.flex-1`
- Utilisé sur **12** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html`, `dossier sans titre/48268b1a-2449-4e81-ba43-cfa737aa1395.html`, `dossier sans titre/5a6ee4d9-9f1c-40ff-a6c3-62d121cdb12a.html`, `dossier sans titre/7f3f3c63-7f0d-48a7-8ea9-0d3e2ec20a03.html` …
- Usages relevés : « studio.skin »
- Extrait : `patterns/card-38.html`

### card-39 — `<div>` `.bg-showcase-tile` `.border` `.border-transparent` `.p-3` `.relative` `.rounded-card`
- Utilisé sur **12** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html`, `dossier sans titre/48268b1a-2449-4e81-ba43-cfa737aa1395.html`, `dossier sans titre/5a6ee4d9-9f1c-40ff-a6c3-62d121cdb12a.html`, `dossier sans titre/7f3f3c63-7f0d-48a7-8ea9-0d3e2ec20a03.html` …
- Usages relevés : —
- Extrait : `patterns/card-39.html`

### card-40 — `<button>` `.duration-150` `.ease-out` `.outline-none` `.pointer-events-auto` `.rounded-card` `.transition-transform`
- Utilisé sur **12** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html`, `dossier sans titre/48268b1a-2449-4e81-ba43-cfa737aa1395.html`, `dossier sans titre/5a6ee4d9-9f1c-40ff-a6c3-62d121cdb12a.html`, `dossier sans titre/7f3f3c63-7f0d-48a7-8ea9-0d3e2ec20a03.html` …
- Usages relevés : « Profit Margin » ; « Break-Even ROAS » ; « Hook Generator » ; « Apps Detector » ; « Theme Detector »
- Extrait : `patterns/card-40.html`


## <a id="button"></a>Bouton

### button-01 — `<button>` `.duration-press` `.ease-press` `.flex` `.items-center` `.justify-center` `.mx-auto`
- Utilisé sur **218** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html` …
- Usages relevés : « Notifications » ; « Notifications, 1 unread notification » ; « Benachrichtigungen, 1 ungelesene Benachrichtigungen »
- Extrait : `patterns/button-01.html`

### button-02 — `<button>` `."peer/menu-button`
- Utilisé sur **185** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html` …
- Usages relevés : « svg]:size-4 [&>svg]:shrink-0 text-sidebar-foreground/70 size-12 sidebar-nav-link »
- Extrait : `patterns/button-02.html`

### button-03 — `<button>` `.duration-150` `.flex` `.group` `.items-center` `.justify-center` `.outline-none`
- Utilisé sur **85** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html` …
- Usages relevés : « jdd763109@gmail.com » ; « Hidden personal information » ; « antoinevalton954@gmail.com »
- Extrait : `patterns/button-03.html`

### button-04 — `<button>` `.absolute` `.grid` `.outline-none` `.place-items-center` `.right-4.5` `.rounded-lg`
- Utilisé sur **84** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html` …
- Usages relevés : « Let the navigation fold »
- Extrait : `patterns/button-04.html`

### button-05 — `<button>` `.bg-control` `.border` `.border-control-border` `.font-medium` `.gap-2` `.h-control-sm`
- Utilisé sur **83** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html` …
- Usages relevés : « Date range: 7D » ; « Time range: Last 3 months » ; « Date range » ; « Time range: Last 6 months » ; « Granularity: Daily » ; « Sort by: Active ads — Descending » ; « Time period: Last 3 months » ; « Sort by: Spend (EU/UK data only) — Descending »
- Extrait : `patterns/button-05.html`

### button-06 — `<button>` `.flex` `.flex-1` `.font-semibold` `.gap-2` `.h-8` `.items-center`
- Utilisé sur **83** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html` …
- Usages relevés : « Brandback Machine »
- Extrait : `patterns/button-06.html`

### button-07 — `<button>` `.gap-2` `.h-8` `.inline-flex` `.items-center` `.leading-5` `.outline-none`
- Utilisé sur **83** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html` …
- Usages relevés : « Overview » ; « Calendar » ; « Similar Shops » ; « Products 110 » ; « Google 484 / 2.3K » ; « TikTok 784 » ; « Emails 177 » ; « Websites / LPs 167 »
- Extrait : `patterns/button-07.html`

### button-08 — `<button>` `.bg-ghost-selected` `.font-semibold` `.gap-2` `.h-8` `.inline-flex` `.items-center`
- Utilisé sur **79** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html` …
- Usages relevés : « Similar Shops » ; « Meta 141 / 7.9K » ; « Meta 94 / 6K » ; « Products 110 » ; « Popups 14 » ; « Google 5,479 / 13K » ; « Emails 157 » ; « Overview »
- Extrait : `patterns/button-08.html`

### button-09 — `<button>` `.bg-muted` `.flex-none` `.gap-2` `.h-8` `.inline-flex` `.items-center`
- Utilisé sur **67** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0aa51fc0-d43b-418d-8e5e-de15f3fae9b3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html` …
- Usages relevés : « Upgrade to Business to see how many users viewed and track this shop »
- Extrait : `patterns/button-09.html`

### button-10 — `<button>` `.-ml-3` `.bg-transparent` `.border-0` `.font-medium` `.gap-2` `.h-control-sm`
- Utilisé sur **62** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « Sort by: Added to folder — Descending » ; « Sort by: Ad rank · Rank — Ascending » ; « Sort by: Ad rank · Percentile — Ascending » ; « Sortieren nach: Zum Ordner hinzugefügt — Absteigend » ; « Sort by: First seen — Descending » ; « Sort by: Publication date — Descending » ; « Trier par: Ajout au dossier — Décroissant »
- Extrait : `patterns/button-10.html`

### button-11 — `<button>` `.flex-none` `.font-medium` `.gap-1` `.h-7` `.inline-flex` `.items-center`
- Utilisé sur **55** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html` …
- Usages relevés : « Add 4 more Landing Pages filters » ; « Add 4 more Pages / Advertisers filters » ; « Add 7 more Ads filters » ; « Add 6 more Ads filters » ; « Add 2 more Product filters » ; « Add 5 more Popup filters » ; « Add 8 more Ads filters » ; « Add 5 more Ads filters »
- Extrait : `patterns/button-11.html`

### button-12 — `<button>` `.flex` `.items-center` `.justify-center` `.outline-none` `.rounded-sm` `.shrink-0`
- Utilisé sur **49** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « About the EU and UK figures »
- Extrait : `patterns/button-12.html`

### button-13 — `<button>` `.flex` `.items-center` `.justify-center` `.outline-none` `.rounded-full` `.shrink-0`
- Utilisé sur **48** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « Country where the brand is registered. » ; « Market the shop sells in. » ; « Whether the ad's Reach goes up or down. » ; « Shape of the creative: 1:1, 9:16, 4:5… » ; « Ad's rank in its page. #1 is the most pushed. » ; « When the product was added to the shop. » ; « Reactions your team left on the item. » ; « Estimated visits to the shop per month. »
- Extrait : `patterns/button-13.html`

### button-14 — `<button>` `.cursor-default` `.flex` `.gap-1.5` `.items-center` `.outline-none` `.rounded-sm`
- Utilisé sur **46** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « Landing Pages details » ; « Platform Mix details » ; « Format Mix details » ; « TikTok Category details » ; « Traffic & sales details » ; « Products details »
- Extrait : `patterns/button-14.html`

### button-15 — `<div>` `.&quot;intercom-launcher`
- Utilisé sur **45** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/28f1b5e7-f41c-4ab8-a3e0-3db8765ba703.html`, `dossier sans titre/2ccba22a-ebf0-4be7-bf5e-6db3a8020359.html` …
- Usages relevés : « &quot;Ouvrir »
- Extrait : `patterns/button-15.html`

### button-16 — `<button>` `.absolute` `.inset-0` `.outline-none` `.rounded-t-md`
- Utilisé sur **45** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « Active ads » ; « Ads Launched » ; « Spend » ; « Partners » ; « Share » ; « Active TikToks » ; « Posts » ; « Views »
- Extrait : `patterns/button-16.html`

### button-17 — `<div>` `.-ml-1` `.-mr-1.5` `.-my-1` `.cursor-pointer` `.flex` `.gap-2`
- Utilisé sur **40** page(s) : `dossier sans titre/06411392-9c00-4b49-9192-f51551d0944e.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/219332d6-1243-44fb-a789-d585a6b48122.html`, `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/41dfb438-a39a-4c50-9b9d-6837716cbaa7.html` …
- Usages relevés : « ' style=content:var(--sf-img-6)!important> The Oodie 94 / 4.8K Active ads » ; « ' style=content:var(--sf-img-13)!important> The Oodie 421 / 16K Active ads +14 C » ; « ' style=content:var(--sf-img-4)!important> Loop 15K / 152K Active ads +58 Countr » ; « ' style=content:var(--sf-img-7)!important> The Ridge 4.3K / 57K Active ads +28 C » ; « ' style=content:var(--sf-img-10)!important> Alyssa Spencer 1.5K / 2.2K Active ad » ; « ' style=content:var(--sf-img-13)!important> Dr. Squatch 798 / 26K Active ads +14 » ; « ' style=content:var(--sf-img-12)!important> Loop Earplugs » ; « ' style=content:var(--sf-img-7)!important> The Oodie 784 TikToks 341K Followers  »
- Extrait : `patterns/button-17.html`

### button-18 — `<span>` `.cursor-pointer` `.flex-1` `.min-w-0` `.overflow-hidden` `.relative` `.text-caption`
- Utilisé sur **40** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « theoodie.co.uk /collections/lounge-sets » ; « theoodie.co.uk /collections/outerwear » ; « theoodie.co.uk /collections/limited-promo » ; « theoodie.co.uk /collections/pokemon-collection » ; « theoodie.co.uk /collections/oodies » ; « oodie.eu /collections/limited-promo » ; « theoodie.com /collections/game-of-thrones » ; « theoodie.com /collections/oodie-pj-sets »
- Extrait : `patterns/button-18.html`

### button-19 — `<button>` `.cursor-default` `.inline-flex` `.items-center` `.outline-none` `.rounded-sm`
- Utilisé sur **39** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/16832859-4430-4191-84e7-8bf2785ffef1.html`, `dossier sans titre/1d4adb6d-a0e3-43a8-b9c1-b2d825fc0c20.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html` …
- Usages relevés : « Facebook followers: 366K followers » ; « Instagram followers: 505K followers »
- Extrait : `patterns/button-19.html`

### button-20 — `<div>` `.intercom-launcher` `.intercom-lightweight-app-launcher`
- Utilisé sur **38** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/12eede58-6647-47dd-bcb0-e54da8ecf9e8.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html`, `dossier sans titre/2ae04b53-3289-4d89-a90c-97c4de04aa9b.html` …
- Usages relevés : « Open Intercom Messenger »
- Extrait : `patterns/button-20.html`

### button-21 — `<button>` `."peer/menu-button`
- Utilisé sur **38** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html` …
- Usages relevés : « svg]:size-4 [&>svg]:shrink-0 text-sidebar-foreground/70 size-12 sidebar-nav-link »
- Extrait : `patterns/button-21.html`

### button-22 — `<button>` `."absolute`
- Utilisé sur **36** page(s) : `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/219332d6-1243-44fb-a789-d585a6b48122.html`, `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/44657091-b335-4ed1-88b7-667aa849fcac.html`, `dossier sans titre/44ec43e5-3d3b-449d-ae48-73e5db17e3f3.html` …
- Usages relevés : « Select Dr. Squatch » ; « Select Momcozy Official » ; « Select LoopEarplugs » ; « Select Still don't know what to get her? 🎁 » ; « Select Your Christmas cutoff is tonight » ; « Select Still shopping? DON'T PANIC, we gotchu. » ; « Select Upgrade to Carbon Fiber » ; « Select Blissy Brand »
- Extrait : `patterns/button-22.html`

### button-23 — `<button>` `.flex` `.flex-1` `.gap-3` `.items-center` `.min-w-0` `.px-1.5`
- Utilisé sur **35** page(s) : `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/219332d6-1243-44fb-a789-d585a6b48122.html`, `dossier sans titre/28e74921-b4ec-4e37-8b2c-a847eb0a6f28.html`, `dossier sans titre/44657091-b335-4ed1-88b7-667aa849fcac.html`, `dossier sans titre/44ec43e5-3d3b-449d-ae48-73e5db17e3f3.html` …
- Usages relevés : « Ad rank 1/421. Unchanged over 7 days » ; « Ad rank 21/421. Up 5 places in 7 days » ; « Ad rank 43/421. Down 36 places in 7 days » ; « Ad rank 3,041/15K. Up 721 places in 7 days » ; « Ad rank 9,745/15K. Down 895 places in 7 days » ; « Ad rank 1,314/4.3K. Down 409 places in 7 days » ; « Ad rank 919/4.3K. Up 10 places in 7 days » ; « Ad rank 1,365/1.5K. Up 188 places in 7 days »
- Extrait : `patterns/button-23.html`

### button-24 — `<button>` `.duration-press` `.ease-press` `.flex` `.items-center` `.justify-center` `.mx-auto`
- Utilisé sur **33** page(s) : `dossier sans titre/01eb8f69-389b-44af-8990-cd833c2cbfb9.html`, `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/1dd7a65b-e756-4d77-9aa5-6a10061f269f.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html` …
- Usages relevés : « Light mode »
- Extrait : `patterns/button-24.html`

### button-25 — `<button>` `.focus-proxy` `.grid` `.place-items-center` `.rounded-lg` `.shrink-0` `.size-9`
- Utilisé sur **31** page(s) : `dossier sans titre/06afa067-52d4-48ce-a035-82958a73791a.html`, `dossier sans titre/09a1f358-ab48-4388-ae1e-02002ac02370.html`, `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/28f1b5e7-f41c-4ab8-a3e0-3db8765ba703.html`, `dossier sans titre/38b9f456-cccc-426e-9067-20a6d327dd26.html` …
- Usages relevés : « Show folders sidebar » ; « Hide folders sidebar »
- Extrait : `patterns/button-25.html`

### button-26 — `<button>` `.-mb-px` `.@container/kpi` `.border-b-2` `.border-transparent` `.cursor-pointer` `.flex`
- Utilisé sur **31** page(s) : `dossier sans titre/0d0a00d0-d870-451d-851b-cacf28e0f476.html`, `dossier sans titre/219332d6-1243-44fb-a789-d585a6b48122.html`, `dossier sans titre/43fc0f65-9ec6-42dd-b0f7-25de461ba950.html`, `dossier sans titre/44ec43e5-3d3b-449d-ae48-73e5db17e3f3.html`, `dossier sans titre/481ee99a-e7bd-404b-a0dd-bcc4b76c92d4.html` …
- Usages relevés : « Spend — — — Switch to EU/UK » ; « Reach — — — Switch to EU/UK »
- Extrait : `patterns/button-26.html`

### button-27 — `<button>` `.decoration-dotted` `.duration-150` `.ease-out` `.justify-self-center` `.outline-none` `.rounded-sm`
- Utilisé sur **29** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html` …
- Usages relevés : « Select all » ; « Exclude all » ; « Include every option shown » ; « Exclude every option shown »
- Extrait : `patterns/button-27.html`

### button-28 — `<button>` `.flex` `.gap-2` `.items-center` `.min-h-8` `.min-w-0` `.px-1.5`
- Utilisé sur **28** page(s) : `dossier sans titre/0093ed3a-cabc-43a0-ad3a-a318f652ffa6.html`, `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/234c8a00-439f-4b7d-b33f-fae18e3be4a7.html`, `dossier sans titre/2b73119f-6a37-49d4-93a4-7a33cdaa28e0.html`, `dossier sans titre/365f5a2a-daa6-420c-a768-ab8fca76b7bb.html` …
- Usages relevés : « Brandtracker slots: 0 / 0 » ; « Brandtracker-Plätze: 0 / 0 » ; « Slots Brandtracker: 0 / 0 »
- Extrait : `patterns/button-28.html`

### button-29 — `<button>` `.bg-control` `.border` `.border-control-border-strong` `.duration-150` `.ease-out` `.font-medium`
- Utilisé sur **26** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html`, `dossier sans titre/3632797b-0778-4ad4-820e-6e500d5862b6.html` …
- Usages relevés : « United States, United Kingdom, Canada, Australia » ; « United Kingdom, France, Germany, Italy, Spain, Netherlands, Belgium, Poland +38 » ; « United States, Canada, Mexico, Antigua &amp; Barbuda, Bahamas, Barbados, Belize, Costa Rica +17 » ; « Australia, Japan, South Korea, India, Singapore, New Zealand, China, Hong Kong +36 » ; « Brazil, Argentina, Chile, Colombia, Peru, Bolivia, Ecuador, Guyana +15 »
- Extrait : `patterns/button-29.html`

### button-30 — `<button>` `.flex` `.flex-1` `.gap-2` `.items-center` `.min-h-9` `.min-w-0`
- Utilisé sur **26** page(s) : `dossier sans titre/0bc3c2f7-409e-4cd2-a573-617e0b4d7bf3.html`, `dossier sans titre/1aa7bf78-3583-42b7-a04d-2629ab5a1504.html`, `dossier sans titre/24858301-709a-46a0-a781-111e0ce18dd9.html`, `dossier sans titre/2ed14c4f-162c-4e15-bbc9-93570c76e75e.html`, `dossier sans titre/3632797b-0778-4ad4-820e-6e500d5862b6.html` …
- Usages relevés : « Fashion Fashion » ; « Arts & Hobbies Arts & Hobbies » ; « Beauty & Care Beauty & Care » ; « Home & Garden Home & Garden » ; « Business & Industrial Business & Industrial » ; « Food & Drink Food & Drink » ; « Health & Supplements Health & Supplements » ; « Electronics & Tech Electronics & Tech »
- Extrait : `patterns/button-30.html`

### button-31 — `<button>` `.cursor-default` `.inline-flex` `.outline-none` `.relative` `.rounded-sm` `.t-target-24`
- Utilisé sur **25** page(s) : `dossier sans titre/0c38cea7-3665-4e05-b3cf-dd23f035732a.html`, `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/2882a766-beb1-4073-9156-34ed486f33a6.html`, `dossier sans titre/29f3c618-ac6a-4f8c-beff-ca76c32b78d3.html`, `dossier sans titre/2f57a684-57a5-4d98-85ae-0cc410922130.html` …
- Usages relevés : « Émirats arabes unis, Autriche, Australie, Belgique, Canada, Suisse, Allemagne, Danemark, Espagne, Finlande, France, Roya » ; « Visitors by country » ; « Countries targeted » ; « United Arab Emirates, Austria, Australia, Belgium, Canada, Switzerland, Germany, Denmark, Spain, Finland, France, United » ; « United Kingdom, United States » ; « Top visitor countries »
- Extrait : `patterns/button-31.html`

### button-32 — `<button>` `.cursor-pointer` `.flex` `.outline-none` `.relative` `.rounded-md` `.shrink-0`
- Utilisé sur **25** page(s) : `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/29f3c618-ac6a-4f8c-beff-ca76c32b78d3.html`, `dossier sans titre/2f57a684-57a5-4d98-85ae-0cc410922130.html`, `dossier sans titre/3047a000-3b16-418f-a4e8-e7ca580d75a1.html`, `dossier sans titre/32d9e8b8-4cae-4e88-b444-ae09cf6674d5.html` …
- Usages relevés : « Open product details · Grey » ; « Open product details · Black Cat » ; « Open product details · Blue » ; « Open this ad from The Oodie » ; « Open product details · Loop Dream™ » ; « Open product details · Loop Quiet™ 2 » ; « Open product details · Loop Experience™ 2 » ; « Open this ad from Loop Earplugs »
- Extrait : `patterns/button-32.html`

### button-33 — `<button>` `.flex-none` `.grid` `.place-items-center` `.rounded-md` `.size-5` `.t-press`
- Utilisé sur **24** page(s) : `dossier sans titre/1f6fa1ca-b17c-42ce-8855-c2a628e4b397.html`, `dossier sans titre/211bd461-146a-45f0-8b3a-e35987d67dcb.html`, `dossier sans titre/219332d6-1243-44fb-a789-d585a6b48122.html`, `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/4d384844-4986-4af5-a728-4edf0e4c7a66.html` …
- Usages relevés : « Remove the Media Type filter » ; « Remove the Status filter » ; « Remove the Reactions filter » ; « Remove the Ad Creation Date filter » ; « Remove the CTA filter » ; « Remove the Language filter » ; « Remove the Landing Pages filter »
- Extrait : `patterns/button-33.html`

### button-34 — `<button>` `.bg-brand-solid` `.flex` `.focus-proxy` `.font-medium` `.gap-2` `.h-8`
- Utilisé sur **23** page(s) : `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html`, `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html` …
- Usages relevés : « New folder »
- Extrait : `patterns/button-34.html`

### button-35 — `<button>` `.flex` `.focus-proxy` `.font-medium` `.gap-2` `.h-8` `.items-center`
- Utilisé sur **23** page(s) : `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html`, `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html` …
- Usages relevés : « All saved » ; « All folders » ; « Archived 1 » ; « hj 0 »
- Extrait : `patterns/button-35.html`

### button-36 — `<button>` `.flex` `.flex-1` `.focus-proxy` `.font-semibold` `.gap-2` `.group/toggle`
- Utilisé sur **23** page(s) : `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html`, `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/4c18bebb-1af8-4ce3-96fd-20ca8e9ced46.html` …
- Usages relevés : « Collapse: Folders » ; « Collapse: Favorites »
- Extrait : `patterns/button-36.html`

### button-37 — `<button>` `.grid` `.outline-none` `.place-items-center` `.rounded-sm` `.shrink-0` `.size-5`
- Utilisé sur **20** page(s) : `dossier sans titre/0b541ab8-8f06-481e-b158-c9d8d29762da.html`, `dossier sans titre/32d9e8b8-4cae-4e88-b444-ae09cf6674d5.html`, `dossier sans titre/365f5a2a-daa6-420c-a768-ab8fca76b7bb.html`, `dossier sans titre/44657091-b335-4ed1-88b7-667aa849fcac.html`, `dossier sans titre/45f143ca-ab32-43f6-86fb-f54ebb4e7843.html` …
- Usages relevés : « Show spend » ; « Show reach » ; « Ausgaben anzeigen » ; « Voir la dépense »
- Extrait : `patterns/button-37.html`

### button-38 — `<button>` `.flex` `.flex-1` `.gap-2` `.h-8` `.items-center` `.min-w-0`
- Utilisé sur **20** page(s) : `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html`, `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/50135ec0-6a12-4e3e-8bb2-15b9fbb445fc.html` …
- Usages relevés : « Products » ; « Shops » ; « Multi-type »
- Extrait : `patterns/button-38.html`

### button-39 — `<button>` `.flex` `.gap-2` `.items-center` `.min-w-0` `.py-1.5` `.rounded-md`
- Utilisé sur **20** page(s) : `dossier sans titre/0bfdeb75-e256-4f53-b665-a5497af4f607.html`, `dossier sans titre/3ecbfac1-820c-4ae4-975f-d283d3dcb550.html`, `dossier sans titre/4317f9c1-a5fe-4377-b23e-c3e1ed87d2bd.html`, `dossier sans titre/4ac7ae74-91f4-41c4-9b61-b4c4c03a26ff.html`, `dossier sans titre/50135ec0-6a12-4e3e-8bb2-15b9fbb445fc.html` …
- Usages relevés : « n » ; « hj » ; « Likes »
- Extrait : `patterns/button-39.html`

### button-40 — `<button>` `.bg-muted` `.flex` `.flex-none` `.font-medium` `.h-6` `.items-center`
- Utilisé sur **20** page(s) : `dossier sans titre/0c9f75e2-dea6-4fae-9823-2131bfbde51e.html`, `dossier sans titre/29f3c618-ac6a-4f8c-beff-ca76c32b78d3.html`, `dossier sans titre/2f57a684-57a5-4d98-85ae-0cc410922130.html`, `dossier sans titre/3047a000-3b16-418f-a4e8-e7ca580d75a1.html`, `dossier sans titre/365f5a2a-daa6-420c-a768-ab8fca76b7bb.html` …
- Usages relevés : « 2 more: Home &amp; Garden › Bed &amp; Bath, Sports &amp; Outdoors › Fan Gear &amp; Apparel » ; « 1 more: Home &amp; Garden › Bed &amp; Bath » ; « 2 more: Haus &amp; Garten › Schlafzimmer &amp; Bad, Sport &amp; Outdoor › Fanartikel &amp; Bekleidung » ; « 1 more: Haus &amp; Garten › Schlafzimmer &amp; Bad » ; « 2 more: Maison et jardin › Chambre et salle de bain, Sports et plein air › Accessoires et vêtements de supporters »
- Extrait : `patterns/button-40.html`
