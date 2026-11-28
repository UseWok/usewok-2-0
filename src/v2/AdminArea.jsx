// Same composition as the original App.jsx AdminRoute.
import { AdminDenied, useAdminGuard } from "@/components/admin/AdminChrome";
import ReactPreview from "@/v2/ReactPreview";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";

export default function AdminArea() {
  const { allowed } = useAdminGuard();
  if (allowed === null) return <div className="min-h-dvh bg-background" aria-busy="true" />;
  if (!allowed) return <AdminDenied />;
  return <ReactPreview />;
}
