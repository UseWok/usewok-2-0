// Every integration the Settings → Integrations window offers, in display order.
// mode "form": a window asks for the details and they are checked against the platform before saving.
// mode "oauth": one click sends the account owner to the platform's own approval screen.
const L = "/assets/usewok/integrations/v2/";

export const GROUPS = [
  { id: "cms", title: "Blog & CMS", text: "Where your AI team publishes articles." },
  { id: "search", title: "Search data", text: "Real search clicks and traffic in your reports." },
  { id: "social", title: "Social networks", text: "Where your posts go out." },
];

const url = (name, label, placeholder, hint) => ({ name, label, type: "url", placeholder, hint });
const text = (name, label, placeholder, hint, extra = {}) => ({ name, label, type: "text", placeholder, hint, ...extra });
const secret = (name, label, placeholder, hint) => ({ name, label, type: "password", placeholder, hint, secret: true });

const blog = url('blog', 'Public article directory', 'https://example.com/blog/', 'Public URL before the article slug.');
export const CATALOG = [
  {
    id: "hashnode", group: "cms", name: "Hashnode", sub: "Developer blog", logo: "/models/hashnode.png", mode: "form",
    text: "Publish Markdown to a Hashnode publication using its owner's personal access token.",
    fields: [text("publicationId", "Publication ID or blog domain", "example.hashnode.dev", "Use the public domain or the 24-character publication ID, not your user ID."), secret("token", "Personal access token", "Hashnode personal access token")],
  },
  {
    id: "wordpress", group: "cms", name: "WordPress", sub: "Blog", logo: L + "wordpress.svg", mode: "form",
    text: "Publish to your WordPress site with an application password (Users → Profile → Application passwords).",
    fields: [url("site", "Site address", "https://blog.example.com"), text("username", "Username", "admin"), secret("password", "Application password", "xxxx xxxx xxxx xxxx xxxx xxxx")],
  },
  {
    id: "shopify", group: "cms", name: "Shopify", sub: "Store blog", logo: L + "shopify.svg", mode: "form",
    text: "Publish to your store's blog with an Admin API access token from a custom app that can write content.",
    fields: [text("store", "Store domain", "your-store.myshopify.com"), text('blogId','Blog ID','Numeric ID from Shopify Admin'), text('author','Author name','Blog author'),secret("token", "Admin API access token", "shpat_…")],
  },
  {
    id: "wix", group: "cms", name: "Wix", sub: "Blog", logo: L + "wix.svg", mono: true, mode: "form",
    text: "Enable Read Draft Blog Posts and Manage Blog on your Wix API key. Use a blog writer or editor as author.",
    fields: [text("site_id", "Site ID", "From the address of your site's dashboard"), text('memberId','Author member ID','Wix member ID'),blog,secret("key", "API key", "IST.…")],
  },
  {
    id: "webflow", group: "cms", name: "Webflow", sub: "CMS collection", logo: L + "webflow.svg", mode: "form",
    text: "Publish to a CMS collection of your Webflow site with a site API token that can write CMS content.",
    fields: [text('collection','Collection ID','Blog collection ID'),blog,secret("token", "Site API token", "Site settings → Apps & integrations")],
  },
  {
    id: "framer", group: "cms", name: "Framer", sub: "CMS collection", logo: L + "framer.svg", dark: L + "framer-dark.svg", mode: "form",
    text: 'Requires a deployed Framer Server API bridge. Accept signed usewok.ping and usewok.article.publish events, update your collection, publish, deploy and return the article URL in url.',
    fields: [url('endpoint','Framer publishing bridge','https://example.com/api/framer'),secret('signing','Bridge signing secret','At least 16 characters')],
  },
  {
    id: "ghost", group: "cms", name: "Ghost", sub: "Blog & newsletter", logo: L + "ghost.svg", mono: true, mode: "form",
    text: "Publish to your Ghost site with the Admin API key of a custom integration (Settings → Integrations).",
    fields: [url("site", "Admin API URL", "https://example.ghost.io"), secret("key", "Admin API key", "id:secret")],
  },
  {
    id: "sanity", group: "cms", name: "Sanity", sub: "Headless CMS", logo: L + "sanity.svg", dark: L + "sanity-dark.svg", mode: "form",
    text: "Write articles as documents in your Sanity dataset with a token that has Editor rights.",
    fields: [text("project", "Project ID", "abc123de"), text("dataset", "Dataset", "production", "", { value: "production" }), text('docType','Document type','post'),text('bodyField','Portable Text field','body'),blog,secret("token", "API token", "sk…")],
  },
  {
    id: "builders", group: "cms", name: "AI builders", sub: "Lovable, Cursor, Claude Code +5", mode: "form",
    stack: [
      { name: "Lovable", logo: L + "lovable.svg" },
      { name: "Cursor", logo: L + "cursor.svg", dark: L + "cursor-dark.svg" },
      { name: "Claude Code", logo: L + "claude-code.svg" },
      { name: "Codex", logo: "/models/chatgpt.png", dark: "/models/chatgpt-w.png" },
      { name: "Base44", logo: "/api/logo?domain=base44.com" },
      { name: "Replit", logo: L + "replit.svg" },
      { name: "Bolt", logo: L + "bolt.svg", dark: L + "bolt-dark.svg" },
      { name: "v0", logo: L + "v0.svg", dark: L + "v0-dark.svg" },
    ],
    text: "Connect the GitHub repository synced with your site. Your blog must render Markdown files from the chosen folder. A commit alone does not publish the site.",
    fields: [text("repo", "GitHub repository", "owner/my-site"), text('branch','Synchronized branch','Branch synced with your site'),text('folder','Articles folder','content/blog','Your site must render Markdown from this folder. Republish your site after each commit.'),blog, secret("token", "GitHub access token", "github_pat_…", "Fine-grained token with Contents: read and write on this repository.")],
  },
  {
    id: "webhook", group: "cms", name: "Other site", sub: "Webhook", logo: L + "webhook.svg", mono: true, mode: "form",
    text: "Accept a signed usewok.ping, then usewok.article.publish with id, title, slug, markdown, html and image. Return JSON with the public article URL in url. Deduplicate by id.",
    fields: [url("endpoint", "Webhook address", "https://example.com/api/usewok"), secret("signing", "Signing secret", "At least 16 characters", "Sent as an HMAC-SHA256 signature in the X-UseWok-Signature header.")],
  },

  { id: "gsc", group: "search", name: "Search Console", sub: "Google clicks", logo: L + "search-console.svg", mode: "oauth", oauth: "GOOGLE" },
  { id: "ga4", group: "search", name: "Google Analytics", sub: "Traffic", logo: L + "google-analytics.svg", mode: "oauth", oauth: "GOOGLE" },
  {
    id: "bing", group: "search", name: "Bing Webmaster", sub: "Bing & Copilot clicks", logo: L + "bing.svg", mode: "form",
    text: "Bing powers Copilot answers. Add the API key from Bing Webmaster Tools (Settings → API access).",
    fields: [secret("key", "API key", "32 characters")],
  },

  { id: "linkedin", group: "social", name: "LinkedIn", sub: "Member profile", logo: L + "linkedin.svg", mode: "oauth", oauth: "LINKEDIN" },
  { id: "facebook", group: "social", name: "Facebook", sub: "Page", logo: L + "facebook.svg", mode: "oauth", oauth: "META" },
  { id: "x", group: "social", name: "X", sub: "Account", logo: L + "x.svg", dark: L + "x-dark.svg", mode: "oauth", oauth: "X" },
  {
    id: "mastodon", group: "social", name: "Mastodon", sub: "Account", logo: L + "mastodon.svg", mode: "form",
    text: "Connect your Mastodon account securely via your instance's OAuth. No password required.",
    fields: [text("instance", "Server instance", "mastodon.social", "E.g. mastodon.social, mstdn.social, piaille.fr")],
  },
  {
    id: "bluesky", group: "social", name: "Bluesky", sub: "Account", logo: L + "bluesky.svg", mode: "form",
    text: "Connect your Bluesky account via official AT Protocol OAuth. No application password required.",
    fields: [text("handle", "Bluesky handle", "username.bsky.social", "Your Bluesky username or custom domain", { prefix: "@" })],
  },
  { id: "tiktok", group: "social", name: "TikTok", sub: "Account", logo: L + "tiktok.svg", dark: L + "tiktok-dark.svg", mode: "oauth", oauth: "TIKTOK" },
  { id: "pinterest", group: "social", name: "Pinterest", sub: "Boards", logo: L + "pinterest.svg", mode: "oauth", oauth: "PINTEREST" },
  { id: "instagram", group: "social", name: "Instagram", sub: "Business account", logo: L + "instagram.svg", mode: "oauth", oauth: "META" },
];

export const byId = (id) => CATALOG.find((p) => p.id === id) || null;

// What the browser needs to draw the connect windows: never anything secret, only labels and placeholders.
export function publicCatalog() {
  return CATALOG.filter((p) => p.mode === "form").map((p) => ({
    id: p.id, group: p.group,
    name: p.name,
    text: p.text,
    fields: p.fields.map(({ name, label, type, placeholder, hint, value, prefix }) => ({ name, label, type, placeholder, hint, value, prefix })),
  }));
}