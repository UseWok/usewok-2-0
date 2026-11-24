import { freeSlug } from "../../supabase/functions/_shared/blog-dedupe.js";
import { supabase } from "@/integrations/supabase/client";
import { firstImageFromBodyHtml } from "@/lib/blog";

const BUCKET = "blog-media";
const SIGNED_URL_TTL = 60 * 60 * 24 * 365 * 10; // 10 years

export const EDITOR_FIELDS = [
  "id",
  "slug",
  "title",
  "excerpt",
  "intro",
  "category",
  "tags",
  "cover_image_url",
  "cover_image_alt",
  "cover_image_width",
  "cover_image_height",
  "content",
  "author",
  "meta_title",
  "meta_description",
  "canonical_url",
  "og_image_url",
  "featured",
  "status",
  "published_at",
  "updated_at",
  "publication_id",
  "link_mode",
  "sponsored_domains",
  "robots",
];

export async function listPublications() {
  const { data, error } = await supabase.from("publications").select("id,name,subdomain,active").order("name");
  if (error) throw error;
  return data || [];
}

/** "https://Kiki.usewok.com/" or "kiki.usewok.com" → "kiki". */
export function cleanSubdomain(input) {
  const host = String(input || "")
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "")
    .split(/[/?#]/)[0]
    .replace(/^www\./, "")
    .replace(/\.usewok\.com\.?$/, "");
  return slugify(host.split(".")[0]).slice(0, 63);
}

export async function createPublication(name, subdomain) {
  const sub = cleanSubdomain(subdomain);
  if (!sub) throw new Error("Enter a valid subdomain, e.g. kiki");
  const { data, error } = await supabase
    .from("publications")
    .insert({ name: name.trim(), subdomain: sub })
    .select("id,name,subdomain")
    .single();
  if (error) throw new Error(error.code === "23505" ? "This subdomain is already used." : error.message);
  return data;
}

/** Clean address with "-2", "-3"… only on a real collision (never random endings). */
export async function availableSlug(value, excludeId = null) {
  const base = slugify(value) || "article";
  let own = supabase.from("blog_posts").select("slug").ilike("slug", `${base.replace(/[\\%_]/g, (m) => `\\${m}`)}%`);
  if (excludeId) own = own.neq("id", excludeId);
  const [{ data: posts }, { data: redirects }] = await Promise.all([
    own.limit(1000),
    supabase.from("blog_redirects").select("from_path").ilike("from_path", `%/${base}%`).limit(1000),
  ]);
  return freeSlug(base, [...(posts || []).map((p) => p.slug), ...(redirects || []).map((r) => r.from_path.split("/").pop())]);
}

/** While typing in the slug field: same rules, but a trailing "-" stays so words can be separated. */
export function slugifyTyping(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/g, "")
    .slice(0, 90);
}

/** The slug follows the title until it is edited by hand (empty or old placeholder slugs also follow). */
export function slugFollowsTitle(post) {
  const slug = post?.slug || "";
  return !slug || /^untitled-article(-\d+)?$/.test(slug) || slug.replace(/-\d+$/, "") === slugify(post?.title);
}

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

/** draft | scheduled | published — scheduled is a published row with a future date. */
export function displayStatus(post) {
  if (!post) return "draft";
  if (post.status !== "published") return "draft";
  if (!post.published_at) return "draft";
  return new Date(post.published_at).getTime() > Date.now() ? "scheduled" : "published";
}

export async function listAdminPosts() {
  const { data, error } = await supabase
    .from("blog_posts")
    .select("id,slug,title,publication_id,author,status,published_at,updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getAdminPost(id) {
  const { data, error } = await supabase
    .from("blog_posts")
    .select(EDITOR_FIELDS.join(","))
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const { data: review, error: reviewError } = await supabase.from("blog_editorial_reviews").select("production_instructions").eq("post_id", id).maybeSingle();
  if (reviewError) throw reviewError;
  return { ...data, production_instructions: review?.production_instructions || "" };
}

export async function createPost(values = {}) {
  // A new article starts empty: no placeholder title, no address until a title is typed.
  const title = values.title || "";
  const payload = {
    title,
    slug: values.slug || (title ? await availableSlug(title) : null),
    content: values.content || "",
    status: "draft",
  };
  const { data, error } = await supabase
    .from("blog_posts")
    .insert(payload)
    .select(EDITOR_FIELDS.join(","))
    .single();
  if (error) throw error;
  return data;
}

export async function savePost(id, patch) {
  const { production_instructions, ...fields } = patch;
  patch = fields;
  if (production_instructions !== undefined) {
    const { error } = await supabase.from("blog_editorial_reviews").upsert({ post_id: id, production_instructions: production_instructions || "" }, { onConflict: "post_id" });
    if (error) throw error;
  }
  if ("cover_image_url" in patch && !patch.cover_image_url && patch.content) {
    const found = firstImageFromBodyHtml(patch.content);
    if (found) patch = { ...patch, cover_image_url: found };
  }
  const { data, error } = await supabase
    .from("blog_posts")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id,updated_at,status,published_at")
    .single();
  if (error) throw duplicateSlugError(error);
  return data;
}

/** Duplicate slug is the one publishing block; give it a readable message. */
export function duplicateSlugError(error) {
  if (error?.code === "23505" && /slug/i.test(`${error.message} ${error.details || ""}`)) return new Error("This slug is already used by another article. Change the slug, then publish.");
  if (error?.code === "23514" && /slug/i.test(error.message)) return new Error("Add a title before publishing, so the article gets its address.");
  return error;
}

export async function deletePost(id) {
  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) throw error;
}

export async function duplicatePost(id) {
  const source = await getAdminPost(id);
  if (!source) throw new Error("Article not found");
  const copy = { ...source };
  delete copy.id;
  delete copy.updated_at;
  delete copy.production_instructions;
  copy.title = `${source.title} (copy)`;
  copy.slug = await availableSlug(`${source.title} copy`);
  copy.status = "draft";
  copy.published_at = null;
  copy.featured = false;
  const { data, error } = await supabase
    .from("blog_posts")
    .insert(copy)
    .select("id")
    .single();
  if (error) throw error;
  return data;
}

/** One click: publishes immediately. The only block is a duplicate slug. */
export async function setPublished(id, publish, publishedAt) {
  if (!publish) return savePost(id, { status: "draft" });
  const saved = await savePost(id, {
    status: "published",
    published_at: publishedAt || new Date().toISOString(),
  });
  // Tell Google Search Console about the new article; never blocks publishing.
  supabase.functions.invoke("search-console-ping").catch(() => {});
  return saved;
}

function readImageSize(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve({ width: null, height: null });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

/** Uploads to project storage and records URL + intrinsic size + alt/caption. */
export async function uploadBlogImage(file, { postId = null, alt = "", caption = "" } = {}) {
  const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "31536000",
    contentType: file.type || undefined,
    upsert: false,
  });
  if (upErr) throw upErr;

  const { data: signed, error: signErr } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL);
  if (signErr) throw signErr;

  const size = await readImageSize(file);
  const { data: session } = await supabase.auth.getSession();

  await supabase.from("blog_media").insert({
    post_id: postId,
    storage_path: path,
    url: signed.signedUrl,
    width: size.width,
    height: size.height,
    alt: alt || null,
    caption: caption || null,
    created_by: session?.session?.user?.id || null,
  });

  return { url: signed.signedUrl, path, ...size };
}
