import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Navbar() {
  const { user, isAdmin, login, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [local, setLocal] = useState("");
  const [sp, setSp] = useSearchParams();
  const { pathname } = useLocation();
  const go = useNavigate();
  const ref = useRef(null);
  const onHome = pathname === "/";
  const q = onHome ? sp.get("q") || "" : local;

  // press "/" anywhere to jump to search
  useEffect(() => {
    const h = (e) => {
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) {
        e.preventDefault(); ref.current?.focus();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const change = (v) => {
    setLocal(v);
    if (onHome) {
      const n = new URLSearchParams(sp);
      v ? n.set("q", v) : n.delete("q");
      setSp(n, { replace: true });
    } else go(`/?q=${encodeURIComponent(v)}`);
  };

  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link to="/" className="brand">Opportunity<span>Hub</span><i /></Link>

        <form className="nav-search" role="search" onSubmit={(e) => { e.preventDefault(); ref.current?.blur(); }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input ref={ref} type="search" value={q} onChange={(e) => change(e.target.value)}
            placeholder="Search jobs, internships, hackathons…" aria-label="Search listings" />
          {!q && <kbd>/</kbd>}
        </form>

        <nav className="nav-r">
          <NavLink to="/" end className="nav-link">Browse</NavLink>
          {user && <Link to="/?saved=1" className="nav-link">Saved</Link>}
          {user ? (
            <div className="menu">
              <button className="avatar" onClick={() => setOpen(!open)} aria-label="Account menu">
                {user.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : user.displayName?.[0]}
              </button>
              {open && (
                <div className="dropdown" onClick={() => setOpen(false)}>
                  <div className="dd-name">{user.displayName}</div>
                  <Link to="/?saved=1">Saved listings</Link>
                  {isAdmin && <Link to="/admin">Admin panel</Link>}
                  <button onClick={logout}>Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <button className="btn sm" onClick={login}>Sign in</button>
          )}
        </nav>
      </div>
    </header>
  );
}