// Adapter: the original screens used react-router-dom; this maps the same API onto TanStack Router.
import { Link as TLink, Navigate as TNavigate, useNavigate as useTNavigate, useRouterState } from "@tanstack/react-router";

export function Link({ to, ...rest }) { return <TLink to={to} {...rest} />; }
export function Navigate({ to, replace }) { return <TNavigate to={to} replace={replace} />; }
export function useLocation() {
  const loc = useRouterState({ select: (s) => s.location });
  return { pathname: loc.pathname, search: loc.searchStr, hash: loc.hash };
}
export function useNavigate() {
  const nav = useTNavigate();
  return (to, opts) => nav({ href: to, replace: opts?.replace });
}

export function NavLink({ to, className, ...rest }) {
  const { pathname } = useLocation();
  const isActive = pathname === to || pathname.startsWith(to + "/");
  const cls = typeof className === "function" ? className({ isActive }) : className;
  return <TLink to={to} className={cls} {...rest} />;
}
