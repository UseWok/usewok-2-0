import React, { useEffect, useState } from "react";
import { Link, useLocation } from "./router-shim";
import { MailCheck, Eye, EyeOff, ShoppingBag, Mail, Facebook, Music2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { loginWithMfa } from "@/lib/authMfa";
import { signInWithProvider } from "@/lib/authMfaFlow";
import { safeReturnTo } from "@/lib/authReturnTo";
import { MfaFlow } from "@/components/auth/MfaFlow";
import { MfaScreen } from "@/components/auth/MfaParts";
import "./auth-visual-preview.css";

// Where a finished sign-in goes: the requested page, otherwise the workspace.
function destination() {
  const to = safeReturnTo();
  return to === "/" ? "/workspace" : to;
}

const stats = [["∞", "Meta ads", "743,980,938"], ["G", "Google ads", "153,883,579"], ["music", "TikTok ads", "11,291,127"], ["facebook", "Facebook pages", "4,241,823"], ["shop", "Shops", "8,787,561"], ["mail", "Emails", "7,758,857"]];
function Brand() { return <a className="uwav-brand" href="/" aria-label="UseWok home" style={{ textDecoration: "none" }}><img src="/logo.png" alt="" /><span>UseWok</span></a>; }

// A stored session that has not expired: the page waits for the server's answer instead of flashing the form.
function hasLiveToken() {
  try {
    const token = localStorage.getItem("base44_access_token");
    if (!token) return false;
    const part = token.split(".")[1];
    if (!part) return true;
    const { exp } = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
    return !exp || exp * 1000 > Date.now();
  } catch { return false; }
}
const referenceIcons = {"∞": "data:image/svg+xml;base64,PHN2ZyBhcmlhLWhpZGRlbj0idHJ1ZSIgZmlsbD0ibm9uZSIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiB3aWR0aD0iMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iX3JfMF8iIHgxPSIwIiB4Mj0iMjQiIHkxPSIxMiIgeTI9IjEyIj48c3RvcCBzdG9wLWNvbG9yPSIjMDA4MUZCIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIwLjU1IiBzdG9wLWNvbG9yPSIjMDA2NEUxIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDA4MkZCIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHBhdGggZD0iTTE3LjE4NDEgMy45NDcwNUMxNS4yMDQ0IDMuOTQ3MDUgMTMuNjU2OSA1LjQzNTAzIDEyLjI1NiA3LjMyNTIzQzEwLjMzMDkgNC44NzkxMyA4LjcyMDk1IDMuOTQ3MDUgNi43OTQzIDMuOTQ3MDVDMi44NjYzMSAzLjk0NzA1IC0wLjE0MzMxMSA5LjA0ODQ0IC0wLjE0MzMxMSAxNC40NDhDLTAuMTQzMzExIDE3LjgyNjggMS40OTQ3IDE5Ljk1NzkgNC4yMzgzNCAxOS45NTc5QzYuMjEzMDMgMTkuOTU3OSA3LjYzMzIzIDE5LjAyODkgMTAuMTU4IDE0LjYyNDZDMTAuMTU4IDE0LjYyNDYgMTEuMjEwNCAxMi43Njk5IDExLjkzNDQgMTEuNDkyM0MxMi4xODgyIDExLjkwMTEgMTIuNDU1NCAxMi4zNDE2IDEyLjczNjEgMTIuODEzN0wxMy45MiAxNC44MDEzQzE2LjIyNjMgMTguNjUyNyAxNy41MTEyIDE5Ljk1NzkgMTkuODM5NyAxOS45NTc5QzIyLjUxMjUgMTkuOTU3OSAyNCAxNy43OTc3IDI0IDE0LjM0ODZDMjQgOC42OTUwOSAyMC45MjI1IDMuOTQ3MDUgMTcuMTg0MSAzLjk0NzA1Wk04LjIzMjcyIDEzLjQzMjFDNi4xODU3NCAxNi42MzQzIDUuNDc3NTkgMTcuMzUyIDQuMzM3OTIgMTcuMzUyQzMuMTY1MDUgMTcuMzUyIDIuNDY3OTcgMTYuMzI0NCAyLjQ2Nzk3IDE0LjQ5MjFDMi40Njc5NyAxMC41NzIyIDQuNDI2NDQgNi41NjQgNi43NjExIDYuNTY0QzguMDI1MzggNi41NjQgOS4wODE5MiA3LjI5MjY1IDEwLjcwMDIgOS42MDQ2N0M5LjE2MzU3IDExLjk1NjggOC4yMzI3MiAxMy40MzIxIDguMjMyNzIgMTMuNDMyMVpNMTUuOTU4MyAxMy4wMjlMMTQuNTQyOCAxMC42NzNDMTQuMTU5NyAxMC4wNTEzIDEzLjc5MTUgOS40Nzg5OSAxMy40MzgzIDguOTU2MTdDMTQuNzE0MSA2Ljk5MTA3IDE1Ljc2NjUgNi4wMTE5IDE3LjAxODEgNi4wMTE5QzE5LjYxODQgNi4wMTE5IDIxLjY5ODUgOS44MzI0MiAyMS42OTg1IDE0LjUyNTNDMjEuNjk4NSAxNi4zMTQxIDIxLjExMTQgMTcuMzUyIDE5Ljg5NSAxNy4zNTJDMTguNzI5MSAxNy4zNTIgMTguMTcyMSAxNi41ODM2IDE1Ljk1ODMgMTMuMDI5WiIgZmlsbD0idXJsKCNfcl8wXykiPjwvcGF0aD48L3N2Zz4=", "G": "data:image/svg+xml;base64,PHN2ZyBmaWxsPSJub25lIiBoZWlnaHQ9IjI0IiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMuNDkgMTIuMjdjMC0uNzktLjA3LTEuNTQtLjE5LTIuMjdIMTJ2NC41MWg2LjQ3YTUuNTUgNS41NSAwIDAgMS0yLjQyIDMuNnYyLjk5aDMuODZjMi4yNi0yLjA4IDMuNTgtNS4xNSAzLjU4LTguODMiIGZpbGw9IiM0Mjg1RjQiPjwvcGF0aD48cGF0aCBkPSJNMTIgMjRjMy4yNCAwIDUuOTUtMS4wOCA3LjkzLTIuOWwtMy44Ni0yLjk5Yy0xLjA4LjcyLTIuNDUgMS4xNS00LjA3IDEuMTUtMy4xMyAwLTUuNzgtMi4xMS02LjczLTQuOTZIMS4yOXYzLjA4QTExLjk5IDExLjk5IDAgMCAwIDEyIDI0IiBmaWxsPSIjMzRBODUzIj48L3BhdGg+PHBhdGggZD0iTTUuMjcgMTQuM0E3LjIgNy4yIDAgMCAxIDQuODkgMTJjMC0uOC4xNC0xLjU4LjM4LTIuM1Y2LjYySDEuMjlBMTEuOTUgMTEuOTUgMCAwIDAgMCAxMmMwIDEuOTQuNDYgMy43OCAxLjI5IDUuMzh6IiBmaWxsPSIjRkJCQzA1Ij48L3BhdGg+PHBhdGggZD0iTTEyIDQuNzRjMS43NyAwIDMuMzUuNjEgNC42IDEuOGwzLjQyLTMuNDJBMTEuNDYgMTEuNDYgMCAwIDAgMTIgMCAxMS45OSAxMS45OSAwIDAgMCAxLjI5IDYuNjJMNS4yNyA5LjdDNi4yMiA2Ljg1IDguODcgNC43NCAxMiA0Ljc0IiBmaWxsPSIjRUE0MzM1Ij48L3BhdGg+PC9zdmc+", "music": "data:image/svg+xml;base64,PHN2ZyBmaWxsPSJub25lIiBoZWlnaHQ9IjI0IiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTcuMTc3IDguNjYzYTkuMzYgOS4zNiAwIDAgMCA1LjQ3NiAxLjc2VjYuNDc4cS0uNTgyIDAtMS4xNS0uMTIxdjMuMTA0YTkuMzYgOS4zNiAwIDAgMS01LjQ3Ny0xLjc1OXY4LjA0OGMwIDQuMDI2LTMuMjUxIDcuMjg5LTcuMjYzIDcuMjg5YTcuMiA3LjIgMCAwIDEtNC4wNDMtMS4yMzNBNy4yMyA3LjIzIDAgMCAwIDkuOTEzIDI0YzQuMDEyIDAgNy4yNjQtMy4yNjMgNy4yNjQtNy4yOXptMS40MTgtMy45NzhhNS41IDUuNSAwIDAgMS0xLjQxOC0zLjIxOFYuOTZoLTEuMDlhNS41MiA1LjUyIDAgMCAwIDIuNTA4IDMuNzI1TTcuMjU3IDE4LjcxOGEzLjMzIDMuMzMgMCAwIDEtLjY3OC0yLjAxOSAzLjMyOCAzLjMyOCAwIDAgMSA0LjMzLTMuMTc4VjkuNDlhNyA3IDAgMCAwLTEuMTQ5LS4wNjd2My4xMzhhMy4zMjggMy4zMjggMCAwIDAtNC4zMyAzLjE3OGMwIDEuMzAyLjc0MyAyLjQzIDEuODI3IDIuOTc5IiBmaWxsPSIjRkYwMDRGIj48L3BhdGg+PHBhdGggZD0iTTE2LjAyNiA3LjcwM2E5LjM2IDkuMzYgMCAwIDAgNS40NzcgMS43NTlWNi4zNThhNS41IDUuNSAwIDAgMS0yLjkwOC0xLjY3M0E1LjUyIDUuNTIgMCAwIDEgMTYuMDg3Ljk2aC0yLjg2M3YxNS43NWEzLjMzIDMuMzMgMCAwIDEtMy4zMjIgMy4zMjQgMy4zMSAzLjMxIDAgMCAxLTIuNjQ1LTEuMzE2IDMuMzQgMy4zNCAwIDAgMS0xLjgyOC0yLjk3OSAzLjMyOCAzLjMyOCAwIDAgMSA0LjMzLTMuMTc4VjkuNDIzYy0zLjk0LjA4Mi03LjExIDMuMzEzLTcuMTEgNy4yODggMCAxLjk4NC43OSAzLjc4MiAyLjA3MSA1LjA5NmE3LjIgNy4yIDAgMCAwIDQuMDQzIDEuMjMzYzQuMDEyIDAgNy4yNjMtMy4yNjQgNy4yNjMtNy4yOXoiIGZpbGw9InZhcigtLXNvY2lhbC1pbmssIHZhcigtLWZvcmVncm91bmQpKSI+PC9wYXRoPjxwYXRoIGQ9Ik0yMS41MDMgNi4zNTh2LS44NGE1LjQ2IDUuNDYgMCAwIDEtMi45MDgtLjgzMyA1LjUgNS41IDAgMCAwIDIuOTA4IDEuNjczTTE2LjA4Ny45NmE2IDYgMCAwIDEtLjA2LS40NTNWMGgtMy45NTN2MTUuNzVhMy4zMyAzLjMzIDAgMCAxLTMuMzIyIDMuMzI0IDMuMyAzLjMgMCAwIDEtMS40OTUtLjM1NiAzLjMxIDMuMzEgMCAwIDAgMi42NDUgMS4zMTYgMy4zMyAzLjMzIDAgMCAwIDMuMzIyLTMuMzIzVi45NnpNOS43NiA5LjQyM1Y4LjUzYTcgNyAwIDAgMC0uOTk2LS4wNjhjLTQuMDEyIDAtNy4yNjQgMy4yNjMtNy4yNjQgNy4yODlhNy4yOSA3LjI5IDAgMCAwIDMuMjIgNi4wNTYgNy4yOCA3LjI4IDAgMCAxLTIuMDctNS4wOTZjMC0zLjk3NCAzLjE3LTcuMjA2IDcuMTEtNy4yODgiIGZpbGw9IiMwMEYyRUEiPjwvcGF0aD48L3N2Zz4=", "facebook": "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIGFyaWEtaGlkZGVuPSJ0cnVlIiBmaWxsPSJub25lIiBzdHJva2U9IiNmYmZiZmIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIxLjUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMy41IDEwLjV2M2ExIDEgMCAwIDAgMSAxSDdsNSA0LjVWNUw3IDkuNUg0LjVhMSAxIDAgMCAwLTEgMVptMTMuMi0yLjJhNiA2IDAgMCAxIDAgNy40TTE0LjIgMTBhMy4yIDMuMiAwIDAgMSAwIDQiPjwvcGF0aD48L3N2Zz4=", "shop": "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIGFyaWEtaGlkZGVuPSJ0cnVlIiBmaWxsPSJub25lIiBzdHJva2U9IiNmYmZiZmIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIxLjUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNNiA4aDEybC0uOCAxMS4yYTEgMSAwIDAgMS0xIC44SDcuOGExIDEgMCAwIDEtMS0uOFptMS4yIDAgMS0zLjJoNy42bDEgMy4yTTkuNSAxMXYyLjVNMTQuNSAxMXYyLjUiPjwvcGF0aD48L3N2Zz4=", "mail": "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIGFyaWEtaGlkZGVuPSJ0cnVlIiBmaWxsPSJub25lIiBzdHJva2U9IiNmYmZiZmIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIxLjUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNNCA3LjVoMTZ2OWExIDEgMCAwIDEtMSAxSDVhMSAxIDAgMCAxLTEtMVptMCAwIDggNS41IDgtNS41Ij48L3BhdGg+PC9zdmc+"};
function Symbol({ kind }) { return <img className="uwav-stat-icon" alt="" src={referenceIcons[kind]} />; }

export default function AuthVisualPreview() {
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);
  const [note, setNote] = useState("");
  const [email, setEmail] = useState(() => new URLSearchParams(window.location.search).get("email")?.slice(0, 200) || "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const login = pathname === "/login";
  const reset = pathname === "/reset-password";
  const [sentState, setSent] = useState(() => new URLSearchParams(window.location.search).get("sent") === "1");
  const sent = pathname === "/forgot-password" && sentState;
  const [failed, setFailed] = useState(false);
  const [challenge, setChallenge] = useState(null);
  const [checking, setChecking] = useState(() => login && hasLiveToken());
  function fail(message) { setFailed(true); setNote(message); }
  async function google() {
    setNote(""); setFailed(false);
    try { await signInWithProvider("google", destination()); }
    catch (error) { fail(error?.message || "Google sign-in failed. No session was created."); }
  }
  // The saved sign-up page sends its Google button here.
  useEffect(() => {
    if (!login) return;
    let active = true;
    const params = new URLSearchParams(window.location.search);
    async function resume() {
      const token = localStorage.getItem("base44_access_token");
      if (token) {
        const res = await fetch("/api/access", { method: "POST", cache: "no-store", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ path: "/login" }) }).catch(() => null);
        if (!active) return;
        if (res?.ok) { window.location.replace(destination()); return; }
      }
      if (active) setChecking(false);
      if (active && params.get("provider") === "google") void google();
    }
    void resume();
    return () => { active = false; };
  }, [login]);
  async function signIn() {
    setNote(""); setFailed(false);
    if (!email.trim() || !password) { fail("Enter your email and password."); return; }
    setBusy(true);
    try {
      const result = await loginWithMfa(email.trim(), password);
      if (result.mfa_required) { setBusy(false); setChallenge(result); return; }
      window.location.href = destination();
    } catch (error) {
      setBusy(false);
      const m = error?.message || "";
      // accounts created with Google or with an emailed code have no password until one is chosen
      fail(/verif|confirm/i.test(m) ? "Confirm your email address first, then sign in." : /invalid|incorrect|credentials|password|not found|no user|exist|register/i.test(m) ? "Incorrect email or password. Signed up with Google or an email code? Use Connect with Google, or choose a password with Forgot password." : m || "Sign-in failed. Please try again.");
    }
  }
  async function sendReset() {
    setNote(""); setFailed(false);
    if (!email.trim()) { fail("Enter your email address."); return; }
    setBusy(true);
    // the answer never reveals whether an account exists for this address
    await base44.auth.resetPasswordRequest(email.trim()).catch(() => null);
    setBusy(false);
    window.history.replaceState(window.history.state, "", "/forgot-password?sent=1");
    setSent(true);
  }
  async function choosePassword() {
    setNote("");
    setFailed(false);
    if (password.length < 6) { fail("Use at least 6 characters."); return; }
    if (password !== confirm) { fail("Passwords do not match."); return; }
    const resetToken = new URLSearchParams(window.location.search).get("token") || new URLSearchParams(window.location.hash.replace(/^#/, "")).get("access_token");
    if (!resetToken) { fail("This reset link has expired. Request a new one."); return; }
    setBusy(true);
    try {
      await base44.auth.resetPassword({ resetToken, newPassword: password });
      window.location.href = "/login";
    } catch (error) {
      setBusy(false);
      fail(error?.message || "Password was not changed. Request a new link.");
    }
  }
  if (challenge) return <MfaScreen><MfaFlow challenge={challenge} returnTo={destination()} /></MfaScreen>;
  if (checking) return <div className="uwav" aria-busy="true" />;
  function onEnter(event, action) { if (event.key === "Enter" && !busy) { event.preventDefault(); action(); } }
  return <div className="uwav" key={pathname}>
    {login ? <div className="uwav-shell">
      <Brand />
      <div className="uwav-grid">
        <section className="uwav-left"><div className="uwav-login">
          <h1>Good to see you again</h1>
          <button className="uwav-secondary" type="button" onClick={google}><img className="uwav-provider-icon" alt="" src="data:image/svg+xml;base64,PHN2ZyBmaWxsPSJub25lIiBoZWlnaHQ9IjI0IiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSIyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMuNDkgMTIuMjdjMC0uNzktLjA3LTEuNTQtLjE5LTIuMjdIMTJ2NC41MWg2LjQ3YTUuNTUgNS41NSAwIDAgMS0yLjQyIDMuNnYyLjk5aDMuODZjMi4yNi0yLjA4IDMuNTgtNS4xNSAzLjU4LTguODMiIGZpbGw9IiM0Mjg1RjQiPjwvcGF0aD48cGF0aCBkPSJNMTIgMjRjMy4yNCAwIDUuOTUtMS4wOCA3LjkzLTIuOWwtMy44Ni0yLjk5Yy0xLjA4LjcyLTIuNDUgMS4xNS00LjA3IDEuMTUtMy4xMyAwLTUuNzgtMi4xMS02LjczLTQuOTZIMS4yOXYzLjA4QTExLjk5IDExLjk5IDAgMCAwIDEyIDI0IiBmaWxsPSIjMzRBODUzIj48L3BhdGg+PHBhdGggZD0iTTUuMjcgMTQuM0E3LjIgNy4yIDAgMCAxIDQuODkgMTJjMC0uOC4xNC0xLjU4LjM4LTIuM1Y2LjYySDEuMjlBMTEuOTUgMTEuOTUgMCAwIDAgMCAxMmMwIDEuOTQuNDYgMy43OCAxLjI5IDUuMzh6IiBmaWxsPSIjRkJCQzA1Ij48L3BhdGg+PHBhdGggZD0iTTEyIDQuNzRjMS43NyAwIDMuMzUuNjEgNC42IDEuOGwzLjQyLTMuNDJBMTEuNDYgMTEuNDYgMCAwIDAgMTIgMCAxMS45OSAxMS45OSAwIDAgMCAxLjI5IDYuNjJMNS4yNyA5LjdDNi4yMiA2Ljg1IDguODcgNC43NCAxMiA0Ljc0IiBmaWxsPSIjRUE0MzM1Ij48L3BhdGg+PC9zdmc+" /> Connect with Google</button>
          <div className="uwav-divider"><span />Or log in with<span /></div>
          <div className="uwav-fields">
            <label>Email<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <label>Password<span className="uwav-pass"><input type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" aria-label="Toggle password" onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
            <Link className="uwav-forgot" to="/forgot-password">Forgot password?</Link>
            <button className="uwav-primary" type="button" disabled={busy} onClick={signIn}>{busy ? "Signing in…" : "Sign in"}</button>
          </div>
          <a className="uwav-center-link" href="/signup">No account yet? Create one</a>
          {note && <small className="uwav-note uwav-action-status" role="alert" data-error={failed ? "" : undefined}>{note}</small>}
        </div></section>
        <aside className="uwav-ambient"><div className="uwav-wave" aria-hidden="true" /><div className="uwav-wave uwav-wave-b" aria-hidden="true" /><div className="uwav-veil" aria-hidden="true" /><div className="uwav-ambient-inner">
          <h2>Welcome back.<br/>Everything's where you left it.</h2>
          <div className="uwav-stats">{stats.map(([kind,label,value]) => <div className="uwav-stat" key={label}><Symbol kind={kind}/><div><strong>{value}</strong><span>{label}</span></div></div>)}</div>
          
        </div></aside>
      </div>
    </div> : <section className="uwav-recovery">
      <Brand />
      {reset ? <><header><h1>Choose a new password</h1><p>This saves a new password only after the isolated authentication service accepts it.</p></header><div className="uwav-fields"><label>New password<input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} onKeyDown={(event) => onEnter(event, choosePassword)} /></label><label>Confirm<input type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} onKeyDown={(event) => onEnter(event, choosePassword)} /></label><button type="button" className="uwav-primary" disabled={busy} onClick={choosePassword}>{busy ? "Saving…" : "Save password"}</button></div>{note && <small className="uwav-note uwav-action-status" role="alert" data-error={failed ? "" : undefined}>{note}</small>}<Link to="/login">Back to sign in</Link></> : sent ? <><div className="uwav-mail"><MailCheck size={24}/></div><header><h1>Check your inbox</h1><p>If an account exists for this address, a reset link was sent. The link expires in one hour.</p></header><Link to="/login">Back to sign in</Link><button type="button" className="uwav-resend" onClick={() => { window.history.replaceState(window.history.state, "", "/forgot-password"); setNote(""); setSent(false); }}>Send it again</button></> : <><header><h1>Forgot your password?</h1><p>Enter your email and we'll send you a link to choose a new one.</p></header><div className="uwav-fields"><label>Email<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label><button type="button" className="uwav-primary" disabled={busy} onClick={sendReset}>{busy ? "Sending…" : "Send reset link"}</button></div>{note && <small className="uwav-note uwav-action-status" role="alert" data-error={failed ? "" : undefined}>{note}</small>}<Link to="/login">Back to sign in</Link></>}
      
    </section>}
  </div>;
}