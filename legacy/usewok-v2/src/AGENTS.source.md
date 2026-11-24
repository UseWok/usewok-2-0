# src rules
- Never use window.confirm/alert/prompt; use askConfirm/askText from src/components/ui/ask-dialog.jsx and toasts from src/lib/toast.jsx (AppToaster renders its one pasted node), so every confirmation shares one designed language.
- Load route pages with lazyWithReload (src/lib/lazy-with-reload.js), so an outdated page file after an update reloads once instead of leaving a blank screen.
- The Crisp welcome is posted server-side once per account (support-chat-welcome, support_chat_sessions.welcomed_at) as the UseWok website identity; the browser never adds a local greeting (Crisp already shows its own), so two automatic messages never stack.
- Per-account legacy pages: frozen copies in src/pages/app/legacy, chosen by LegacySwitch and the sidebar via isLegacyDesignUser (src/lib/legacy-design.jsx user-id list); display only, never access.
- Directory logos come only from realDirectoryLogo (src/lib/directory-catalog.js: stored first-party icons by name, then site), so every directory list shows the same real logo.
