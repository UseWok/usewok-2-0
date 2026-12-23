const bridge = `Use a developer-managed HTTPS endpoint, not the URL of your homepage. Set the same random secret (at least 16 characters) on the server and in UseWok. Never put it in browser code.
Verify X-UseWok-Signature against sha256= followed by the lowercase hex HMAC-SHA256 of the exact request bytes using that secret. Reject mismatches and stale sent_at timestamps. Respond to usewok.ping with HTTP 200 without creating anything.
For usewok.article.publish, read id, title, slug, markdown, html, image and sent_at. Save the article once per id (also sent as Idempotency-Key). Return HTTP 200 and JSON with a url field containing the full public HTTPS article link. For a duplicate, return the original link.`;
const entries = {
hashnode:['apidocs.hashnode.com',`In Hashnode, select the publication you own and copy its publication ID. Create a personal access token from your Hashnode developer settings. Enter the ID or public blog domain and the token in Settings → Integrations → Hashnode. The connection verifies ownership without publishing a test article.
Approve an article in Strategist and choose Hashnode under Publish now. UseWok sends Markdown with the article's cover and up to five tags, then checks the public URL. If delivery is unconfirmed, check Hashnode before trying again.`],
wordpress:['developer.wordpress.org/rest-api/reference/application-passwords/',`Sign in to WordPress with a dedicated author who can publish posts. Open Users → Profile → Application Passwords. Name the password UseWok and click Add New Application Password.
Copy the generated password immediately. In UseWok enter your HTTPS site address, WordPress login name and this password, not your normal login password.
If access fails, check that your host allows the REST API and forwards the Authorization header. The connection checks your user; publishing creates a public post, not a draft.`],
shopify:['shopify.dev/docs/api/admin-graphql/latest/mutations/articleCreate',`In Shopify Admin, open Content → Blog posts → Manage blogs. Open the target blog and copy its numeric ID from the address. Use the permanent store domain ending in .myshopify.com.
Have the store owner install an app with write_content access. Approve any changed scopes and obtain an Admin API access token, not a Storefront token or client secret.
Enter the store domain, blog ID, public author name and token. Check that the Online Store displays this blog. If your installation issues short-lived tokens, reconnect when they expire.`],
wix:['dev.wix.com/docs/api-reference/business-solutions/blog/draft-posts/create-draft-post',`Install Wix Blog, publish the site and open its dashboard. Copy the site ID from the dashboard URL, not the account ID. Use the site member ID of the intended blog writer, not their email or display name.
In Wix account settings → API Keys, generate a key with Read Draft Blog Posts and Manage Blog for this site. Use a blog writer or editor, not a guest writer. Wix limits a draft to 400 KB. Paste the complete key without adding Bearer.
Open an existing public post. Remove the last part of its address, keeping the final slash, and paste the result as Public article directory. Connect checks access; publishing requests immediate publication.
401: check the key. 403: check site access and permissions. 503: the service was unavailable, not proof of a bad key. Retry later. After a delivery timeout check Wix Blog before sending again.`],
webflow:['developers.webflow.com/data/reference/cms/collection-items/live-items/create-item-live',`Open Site settings → Apps & integrations and create a site token with CMS read and write permissions. Save the token securely.
Copy the collection ID from your blog collection settings. UseWok detects the Rich Text field automatically. If several fields are available, choose the one for your article body.
Enter the public collection directory ending in a slash. Publish the collection template on your domain. UseWok sends name, slug and the Rich Text field. Other mandatory fields without defaults can prevent publication.`],
framer:['www.framer.com/developers/server-api-introduction',`Open a live blog post. If the post is not public yet, publish your collection template in Framer first.
Ask the person who manages your Framer site for two things: the publishing bridge URL and its signing secret. A Framer project link, plugin or API key alone will not work.
If there is no bridge yet, stop here and send the following requirements to your developer. The bridge must connect to the correct Framer project and CMS collection through the Server API. Keep the Framer key on that server.\n${bridge}\nMap the article to the collection fields, publish and deploy the resulting version to the live domain. Return the article link, not the editor or preview URL.`],
ghost:['docs.ghost.org/admin-api/posts/creating-a-post',`In Ghost Admin open Settings → Integrations and create a custom integration called UseWok.
Copy the Admin API URL and the complete Admin API key, including the colon. Do not use the Content API key: it is read-only.
Connect, then check Posts after the first publication. Publishing a post here does not send a newsletter.`],
sanity:['www.sanity.io/docs/content-lake/mutation-patterns',`Open your project in Sanity Manage. Copy the project ID and dataset name. Under API → Tokens create a token with Editor rights for the intended dataset.
Ask the site developer for the exact document type and Portable Text field names. The schema must accept title, slug, publishedAt and that body field. Images require asset access and image blocks.
Enter the public article directory. A successful write creates a document; your site must query that dataset and rebuild or refresh its cache before visitors can see it.`],
builders:['docs.github.com/en/rest/repos/contents',`First connect your builder to GitHub. Check which repository and branch actually deploy your site. Your blog must render Markdown files with title, slug, date and optional image front matter. A repository connection alone does not create a blog.
In GitHub open your profile → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token. Choose the repository owner, an expiration and Only select repositories. Select the site repository.
Expand Permissions → Repository permissions. Click Add permissions if needed, find Contents and change Read-only to Read and write. Metadata alone is not enough. Generate the token and copy it. For an organization, wait for owner approval if required.
Enter owner/repository, the exact branch, folder relative to the repository root (for example content/blog), public article directory and token. Check branch rules: a required pull request blocks direct commits.
After sending, look for the new .md file in that branch. Deploy or republish the site, open the article logged out and check its URL in UseWok. A commit is not proof of publication.`],
webhook:['',bridge],
gsc:['developers.google.com/webmaster-tools/v1/sites/list',`Add and verify the site in Search Console, or ask its owner for access. Connect with that same Google account and allow read access to Search Console.
In Manage → Choose a site, select Domain property for the whole domain or the exact URL prefix for a specific protocol and path. Click Use this site.
If the list is empty, check the account and verification. A 403 may require the app administrator to enable the Search Console API. This integration reads reports only.`],
ga4:['developers.google.com/analytics/devguides/config/admin/v1/rest/v1beta/accountSummaries/list',`Open Google Analytics Admin → Property access management. Confirm the Google account has at least Viewer access to the property.
Connect with that account and allow read-only Analytics access. This grants access, not proof that traffic reporting is configured. Check that your data stream receives visits in Realtime.`],
bing:['learn.microsoft.com/en-us/bingwebmaster/getting-access',`Add and verify your site in Bing Webmaster Tools. Open Settings → API Access → API Key and generate or copy the key.
Paste the 32-character key, click Connect and select a verified property. Click Use this site. To switch properties use Manage → Choose a site.
The key is tied to your user. Regenerating it can interrupt other tools that use it.`],
linkedin:['learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow',`This connects a personal profile, not a company Page. In LinkedIn, switch to the member account you want to use before clicking Connect.
Review the requested identity, email and posting permissions. Click Allow, then check the member name under Connected in UseWok.
If you see “redirect_uri does not match”, do not reset your password. The LinkedIn app administrator needs to complete the next two steps.
App administrators: under Products enable Sign In with LinkedIn using OpenID Connect and Share on LinkedIn. Confirm openid, profile, email and w_member_social are available.
In Auth → Authorized redirect URLs, add the exact callback shown below, including /public-routes/. The older path without this segment can send you to the platform instead of your workspace. Save changes and restart authorization from Integrations.`],
facebook:['developers.facebook.com/docs/permissions/',`Use an account with content publishing access to the intended Facebook Page. Choose the Page in the Meta dialog and allow Page listing, insights and post management.
If the Page is missing, check business asset assignments and reconnect. The operator must configure the Meta app and obtain the required permissions before external users can connect.`],
instagram:['developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/permissions',`Use a professional Instagram account linked to a Facebook Page. Check that the signing-in Facebook user manages the Page and the associated Instagram asset.
Choose both assets in the Meta approval screen and allow content publishing. If the account is missing, check the Page link and app permissions. A personal account is not supported by this flow.`],
x:['docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code',`Sign in to X with the intended account. Check the account name before authorizing read, write and offline access.
If posting access is unavailable, the operator must check app permissions and API access. After a permission change disconnect and authorize again.`],
mastodon:['docs.joinmastodon.org/methods/statuses/',`Find the last part of your address: for @alex@mastodon.social enter mastodon.social. Do not enter the full profile URL.
Sign in on that server and approve read, status and media access. Confirm the returned handle. If registration fails, ask the instance administrator whether third-party applications are allowed.`],
bluesky:['docs.bsky.app/docs/advanced-guides/oauth-client',`Copy your handle from your Bluesky profile, for example alex.bsky.social. A verified custom domain works too. Do not enter a password.
Approve access on the account server. Check the handle on return. If lookup fails, verify the handle still resolves to the right account and start again.`],
tiktok:['developers.tiktok.com/docs/en/content-posting-api-get-started',`Use the account that owns the videos and review the TikTok approval screen. The app operator must enable the relevant TikTok products and scopes.
Account authorization is separate from Direct Post approval. Unaudited clients face visibility restrictions; do not assume a video is public.`],
pinterest:['developers.pinterest.com/docs/api-features/creating-boards-and-pins/',`Sign in with the account that can edit the target board. Approve account, board and Pin access. Check that the connected username is correct.
The operator must use a numeric App ID and its matching secret. Board and Pin creation require boards:write and pins:write, not just read access.`]
};
export function defaultGuide(p){const [source,body]=entries[p.id]||['',p.text];return {provider:p.id,title:p.name,source:source?'https://'+source:'',body,media:[]};}