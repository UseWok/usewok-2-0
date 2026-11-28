import React, { useEffect, useState } from "react";
import { useSupabaseSession } from "@/lib/usewok-auth";
import { isAdmin } from "@/lib/admin";
import PageNotFound from "@/lib/PageNotFound";
import "@/styles/admin.css";


/** Database-backed guard: the admin role is checked in the database, never in
 *  the UI only. Anyone who is not an administrator — signed out or signed in —
 *  gets the ordinary missing-page experience, so the area stays invisible. */
export function useAdminGuard() {
  const { session, loading } = useSupabaseSession();
  const [allowed, setAllowed] = useState(null);

  useEffect(() => {
    if (loading) return;
    if (!session) {
      setAllowed(false);
      return;
    }
    let alive = true;
    isAdmin(session.user?.id).then((ok) => alive && setAllowed(ok));
    return () => {
      alive = false;
    };
  }, [session, loading]);

  return { allowed, session };
}

/** Indistinguishable from any other missing page: no hint that /admin exists. */
export function AdminDenied() {
  return <PageNotFound />;
}


/** Legacy tab strip: navigation now lives in the shared AdminCockpit rail. */
export function AdminTabs() {
  return null;
}
