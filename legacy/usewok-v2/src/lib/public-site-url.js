export const PUBLIC_ORIGIN = "https://usewok.com";
export const docsUrl = (slug = "") => `${PUBLIC_ORIGIN}/docs${slug ? `/${slug}` : ""}`;

/** Only UseWok-owned hostnames are consolidated; client domains stay untouched. */
export function mainSiteUrl(value) {
  try {
    const url = new URL(value);
    if (url.hostname === "docs.usewok.com") {
      url.pathname = `/docs${url.pathname === "/" ? "" : url.pathname}`;
      url.host = "usewok.com";
      url.protocol = "https:";
    } else if (/^[a-z0-9-]+\.usewok\.com$/i.test(url.hostname)) {
      url.host = "usewok.com";
      url.protocol = "https:";
    }
    return url.href;
  } catch { return value; }
}