import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { AuthProvider } from '@/lib/AuthContext';
import { AdminDenied, useAdminGuard } from '@/components/admin/AdminChrome';
import PageNotFound from '@/lib/PageNotFound';
import { lazyWithReload } from '@/lib/lazy-with-reload';
import AuthVisualPreview from '@/v2/AuthVisualPreview';
import ReactPreview from '@/v2/ReactPreview';

const AgentConsentPage = lazyWithReload(() => import('@/pages/AgentConsent'));

function AdminRoute() {
  const { allowed } = useAdminGuard();
  if (allowed === null) return <div className="min-h-dvh bg-background" aria-busy="true" />;
  if (!allowed) return <AdminDenied />;
  return <ReactPreview />;
}

function Alias() {
  const { pathname, search } = useLocation();
  let path = pathname;
  if (path.startsWith('/__dev/admin-v2')) path = path.replace('/__dev/admin-v2', '/admin');
  else if (path === '/__dev/landing-v2' || path === '/v2/landing' || path === '/v2' || path === '/__dev/v2') path = '/';
  else if (path.startsWith('/__dev/v2')) path = path.slice('/__dev/v2'.length) || '/';
  else if (path.startsWith('/v2')) path = path.slice(3) || '/';
  if (path === '/reset-sent') path = '/forgot-password';
  if (path === '/register') path = '/signup';
  return <Navigate to={path + search} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <BrowserRouter>
          <Suspense fallback={<div className="min-h-dvh bg-background" aria-busy="true" />}>
            <Routes>
              <Route path="/.lovable/oauth/consent" element={<AgentConsentPage />} />
              <Route path="/login" element={<AuthVisualPreview />} />
              <Route path="/forgot-password" element={<AuthVisualPreview />} />
              <Route path="/reset-password" element={<AuthVisualPreview />} />
              <Route path="/admin" element={<Navigate to="/admin/promotions" replace />} />
              <Route path="/admin/promotions" element={<AdminRoute />} />
              <Route path="/admin/announcements" element={<AdminRoute />} />
              <Route path="/admin/pricing" element={<AdminRoute />} />
              <Route path="/v2/*" element={<Alias />} />
              <Route path="/__dev/*" element={<Alias />} />
              <Route path="/register" element={<Navigate to="/signup" replace />} />
              <Route path="*" element={<PageNotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </QueryClientProvider>
    </AuthProvider>
  );
}
