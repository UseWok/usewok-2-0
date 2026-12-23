import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import PageNotFound from "@/lib/PageNotFound";
import "@/styles/admin.css";


/** Database-backed guard: the admin role is checked in the database, never in
 *  the UI only. Anyone who is not an administrator — signed out or signed in —
 *  gets the ordinary missing-page experience, so the area stays invisible. */
export function useAdminGuard() {
  const [allowed, setAllowed] = useState(null);
  const [session, setSession] = useState(null);

  // The role comes from the account server (auth.me), never from anything stored in the browser.
  useEffect(() => {
    let alive = true;
    base44.auth
      .me()
      .then((user) => {
        if (!alive) return;
        setSession(user ? { user } : null);
        setAllowed(user?.role === "admin");
      })
      .catch(() => alive && setAllowed(false));
    return () => {
      alive = false;
    };
  }, []);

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