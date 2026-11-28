// Pure rules shared by provisioning and its regression tests.
export const INSTRUCTION_KEYS = ["company_name", "website_url", "markets", "audience", "features", "advantages", "competitors", "keywords", "topics", "avoid", "additional"];

export function normalizeClientWebsite(value) {
  try {
    const site = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (!["http:", "https:"].includes(site.protocol) || site.username || site.password || site.port || !/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i.test(site.hostname) || site.hostname.endsWith(".local")) return null;
    site.hash = "";
    return site.href;
  } catch { return null; }
}

export function provisionSeed(body, website) {
  const provided = body.instructions || {};
  const instructions = Object.fromEntries(INSTRUCTION_KEYS.map((key) => [key, provided[key] || ""]));
  Object.assign(instructions, {
    company_name: body.brand_name, website_url: website,
    markets: provided.markets || body.target_market || "",
    audience: provided.audience || body.audience || "",
    features: provided.features || body.objective || "",
    topics: provided.topics || body.positioning || "",
  });
  const channels = body.channels || [];
  const networks = [...new Set(channels.flatMap((c) => {
    const lower = c.toLowerCase();
    return [lower.includes("linkedin") && "linkedin", /\bx\b|twitter/.test(lower) && "x", lower.includes("youtube") && "youtube"].filter(Boolean);
  }))];
  const split = (value) => value.split(/\n|,/).map((part) => part.trim()).filter(Boolean);
  return {
    email: body.email, brand_name: body.brand_name, website_url: website,
    domain: new URL(website).hostname.replace(/^www\./, ""),
    target_market: instructions.markets, audience: instructions.audience, objective: body.objective || instructions.features,
    channels, networks, instructions, environment: body.environment || "live", payment_reference: body.payment_reference || null,
    answers: { url: website, brandName: body.brand_name, objective: body.objective || instructions.features, audience: instructions.audience, targetMarket: instructions.markets, market: instructions.markets, channels, positioning: body.positioning || instructions.advantages, ...instructions },
    brief: { product: instructions.features, product_tags: split(instructions.keywords), audience: instructions.audience, audience_tags: [], positioning: body.positioning || instructions.advantages, facts: [{ label: "Company", value: body.brand_name }, { label: "Market", value: instructions.markets }].filter((f) => f.value), messaging: split(instructions.additional), avoid: split(instructions.avoid), competitors: split(instructions.competitors), competitor_notes: "", links: [{ label: "Official website", value: website }] },
  };
}

export function secureInviteUrl(tokenHash, workspaceId) {
  const query = workspaceId ? `?workspace=${encodeURIComponent(workspaceId)}` : "";
  return `https://usewok.com/invite${query}#token_hash=${encodeURIComponent(tokenHash)}`;
}

export function provisionResponse(order, organization, customerId, inviteUrl = null, reused = false) {
  return {
    success: true, status: "ready", reused, order_id: order.id, workspace_id: order.id,
    customer_id: customerId, organization_id: organization.id,
    workspace_url: `https://usewok.com/app/impact?workspace=${encodeURIComponent(order.id)}`, invite_url: inviteUrl,
    client: { name: organization.name, website_url: organization.website_url, domain: organization.domain },
    starts_at: order.starts_at, ends_at: order.ends_at,
    access: { authentication_required: true, invitation_single_use: true },
  };
}