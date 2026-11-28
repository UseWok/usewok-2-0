import { useEffect } from "react";
import { productionUrl, productionSchema, noindex } from '@/lib/seo-policy';

function setMeta(attr, key, content) {
  if (!content) return null;
  let node = document.head.querySelector(`meta[${attr}="${key}"]`);
  let created = false;
  if (!node) {
    node = document.createElement("meta");
    node.setAttribute(attr, key);
    document.head.appendChild(node);
    created = true;
  }
  document.head.querySelectorAll(`meta[${attr}="${key}"]`).forEach(other => { if (other !== node) other.remove(); });
  const previous = node.getAttribute("content");
  node.setAttribute("content", content);
  return () => {
    if (created) node.remove();
    else if (previous != null) node.setAttribute("content", previous);
  };
}

/**
 * Document head for public surfaces (blog list, articles) and for private admin
 * routes that must stay out of any index. Restores landing metadata on unmount.
 * `jsonLd` accepts one object or an array of objects — each one is emitted as its
 * own application/ld+json script so BlogPosting, Organization and BreadcrumbList
 * stay separately valid.
 */
export default function SeoHead({
  title,
  description,
  canonical,
  robots,
  ogTitle,
  ogDescription,
  ogImage,
  ogImageAlt,
  ogType = "website",
  ogUrl,
  siteName = "UseWok",
  feedUrl,
  jsonLd,
}) {
  useEffect(() => {
    const cleanups = [];
    const previousTitle = document.title;
    if (title) document.title = title;

    cleanups.push(setMeta("name", "description", description));
    if (canonical && !noindex(robots)) document.head.querySelectorAll('meta[name="robots"],meta[name="googlebot"],meta[name="bingbot"]').forEach(node => { if (noindex(node.getAttribute('content'))) node.remove(); });
    cleanups.push(setMeta("name", "robots", robots || (canonical ? 'index,follow' : null)));
    cleanups.push(setMeta("property", "og:site_name", siteName));
    cleanups.push(setMeta("property", "og:title", ogTitle || title));
    cleanups.push(setMeta("property", "og:description", ogDescription || description));
    cleanups.push(setMeta("property", "og:type", ogType));
    cleanups.push(setMeta("property", "og:url", productionUrl(ogUrl || canonical)));
    cleanups.push(setMeta("property", "og:image", ogImage));
    cleanups.push(setMeta("property", "og:image:alt", ogImage ? ogImageAlt || ogTitle || title : null));
    cleanups.push(setMeta("name", "twitter:card", ogImage ? "summary_large_image" : "summary"));
    cleanups.push(setMeta("name", "twitter:title", ogTitle || title));
    cleanups.push(setMeta("name", "twitter:description", ogDescription || description));
    cleanups.push(setMeta("name", "twitter:image", ogImage));

    let linkNode = null;
    let linkCreated = false;
    let previousHref = null;
    if (canonical) {
      linkNode = document.head.querySelector('link[rel="canonical"]');
      if (!linkNode) {
        linkNode = document.createElement("link");
        linkNode.setAttribute("rel", "canonical");
        document.head.appendChild(linkNode);
        linkCreated = true;
      } else {
        previousHref = linkNode.getAttribute("href");
      }
      document.head.querySelectorAll('link[rel="canonical"]').forEach(other => { if (other !== linkNode) other.remove(); });
      linkNode.setAttribute("href", productionUrl(canonical));
    }

    let feedNode = null;
    if (feedUrl) {
      feedNode = document.createElement("link");
      feedNode.setAttribute("rel", "alternate");
      feedNode.setAttribute("type", "application/rss+xml");
      feedNode.setAttribute("title", `${siteName} Blog`);
      feedNode.setAttribute("href", feedUrl);
      document.head.appendChild(feedNode);
    }

    const scripts = [];
    const blocks = (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).filter(Boolean);
    blocks.forEach((block) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(productionSchema(block));
      document.head.appendChild(script);
      scripts.push(script);
    });

    return () => {
      document.title = previousTitle;
      cleanups.forEach((fn) => fn && fn());
      if (linkNode) {
        if (linkCreated) linkNode.remove();
        else if (previousHref != null) linkNode.setAttribute("href", previousHref);
      }
      if (feedNode) feedNode.remove();
      scripts.forEach((script) => script.remove());
    };
  }, [
    title,
    description,
    canonical,
    robots,
    ogTitle,
    ogDescription,
    ogImage,
    ogImageAlt,
    ogType,
    ogUrl,
    siteName,
    feedUrl,
    jsonLd,
  ]);

  return null;
}
