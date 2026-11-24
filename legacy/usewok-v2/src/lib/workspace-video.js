import React from "react";
import { supabase } from "@/integrations/supabase/client";

/** Any video link: YouTube, Vimeo, direct file (.mp4/.webm/.mov) or any embeddable page. */
export function parseVideo(url) {
  const s = String(url || "").trim();
  if (!s) return null;
  const v = parseVideoInner(s);
  return v ? { ...v, url: /^https?:\/\//i.test(s) ? s : `https://www.youtube.com/watch?v=${s}` } : null;
}

function parseVideoInner(s) {
  const yt = s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/i);
  if (yt) return { kind: "youtube", id: yt[1], embed: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0`, thumb: `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg` };
  if (/^[\w-]{11}$/.test(s)) return { kind: "youtube", id: s, embed: `https://www.youtube-nocookie.com/embed/${s}?autoplay=1&rel=0`, thumb: `https://i.ytimg.com/vi/${s}/hqdefault.jpg` };
  const vm = s.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vm) return { kind: "vimeo", id: vm[1], embed: `https://player.vimeo.com/video/${vm[1]}?autoplay=1`, thumb: null };
  if (/^https?:\/\/\S+\.(mp4|webm|ogv|mov)(\?\S*)?$/i.test(s)) return { kind: "file", id: s, embed: s, thumb: null };
  if (/^https?:\/\/\S+$/i.test(s)) return { kind: "embed", id: s, embed: s, thumb: null };
  return null;
}

/** Back-compat: YouTube id only. */
export function youtubeId(url) {
  const v = parseVideo(url);
  return v?.kind === "youtube" ? v.id : null;
}

/** Admin-set workspace video; null when none is configured (then nothing renders). */
export function useWorkspaceVideo() {
  const [video, setVideo] = React.useState(null);
  React.useEffect(() => {
    let off = false;
    supabase.rpc("get_workspace_video").then(({ data }) => {
      const v = parseVideo(data?.url);
      if (!off && v) setVideo({ ...v, title: data.title || "Watch the walkthrough", description: data.description || "" });
    });
    return () => { off = true; };
  }, []);
  return video;
}
