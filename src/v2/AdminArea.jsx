// Same composition as the original App.jsx AdminRoute.
import { AdminDenied, useAdminGuard } from "@/components/admin/AdminChrome";
import { useEffect } from "react";
import ReactPreview from "@/v2/ReactPreview";
import { lightenMedia } from "@/lib/media-light";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";

export default function AdminArea() {
  const { allowed } = useAdminGuard();
  // blog images sent since the last visit get their lighter copy for readers
  useEffect(() => { if (allowed) lightenMedia(); }, [allowed]);
  if (allowed === null) return <div className="min-h-dvh bg-background" aria-busy="true" />;
  if (!allowed) return <AdminDenied />;
  return <ReactPreview />;
}
