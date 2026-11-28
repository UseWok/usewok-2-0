const CUSTOMER_HOSTS = new Set(["usewok.com", "www.usewok.com"]);

export function isWorkspaceChatRoute(pathname, hostname) {
  const workspace = pathname === "/app" || pathname.startsWith("/app/");
  const publication = /\.usewok\.com$/.test(hostname) && !CUSTOMER_HOSTS.has(hostname);
  return workspace && !publication;
}

export function openWorkspaceChat() {
  if (!isWorkspaceChatRoute(window.location.pathname, window.location.hostname)) return;
  if (!window.USEWOK_CRISP_READY) { window.USEWOK_CRISP_OPEN_PENDING = true; return; }
  window.$crisp = window.$crisp || [];
  window.$crisp.push(["do", "chat:show"]);
  window.$crisp.push(["do", "chat:open"]);
}