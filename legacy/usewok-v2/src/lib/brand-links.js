import { supabase } from "@/integrations/supabase/client";

const RESERVED = new Set([
  "admin", "app", "auth", "blog", "login", "signup", "register", "onboarding",
  "purchase", "forgot-password", "reset-password", "verify-code",
]);

export const BRAND_LINK_SESSION_KEY = "usewok.brand-link";

export function normalizeWebsite(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (!/^https?:$/.test(url.protocol)) return "";
    return `https://${url.hostname.replace(/^www\./, "")}`;
  } catch {
    return "";
  }
}

export function companyFromWebsite(value) {
  const website = normalizeWebsite(value);
  if (!website) return "";
  const host = new URL(website).hostname.replace(/^www\./, "");
  const stem = host.split(".")[0].replace(/[-_]+/g, " ");
  return stem.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function slugFromWebsite(value) {
  const name = companyFromWebsite(value);
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return RESERVED.has(slug) ? `${slug}-brand` : slug;
}

export function logoFromWebsite(value) {
  const website = normalizeWebsite(value);
  if (!website) return "";
  const host = new URL(website).hostname;
  return `https://www.google.com/s2/favicons?sz=256&domain_url=https://${host}`;
}

export async function getBrandLink(slug) {
  const { data, error } = await supabase
    .from("brand_links")
    .select("id,slug,website_url,company_name,logo_url,active")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (error) throw error;
  return data || null;
}

export async function listBrandLinks() {
  const { data, error } = await supabase
    .from("brand_links")
    .select("id,slug,website_url,company_name,logo_url,active,created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createBrandLink(rawWebsite) {
  const website = normalizeWebsite(rawWebsite);
  if (!website) throw new Error("Enter a valid company website.");
  const payload = {
    website_url: website,
    company_name: companyFromWebsite(website),
    slug: slugFromWebsite(website),
    logo_url: logoFromWebsite(website),
  };
  const { data, error } = await supabase.from("brand_links").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function deleteBrandLink(id) {
  const { error } = await supabase.from("brand_links").delete().eq("id", id);
  if (error) throw error;
}

export function saveActiveBrandLink(link) {
  try {
    window.sessionStorage.setItem(BRAND_LINK_SESSION_KEY, JSON.stringify(link));
  } catch {
    // The visitor can still continue manually when browser storage is unavailable.
  }
}

export function readActiveBrandLink() {
  try {
    return JSON.parse(window.sessionStorage.getItem(BRAND_LINK_SESSION_KEY) || "null");
  } catch {
    return null;
  }
}