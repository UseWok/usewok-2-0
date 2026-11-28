// User-supplied directory list; links checked against first-party sites on 2026-10-27.
import paid0 from "@/assets/directories/saaslocator.com.png.asset.json";
import paid1 from "@/assets/directories/startupjuicer.com.png.asset.json";
import paid2 from "@/assets/directories/productwatch.io.png.asset.json";
// Xplorer remains unresolved; do not invent a destination.
import logo0 from "@/assets/directories/sourceforge.net.png.asset.json";
import logo1 from "@/assets/directories/crunchbase.com-180.png.asset.json";
import logo2 from "@/assets/directories/www.f6s.com.png.asset.json";
import logo3 from "@/assets/directories/slashdot.org.png.asset.json";
import logo4 from "@/assets/directories/saas-scout-hub.base44.app.png.asset.json";
import logo5 from "@/assets/directories/saashive.com.png.asset.json";
import logo6 from "@/assets/directories/www.saashub.com.png.asset.json";
import logo7 from "@/assets/directories/alternativeto.net.png.asset.json";
import logo8 from "@/assets/directories/wellfound.com.png.asset.json";
import logo9 from "@/assets/directories/tracxn.com.png.asset.json";
import logo10 from "@/assets/directories/webcatalog.io.png.asset.json";
import logo11 from "@/assets/directories/startupstash.com.png.asset.json";
import logo12 from "@/assets/directories/aitoolboard.com.png.asset.json";
import logo13 from "@/assets/directories/versily.com.png.asset.json";
import logo14 from "@/assets/directories/www.activesearchresults.com.png.asset.json";
import logo15 from "@/assets/directories/www.businesstoolvault.com.png.asset.json";
import logo16 from "@/assets/directories/hub.dailyzaps.com.png.asset.json";
import logo17 from "@/assets/directories/digitalcreatorai.com.png.asset.json";
import logo18 from "@/assets/directories/indiehackers.com-152.png.asset.json";
import logo19 from "@/assets/directories/apprater.net.png.asset.json";
import logo20 from "@/assets/directories/www.nxgntools.com.png.asset.json";
import logo21 from "@/assets/directories/peerpush.com.png.asset.json";
import logo22 from "@/assets/directories/www.promoteproject.com.png.asset.json";
import logo23 from "@/assets/directories/theaisearchdirectory.com.png.asset.json";
import logo25 from "@/assets/directories/toolscase.com.png.asset.json";
import logo26 from "@/assets/directories/www.linkcentre.com.png.asset.json";
import logo27 from "@/assets/directories/aitoolsdirectory.com.png.asset.json";
import logo29 from "@/assets/directories/clapstorm.com.png.asset.json";
import logo30 from "@/assets/directories/whatlaunched.today.png.asset.json";
import logo31 from "@/assets/directories/hunt0.com.png.asset.json";
import logo32 from "@/assets/directories/www.launchvibe.app.png.asset.json";
import logo28 from "@/assets/directories/mataroa.blog.png.asset.json";
import extra0 from "@/assets/directories/rant.li.png.asset.json";
import extra1 from "@/assets/directories/stackshare.io.png.asset.json";
import extra2 from "@/assets/directories/ramen.tools.png.asset.json";
export const CLIENT_DIRECTORIES = [
{name:"SourceForge", url:"https://sourceforge.net/", logo:logo0.url},
{name:"Crunchbase", url:"https://www.crunchbase.com/", logo:logo1.url},
{name:"F6S", url:"https://www.f6s.com/", logo:logo2.url},
{name:"Slashdot", url:"https://slashdot.org/", logo:logo3.url},
{name:"SaaS Scout Hub", url:"https://saas-scout-hub.base44.app/", logo:logo4.url},
{name:"SaaSHive", url:"https://getsewok.com/", logo:logo5.url},
{name:"SaaSHub", url:"https://www.saashub.com/", logo:logo6.url},
{name:"AlternativeTo", url:"https://alternativeto.net/", logo:logo7.url},
{name:"WellFound", url:"https://wellfound.com/", logo:logo8.url},
{name:"Tracxn", url:"https://tracxn.com/", logo:logo9.url},
{name:"WebCatalog", url:"https://webcatalog.io/en", logo:logo10.url},
{name:"Startup Stash", url:"https://startupstash.com/", logo:logo11.url},
{name:"AIToolboard", url:"https://aitoolboard.com/", logo:logo12.url},
{name:"Versily", url:"https://versily.com/", logo:logo13.url},
{name:"Active Search Results", url:"https://www.activesearchresults.com/", logo:logo14.url},
{name:"Business Tool Vault", url:"https://www.businesstoolvault.com/", logo:logo15.url},
{name:"Daily Zaps", url:"https://hub.dailyzaps.com/", logo:logo16.url},
{name:"DigitalCreatorAI", url:"https://digitalcreatorai.com/", logo:logo17.url},
{name:"Indie Hacker", url:"https://www.indiehackers.com/", logo:logo18.url},
{name:"AppRater", url:"https://apprater.net/", logo:logo19.url},
{name:"NXGN Tools", url:"https://www.nxgntools.com/", logo:logo20.url},
{name:"PeerPush", url:"https://peerpush.com/", logo:logo21.url},
{name:"PromoteProject", url:"https://www.promoteproject.com/", logo:logo22.url},
{name:"The AI Search Directory", url:"https://theaisearchdirectory.com/", logo:logo23.url},
{name:"The AI Tool Xplorer", url:null, logo:null},
{name:"Toolscase", url:"https://toolscase.com/", logo:logo25.url},
{name:"Link Centre", url:"https://www.linkcentre.com/", logo:logo26.url},
{name:"AI Tools Directory", url:"https://aitoolsdirectory.com/", logo:logo27.url},
{name:"Mataroa", url:"https://mataroa.blog/", logo:logo28.url},
{name:"Clapstorm", url:"https://clapstorm.com", logo:logo29.url},
{name:"What Launched Today", url:"https://whatlaunched.today", logo:logo30.url},
{name:"HUNT0", url:"https://hunt0.com/", logo:logo31.url},
{name:"LaunchVibe", url:"https://www.launchvibe.app/", logo:logo32.url}
];
/** Paid pricing platforms delivered as Authority links. */
export const AUTHORITY_PLATFORMS = [
{name:"SaaSLocator", url:"https://saaslocator.com/", logo:paid0.url},
{name:"StartupJuicer", url:"https://startupjuicer.com/", logo:paid1.url},
{name:"ProductWatch", url:"https://productwatch.io/", logo:paid2.url}
];
/** Directories an admin can add to a client's list beyond the standard catalog (first-party icons, fetched from each site). */
export const EXTRA_DIRECTORIES = [
{name:"Rant.li", url:"https://rant.li/", logo:extra0.url},
{name:"StackShare", url:"https://stackshare.io/", logo:extra1.url},
{name:"Ramen.Tools", url:"https://ramen.tools/", logo:extra2.url}
];
const ALL = () => [...CLIENT_DIRECTORIES, ...AUTHORITY_PLATFORMS, ...EXTRA_DIRECTORIES];
const key = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "").replace(/s$/, "");
const bare = (h) => String(h || "").toLowerCase().replace(/^www\./, "");
/** The directory's own stored logo, matched by its name first (the list the client sees), then by site.
 *  Falls back to the site's public favicon only for a directory outside the stored set. */
export function realDirectoryLogo({ name, host } = {}) {
  const byName = name && ALL().find(d => d.logo && key(d.name) === key(name));
  if (byName) return byName.logo;
  const h = bare(host);
  const bySite = h && ALL().find(d => d.logo && d.url && bare(new URL(d.url).hostname) === h);
  if (bySite) return bySite.logo;
  return h ? `https://www.google.com/s2/favicons?sz=128&domain=${h}` : "";
}
export const directoryLogo = (host) => ALL().find(d => d.url && new URL(d.url).hostname.replace(/^www\./, "") === host.replace(/^www\./, ""))?.logo || "";
