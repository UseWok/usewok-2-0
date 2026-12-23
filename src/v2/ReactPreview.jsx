import { useAdminPreviewData } from "./admin-preview/preview-store";
import Pricing from "./admin-preview/Pricing";
import Promotions from "./admin-preview/Promotions";
import Announcements from "./admin-preview/Announcements";
import AuthVisualPreview from "./AuthVisualPreview";
import GateSwitch from "./admin-preview/GateSwitch";
import SupportInbox from "./admin-preview/SupportInbox";
import Articles from "./admin-preview/Articles";
import GuideEditor from '@/v2/admin-preview/GuideEditor';
import Operations from '@/v2/admin-preview/Operations';
import ApiKeys from '@/v2/admin-preview/ApiKeys';
import ToolLeads from '@/v2/admin-preview/ToolLeads';
import Notifications from "./admin-preview/Notifications";
import Directories from "./admin-preview/Directories";
import Customers from "./admin-preview/Customers";

import React from "react";
import { useLocation, Navigate } from "@/v2/router-shim";
import AdminShell from "./components/admin/AdminShell";

export default function ReactPreview() {
  const { pathname } = useLocation();

  if (/^\/(?:__dev\/v2|v2)\/(?:login|forgot-password|reset-sent)$/.test(pathname) && pathname !== "/v2/login") {
    return <AuthVisualPreview />;
  }

  const sections = {
    promotions: "Promotions",
    announcements: "Annonces",
    notifications: "Notifications",
    pricing: "Tarifs des plans",
    support: "Discussions",
    articles: "Articles",
    documentation: 'Documentation',
    integrations: 'Integrations',
    operations: 'AI operations',
    'api-keys': 'API keys',
    leads: 'Email leads',
    directory: "Annuaire et réseaux sociaux",
    customers: "Clients"
  };

  const section = pathname.split("/").filter(Boolean).pop();

  if (!sections[section]) {
    const adminBase = pathname.startsWith("/__dev/admin-v2") ? "/__dev/admin-v2" : "/admin";
    return <Navigate to={adminBase + "/promotions"} replace />;
  }

  return (
    <AdminShell>
      {section === 'operations' ? <Operations/> : section === 'api-keys' ? <ApiKeys/> : section === 'leads' ? <ToolLeads/> : section === 'integrations' ? <GuideEditor integrations/> : section === 'documentation' ? <GuideEditor /> : section === "support" ? <SupportInbox /> : section === "articles" ? <Articles /> : section === "directory" ? <Directories /> : section === "customers" ? <Customers /> : <DraftSection section={section} />}
    </AdminShell>
  );
}

function DraftSection({ section }) {
  const { status, error, mode } = useAdminPreviewData();
  if (status === "loading") return <p role="status">Chargement des brouillons V2…</p>;
  if (status === "error") return <div role="alert" className="rounded-lg border border-destructive p-3 text-sm">{error}<button className="ml-2 underline" onClick={() => window.location.reload()}>Recharger</button></div>;
  return <>
    <GateSwitch />
    <div role="note" className="rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground">{mode === "cloud" ? "Cloud UseWok" : "Modifications conservées dans ce navigateur"} · les annonces et promotions enregistrées sont visibles sur le site et dans le workspace.</div>
    {section === "pricing" && <Pricing />}
    {section === "promotions" && <Promotions />}
    {section === "announcements" && <Announcements />}
    {section === "notifications" && <Notifications />}
  </>;
}