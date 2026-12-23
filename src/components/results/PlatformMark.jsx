import { useState } from "react";
import { FileText } from "lucide-react";
import { platformLogo } from "@/components/results/content-platforms";

// A platform's logo, or a plain document mark when the logo cannot be loaded (a blog whose favicon is missing).
export default function PlatformMark({ platform, brand }) {
  const [broken, setBroken] = useState(false);
  if (broken) return <FileText aria-hidden="true" />;
  return <img data-p={String(platform || "").toLowerCase()} src={platformLogo(platform, brand)} alt="" width="18" height="18" loading="lazy" decoding="async" onError={() => setBroken(true)} onLoad={(e) => e.currentTarget.naturalWidth <= 1 && setBroken(true)} />;
}